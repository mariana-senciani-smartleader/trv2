import { useState, type ReactNode } from 'react';
import {
  Badge,
  Button,
  ContentDetailHeader,
  ContentModulesAccordion,
  ContentProgressCard,
  EmptyState,
  ExpandableTextBlock,
  FacilitatorGrid,
  Icon,
  Modal,
  UnderlineTabs,
  type ContentLessonType,
  type IconName,
} from '@smartleader/ui';
import { useNavigation } from '../../../../../hooks/useNavigation';
import { categoryLabel, getLearnerProgress, saveLearnerProgress } from '../data/courseStore';
import { ACTIVITY_TYPES, courseDurationSeconds, courseTitleOrDefault } from '../rules/course';
import { catalogDurationLabel } from '../rules/duration';
import { achievementsUnlocked, pointsEarned } from '../rules/gamification';
import {
  courseActionLabel,
  EMPTY_PROGRESS,
  flattenActivities,
  isActivityLocked,
  isCompleted,
  isCourseCompleted,
  markCompleted,
  nextPendingActivity,
  progressPercent,
  resumeActivity,
} from '../rules/progress';
import type { Achievement, ActivityType, Course, LearnerProgress, QuizAttempt } from '../types';
import { DocumentViewer, LinkViewer, MediaViewer, PresentialViewer, ScormViewer, type ViewerProps } from './ActivityViewers';
import { QuizViewer } from './QuizViewer';
import { CourseVideoPlayer } from './CourseVideoPlayer';
import { LearnerShell } from './LearnerShell';
import { AchievementUnlockedModal } from './AchievementUnlockedModal';
import { confettiBurst } from './confettiBurst';
import styles from './CourseLearner.module.css';

export interface CourseLearnerProps {
  course: Course;
  /** `preview` · admin vendo como o colaborador vê (progresso não é salvo). */
  mode: 'learner' | 'preview';
  onClose: () => void;
  favorite?: { isFavorite: boolean; onToggle: () => void };
  /** Progresso de partida quando o colaborador ainda não tem nada salvo. */
  initialProgress?: LearnerProgress;
  /** Blocos que só o catálogo do colaborador tem · o preview do editor não passa. */
  extras?: CourseLearnerExtras;
}

export interface CourseLearnerExtras {
  /** Nota média exibida no cabeçalho (0 a 5). */
  rating?: number;
  /** Faixa "Indicado por…" logo abaixo do cabeçalho. */
  banner?: ReactNode;
  /** Texto de "Competências que você irá desenvolver". */
  competencies?: string;
  /** Comentários no fim da aba Sobre. */
  comments?: ReactNode;
  /**
   * Conteúdo da aba Certificado · sem ele a aba não aparece. Como função,
   * recebe se o curso já está concluído: o certificado existe desde o começo,
   * mas só vira download quando o progresso fecha em 100%.
   */
  certificate?: ReactNode | ((completed: boolean) => ReactNode);
  /** Tópicos do fórum · sem eles a aba mostra o estado vazio. */
  forum?: ReactNode;
}

type Tab = 'about' | 'certificate' | 'forum' | 'versions';

type Completion = { kind: 'activity'; title: string } | { kind: 'course' } | null;

/** Ícone da linha da atividade no acordeão do DS (vídeo, documento ou quiz). */
const LESSON_TYPE: Record<ActivityType, ContentLessonType> = {
  scorm: 'doc',
  pdf: 'doc',
  video: 'video',
  embed: 'video',
  audio: 'video',
  link: 'doc',
  quiz: 'quiz',
  presential: 'doc',
};

/**
 * Aviso neutro do player · o `Alert` do DS não serve aqui: a raiz escura da
 * Universidade troca os tokens de texto mas não o fundo tingido do Alert, e o
 * texto some. Com tokens neutros os dois mudam juntos.
 */
function Notice({ icon, title, description, action }: { icon: IconName; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className={styles.notice} role="status">
      <span className={styles.noticeIcon} aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <span className={styles.noticeText}>
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </span>
      {action}
    </div>
  );
}

/** Vídeo, embed e áudio têm a própria tela de conclusão no player. */
const PLAYER_COMPLETES: ActivityType[] = ['video', 'embed', 'audio'];

const Viewer: Record<Exclude<ActivityType, 'quiz'>, (props: ViewerProps) => ReactNode> = {
  scorm: ScormViewer,
  pdf: DocumentViewer,
  video: MediaViewer,
  embed: MediaViewer,
  audio: MediaViewer,
  link: LinkViewer,
  presential: PresentialViewer,
};

/**
 * Visão do colaborador · página do curso e player no mesmo shell de detalhe da
 * Universidade. A lateral (progresso + módulos e atividades) fica fixa; o
 * centro troca entre a página do curso e a atividade aberta.
 */
export function CourseLearner({ course, mode, onClose, favorite, initialProgress, extras }: CourseLearnerProps) {
  const [progress, setProgress] = useState<LearnerProgress>(() => {
    if (mode !== 'learner') return EMPTY_PROGRESS;
    const saved = getLearnerProgress(course.id);
    const untouched = saved.completedActivityIds.length === 0 && Object.keys(saved.quizAttempts).length === 0;
    return untouched && initialProgress ? initialProgress : saved;
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('about');
  const [openModuleIds, setOpenModuleIds] = useState<string[]>(() => course.modules.map((module) => module.id));
  const [completion, setCompletion] = useState<Completion>(null);
  /* Fila de marcos de gamificação cruzados · o modal da conquista só entra
     depois que o colaborador fecha a conclusão da atividade, senão duas
     comemorações disputam a mesma tela. */
  const [unlocked, setUnlocked] = useState<Achievement[]>([]);
  /* Camada própria do viewer aberta (o player simulado) · segura a conquista. */
  const [viewerOverlay, setViewerOverlay] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [competenciesOpen, setCompetenciesOpen] = useState(false);
  const [localFavorite, setLocalFavorite] = useState(false);
  /* Elemento da ilha clara · entra como `container` do modal de conclusão,
     que é portalizado. Vive em estado (e não em ref) porque o render precisa
     lê-lo. */
  const [previewRoot, setPreviewRoot] = useState<HTMLDivElement | null>(null);
  const { navigateToSub } = useNavigation();

  const flat = flattenActivities(course);
  const percent = progressPercent(course, progress);
  const title = courseTitleOrDefault(course);
  const current = flat.find((item) => item.activity.id === activeId) ?? null;

  const commit = (next: LearnerProgress) => {
    setProgress(next);
    if (mode === 'learner') saveLearnerProgress(course, next);
    const earned = achievementsUnlocked(course, progress, next);
    if (earned.length > 0) setUnlocked((queue) => [...queue, ...earned]);
  };

  const open = (activityId: string) => {
    if (isActivityLocked(course, progress, activityId)) {
      setNotice('Navegação sequencial: conclua a atividade anterior para liberar esta.');
      return;
    }
    setNotice(null);
    setViewerOverlay(false);
    setActiveId(activityId);
  };

  const goNext = () => {
    setCompletion(null);
    if (isCourseCompleted(course, progress)) {
      setActiveId(null);
      return;
    }
    const after = current ? flat.slice(current.index + 1).find((item) => !isCompleted(progress, item.activity.id)) : null;
    const target = after ?? nextPendingActivity(course, progress);
    if (target) open(target.activity.id);
    else setActiveId(null);
  };

  const complete = (activityId: string, options: { silent?: boolean } = {}) => {
    if (isCompleted(progress, activityId)) return;
    const next = markCompleted(progress, activityId);
    commit(next);
    if (isCourseCompleted(course, next)) {
      setCompletion({ kind: 'course' });
      return;
    }
    if (!options.silent) {
      const activity = flat.find((item) => item.activity.id === activityId)?.activity;
      setCompletion({ kind: 'activity', title: activity?.title ?? '' });
    }
  };

  const finishQuiz = (activityId: string, attempt: QuizAttempt) => {
    const withAttempt: LearnerProgress = {
      ...progress,
      quizAttempts: { ...progress.quizAttempts, [activityId]: [...(progress.quizAttempts[activityId] ?? []), attempt] },
    };
    const next = markCompleted(withAttempt, activityId);
    const firstTime = !isCompleted(progress, activityId);
    commit(next);
    if (isCourseCompleted(course, next) && firstTime) setCompletion({ kind: 'course' });
    else if (firstTime) setCompletion({ kind: 'activity', title: flat.find((item) => item.activity.id === activityId)?.activity.title ?? '' });
  };

  const startOrResume = () => {
    const target = resumeActivity(course, progress);
    if (target) open(target.activity.id);
  };

  const sidebar = (
    <div className={styles.sidebar}>
      <ContentProgressCard
        title="Progresso atual"
        contentTitle={title}
        progress={percent}
        continueLabel={courseActionLabel(percent)}
        onContinue={startOrResume}
      />
      <div className={styles.sidebarSection}>
        <h3 className={styles.sidebarTitle}>Conteúdo do curso</h3>
        {flat.length === 0 ? (
          <p className={styles.hint}>Este curso ainda não tem atividades.</p>
        ) : (
          <ContentModulesAccordion
            modules={course.modules.map((module) => ({
              id: module.id,
              title: module.name,
              lessons: module.activities.map((activity) => ({
                id: activity.id,
                title: activity.title,
                duration: activity.duration,
                completed: isCompleted(progress, activity.id),
                type: LESSON_TYPE[activity.type],
              })),
            }))}
            openModuleIds={openModuleIds}
            onOpenModuleIdsChange={setOpenModuleIds}
            onLessonClick={(_moduleId: string, lessonId: string) => open(lessonId)}
            completedLabel="Concluído"
          />
        )}
      </div>
    </div>
  );

  /* Aula em vídeo com arquivo de verdade · abre a página do curso no lugar da capa parada. */
  const introVideo = flat.find((item) => item.activity.type === 'video' && item.activity.file?.url)?.activity ?? null;
  const isFavorite = favorite?.isFavorite ?? localFavorite;
  const toggleFavorite = () => {
    if (!isFavorite) confettiBurst();
    if (favorite) favorite.onToggle();
    else setLocalFavorite((value) => !value);
  };

  const nextLabel = isCourseCompleted(course, progress) ? 'Voltar para o curso' : 'Próxima atividade';

  /* A conquista espera a atividade terminar de se despedir · nem a conclusão
     da atividade nem a tela de fim do player podem estar na frente. */
  const celebrating = completion === null && !viewerOverlay ? (unlocked[0] ?? null) : null;

  const openMarketplace = () => {
    setUnlocked([]);
    /* O curso fica salvo · sair daqui pro Marketplace não perde progresso. */
    onClose();
    navigateToSub('gamificacao', 'marketplace');
  };

  return (
    /* A pré-visualização é sempre clara · é como o colaborador vê o curso,
       independente do tema em que o admin está editando. O `data-theme`
       daqui também serve de `container` pro modal de conclusão, que é
       portalizado e sairia da ilha clara. */
    <div
      ref={setPreviewRoot}
      className={mode === 'preview' ? styles.lightPreview : undefined}
      data-theme={mode === 'preview' ? 'light' : undefined}
    >
      <LearnerShell ariaLabel={title} closeLabel={mode === 'preview' ? 'Fechar pré-visualização' : 'Voltar ao catálogo de cursos'} onClose={onClose} viewKey={activeId ?? 'course'} sidebar={sidebar}>
        <div className={styles.main}>
          {mode === 'preview' && (
            <Notice
              icon="eye"
              title={course.status === 'published' ? 'Pré-visualização · Publicado' : 'Pré-visualização · Rascunho'}
              description="É assim que o colaborador vê o curso. O progresso desta prévia não é salvo."
              action={
                <Button variant="secondary" size="sm" onClick={onClose}>
                  Continuar editando
                </Button>
              }
            />
          )}
          {notice && (
            <Notice
              icon="lock-01"
              title={notice}
              action={
                <Button variant="tertiary" size="sm" onClick={() => setNotice(null)}>
                  Entendi
                </Button>
              }
            />
          )}

          {current ? (
            <section className={styles.player} aria-label={current.activity.title}>
              <div className={styles.playerTop}>
                <Button variant="tertiary" size="sm" iconLeading={<Icon name="arrow-left" size={16} />} onClick={() => setActiveId(null)}>
                  Página do curso
                </Button>
                <span className={styles.crumb}>
                  {current.moduleName} · Atividade {current.index + 1} de {flat.length}
                </span>
              </div>
              <div className={styles.activityHeading}>
                <p className={styles.eyebrow}>{ACTIVITY_TYPES[current.activity.type].label}</p>
                <h2 className={styles.activityTitle}>{current.activity.title}</h2>
              </div>
              {current.activity.type === 'quiz' ? (
                <QuizViewer
                  key={current.activity.id}
                  activity={current.activity}
                  attempts={progress.quizAttempts[current.activity.id] ?? []}
                  onFinish={(attempt) => finishQuiz(current.activity.id, attempt)}
                  onNext={goNext}
                  nextLabel={nextLabel}
                />
              ) : (
                (() => {
                  const ActivityViewer = Viewer[current.activity.type];
                  const activityId = current.activity.id;
                  return (
                    <ActivityViewer
                      key={activityId}
                      course={course}
                      activity={current.activity}
                      position={current.index + 1}
                      completed={isCompleted(progress, activityId)}
                      onComplete={() =>
                        /* O player simulado tem tela de conclusão própria · o vídeo de verdade não. */
                        complete(activityId, { silent: PLAYER_COMPLETES.includes(current.activity.type) && !current.activity.file?.url })
                      }
                      onNext={goNext}
                      onOverlayChange={setViewerOverlay}
                    />
                  );
                })()
              )}
              {isCompleted(progress, current.activity.id) && current.activity.type !== 'quiz' && (
                <div>
                  <Button variant="secondary" iconTrailing={<Icon name="arrow-right" size={16} />} onClick={goNext}>
                    {nextLabel}
                  </Button>
                </div>
              )}
            </section>
          ) : (
            <>
              <ContentDetailHeader
                title={title}
                creator={course.author}
                durationLabel={`${catalogDurationLabel(courseDurationSeconds(course))} de duração`}
                rating={extras?.rating ?? 0}
                tags={course.categoryIds.map(categoryLabel)}
                tagAppearance="modern"
                isFavorite={isFavorite}
                onFavoriteToggle={toggleFavorite}
                shareActions={[]}
              />
              {extras?.banner}
              <UnderlineTabs
                ariaLabel="Seções do curso"
                tabs={[
                  { id: 'about', label: 'Sobre o curso' },
                  ...(extras?.certificate ? [{ id: 'certificate', label: 'Certificado' }] : []),
                  { id: 'forum', label: 'Fórum' },
                  { id: 'versions', label: 'Versões' },
                ]}
                value={tab}
                onChange={(id) => setTab(id as Tab)}
              />
              {tab === 'about' && (
                <div className={styles.about}>
                  {introVideo?.file?.url ? (
                    <CourseVideoPlayer src={introVideo.file.url} poster={course.cover?.url} title={introVideo.title} />
                  ) : (
                    course.cover && <img className={styles.cover} src={course.cover.url} alt={`Capa do curso ${title}`} />
                  )}
                  {!course.certificate.templateId && (
                    <Notice icon="alert-circle" title="Observação: este curso não concede certificado." />
                  )}
                  {course.learningOutcomes.some((item) => item.trim()) && (
                    <section className={styles.outcomes}>
                      <h3 className={styles.sidebarTitle}>O que você irá aprender?</h3>
                      <div className={styles.outcomeBadges}>
                        {course.learningOutcomes
                          .filter((item) => item.trim())
                          .map((outcome) => (
                            <Badge
                              key={outcome}
                              type="badge-modern"
                              color="gray"
                              size="sm"
                              icon="icon-leading"
                              /* Check sem cor própria · herda o cinza do texto do
                                 badge-modern. */
                              iconLeading={<Icon name="check" size={12} />}
                            >
                              {outcome}
                            </Badge>
                          ))}
                      </div>
                    </section>
                  )}
                  {course.description.trim() && (
                    <ExpandableTextBlock
                      title="Descrição do curso"
                      text={course.description}
                      expanded={descriptionOpen}
                      onExpandedChange={setDescriptionOpen}
                      clampLines={3}
                    />
                  )}
                  {extras?.competencies && (
                    <ExpandableTextBlock
                      title="Competências que você irá desenvolver"
                      text={extras.competencies}
                      expanded={competenciesOpen}
                      onExpandedChange={setCompetenciesOpen}
                      clampLines={1}
                    />
                  )}
                  {course.facilitators.length > 0 && (
                    <section className={styles.facilitators}>
                      <h3 className={styles.sidebarTitle}>Quem vai facilitar o conteúdo?</h3>
                      <FacilitatorGrid
                        columns={2}
                        facilitators={course.facilitators.map((facilitator) => ({
                          id: facilitator.id,
                          name: facilitator.name,
                          role: facilitator.role ?? (facilitator.kind === 'internal' ? 'Facilitador interno' : 'Facilitador externo'),
                          avatarSrc: facilitator.photoUrl,
                          contactLinks: [{ type: 'mail', href: `mailto:${facilitator.email}` }],
                        }))}
                      />
                    </section>
                  )}
                  {extras?.comments}
                </div>
              )}
              {tab === 'certificate' &&
                (typeof extras?.certificate === 'function'
                  ? extras.certificate(isCourseCompleted(course, progress))
                  : extras?.certificate)}
              {tab === 'forum' && extras?.forum}
              {tab === 'forum' && !extras?.forum && (
                <EmptyState
                  iconName="message-chat-circle"
                  title="Nenhuma pergunta ainda"
                  subtitle="As perguntas e comentários sobre o curso aparecem aqui."
                />
              )}
              {tab === 'versions' && (
                <div className={styles.version}>
                  <Badge type="pill-color" size="sm" color={course.status === 'published' ? 'success' : 'warning'} icon="dot">
                    {course.status === 'published' ? 'Versão publicada' : 'Rascunho'}
                  </Badge>
                  <span className={styles.hint}>
                    {course.publishedAt
                      ? `Publicada em ${new Date(course.publishedAt).toLocaleDateString('pt-BR')}`
                      : 'Ainda não publicado'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </LearnerShell>

      <Modal
        open={completion !== null}
        onClose={() => setCompletion(null)}
        container={mode === 'preview' ? previewRoot : undefined}
        size="sm"
        closeButton={false}
        featuredIcon={<Icon name={completion?.kind === 'course' ? 'trophy-01' : 'check-circle'} size={24} />}
        featuredIconVariant="success"
        featuredIconShape="circle"
        title={completion?.kind === 'course' ? 'Parabéns, você finalizou o curso!' : 'Parabéns, você finalizou a atividade!'}
        subtitle={
          completion?.kind === 'course'
            ? title
            : completion?.kind === 'activity'
              ? `${completion.title} · outra atividade já pode ser iniciada.`
              : ''
        }
        actionsType="horizontalFill"
        actions={
          completion?.kind === 'course' ? (
            <Button
              variant="primary"
              onClick={() => {
                setCompletion(null);
                setActiveId(null);
              }}
            >
              Fechar
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setCompletion(null)}>
                {current?.activity.type === 'quiz' ? 'Ver resultado' : 'Ficar aqui'}
              </Button>
              <Button variant="primary" onClick={goNext}>
                Próxima atividade
              </Button>
            </>
          )
        }
      />

      <AchievementUnlockedModal
        achievement={celebrating}
        courseTitle={title}
        totalPoints={pointsEarned(course, progress)}
        onClose={() => setUnlocked((queue) => queue.slice(1))}
        /* Na pré-visualização do editor não há pra onde ir · o admin está
           editando o curso, não gastando pontos. */
        onOpenMarketplace={mode === 'learner' ? openMarketplace : undefined}
        container={mode === 'preview' ? previewRoot : undefined}
      />
    </div>
  );
}
