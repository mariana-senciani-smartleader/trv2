import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, EmptyState, Icon, SaveStatus, type SaveStatusState } from '@smartleader/ui';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { ToastProvider } from '../../../../../components/Toast/ToastProvider';
import { useToast } from '../../../../../hooks/useToast';
import { usePrototypeState } from '../data/prototypeState';
import { CourseLearner } from '../learner/CourseLearner';
import { CONTENTS_LIST_PATH, courseIdFromPath } from '../routes';
import {
  COURSE_STEPS,
  courseStepStates,
  courseTitleOrDefault,
  DEFAULT_STEP,
  isCourseStepId,
  resolveOpenStep,
  type CourseStepId,
} from '../rules/course';
import { StepNav } from './components/StepNav';
import { AboutStep } from './steps/AboutStep';
import { ActivitiesStep } from './steps/ActivitiesStep';
import { EnrollmentStep } from './steps/EnrollmentStep';
import { FacilitatorsStep, ForumStep, GamificationStep, TrailsStep } from './steps/OptionalSteps';
import { useCourseEditor, type SaveState } from './useCourseEditor';
import styles from './CourseEditorPage.module.css';

const SAVE_STATUS: Record<SaveState, SaveStatusState> = {
  idle: 'saved',
  saving: 'saving',
  saved: 'saved',
  error: 'error',
};

const timeLabel = (date: Date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/* Linha de leitura · a 40% da altura da janela. Abaixo dela a seção ainda está
   "chegando"; acima, já é a etapa em que se está. É proporção, e não um número
   fixo, porque o topo onde uma seção rolada pro topo repousa depende do
   cabeçalho fixo e do padding do scroller do AppShell · medir isso daria um
   valor que quebra na primeira mudança de casca. */
const readingLine = () => window.innerHeight * 0.4;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Editor de curso do admin · rota `/studio/course/:id?step=`. A etapa aberta
 * vive na URL (mesmo roteamento das abas, agora como trilha vertical).
 */
export default function CourseEditorPage() {
  return (
    <ToastProvider>
      <CourseEditorView />
    </ToastProvider>
  );
}

function CourseEditorView() {
  const { pathname } = useLocation();
  const courseId = courseIdFromPath(pathname) ?? '';
  const { revision, admin } = usePrototypeState();
  /* Trocar de curso ou o estado do protótipo (botão do header) remonta o
     editor inteiro, com o estado local e o autosave do curso novo. */
  return <CourseEditorContent key={`${courseId}:${revision}`} courseId={courseId} replaySteps={admin === 'filled'} />;
}

function CourseEditorContent({ courseId, replaySteps }: { courseId: string; replaySteps: boolean }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const { course, edit, saveState, savedAt, retrySave, publish } = useCourseEditor(courseId);
  const [previewOpen, setPreviewOpen] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const stepParam = params.get('step');
  const desiredStep: CourseStepId = isCourseStepId(stepParam) ? stepParam : DEFAULT_STEP;
  /* Deep link pra uma etapa ainda bloqueada cai na primeira pendente. */
  const step = course ? resolveOpenStep(course, desiredStep) : desiredStep;

  /* Etapas já liberadas · são as seções que existem na página. O editor é um
     documento só: termina uma etapa e a seguinte aparece logo abaixo, em vez
     de obrigar o usuário a parar e clicar na trilha. */
  const states = useMemo(() => (course ? courseStepStates(course) : []), [course]);
  const openSteps = useMemo(
    () => COURSE_STEPS.filter((_, index) => states[index]?.unlocked),
    [states],
  );
  const openKey = openSteps.map((item) => item.id).join(',');

  const scrollToStep = (next: CourseStepId, behavior: ScrollBehavior) => {
    contentRef.current?.querySelector(`[data-step="${next}"]`)?.scrollIntoView({ block: 'start', behavior });
  };

  const setStepParam = (next: CourseStepId) => {
    setParams(
      (previous) => {
        const nextParams = new URLSearchParams(previous);
        nextParams.set('step', next);
        return nextParams;
      },
      { replace: true },
    );
  };

  const goToStep = (next: CourseStepId) => {
    setStepParam(next);
    scrollToStep(next, reducedMotion() ? 'auto' : 'smooth');
  };

  /* O scroller do AppShell guarda a posição da lista de Conteúdos · o editor
     abre na etapa pedida pela URL, ou no topo. */
  useEffect(() => {
    if (desiredStep === DEFAULT_STEP) pageRef.current?.scrollIntoView({ block: 'start' });
    else scrollToStep(desiredStep, 'auto');
    // Só na abertura · depois quem manda na posição é a rolagem do usuário.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* A trilha segue a leitura: a etapa ativa é a última seção cujo topo já
     passou da linha de leitura. A URL continua sendo a fonte de verdade ·
     muda só quem a escreve. O `scroll` não borbulha, mas é capturado, então um
     ouvinte na janela pega a rolagem de qualquer scroller acima da página. */
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
    if (sections.length === 0) return;

    const sync = () => {
      let current = sections[0];
      const line = readingLine();
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section;
      }
      /* No fim da página as últimas seções podem nunca alcançar a linha · ali
         a etapa ativa é a última, que é o que se está lendo de fato. */
      const last = sections[sections.length - 1];
      if (last.getBoundingClientRect().bottom <= window.innerHeight + 4) current = last;
      const id = current.dataset.step ?? null;
      if (isCourseStepId(id) && id !== step) setStepParam(id);
    };

    sync();
    window.addEventListener('scroll', sync, { capture: true, passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync, { capture: true });
      window.removeEventListener('resize', sync);
    };
    // `setStepParam` é recriado a cada render · as deps reais são estas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, openKey]);

  if (!course) {
    return (
      <div className={styles.page}>
        <div className={styles.missing}>
          <EmptyState
            iconName="book-open-01"
            title="Curso não encontrado"
            subtitle="Ele pode ter sido excluído da lista de Conteúdos."
            action={{ label: 'Voltar para conteúdos', onClick: () => navigate(CONTENTS_LIST_PATH) }}
          />
        </div>
      </div>
    );
  }

  const published = course.status === 'published';

  const handlePublish = () => {
    const result = publish();
    if (!result) {
      toast.show({ message: 'Não foi possível publicar. Tente novamente.', variant: 'error' });
      return;
    }
    toast.show({
      message: published ? 'Alterações publicadas' : 'Curso publicado · já aparece no catálogo do colaborador',
    });
  };

  return (
    <div className={styles.page} ref={pageRef}>
      <div className={styles.editor}>
        <header className={styles.header}>
          <Button
            variant="tertiary"
            size="sm"
            iconLeading={<Icon name="arrow-left" size={16} />}
            onClick={() => navigate(CONTENTS_LIST_PATH)}
          >
            Conteúdos
          </Button>
          <div className={styles.titleGroup}>
            <h1 className={styles.title} title={courseTitleOrDefault(course)}>
              {courseTitleOrDefault(course)}
            </h1>
            <Badge type="pill-color" size="sm" color={published ? 'success' : 'warning'} icon="dot">
              {published ? 'Publicado' : 'Rascunho'}
            </Badge>
          </div>
          <div className={styles.headerActions}>
            <SaveStatus
              state={SAVE_STATUS[saveState]}
              savedAt={savedAt}
              onRetry={retrySave}
              labels={{
                saving: 'Salvando…',
                saved: 'Salvo',
                savedAt: (date: Date) => `Salvo às ${timeLabel(date)}`,
                error: 'Não foi possível salvar',
                retry: 'Tentar de novo',
              }}
            />
            <Button variant="secondary" iconLeading={<Icon name="eye" size={16} />} onClick={() => setPreviewOpen(true)}>
              Pré-visualizar
            </Button>
            <Button variant="primary" iconLeading={<Icon name="upload-01" size={16} />} onClick={handlePublish}>
              Publicar
            </Button>
          </div>
        </header>

        <div className={styles.body}>
          <aside className={styles.rail}>
            <StepNav course={course} current={step} onSelect={goToStep} replay={replaySteps} />
          </aside>
          <main className={styles.content} ref={contentRef}>
            {openSteps.map((meta) => (
              <section
                key={meta.id}
                className={styles.section}
                data-step={meta.id}
                /* A etapa em leitura ganha a moldura acesa e o realce de
                   entrada · é o que avisa que a rolagem trocou de etapa. */
                data-current={meta.id === step}
                aria-label={meta.label}
              >
                {meta.id === 'about' && <AboutStep course={course} edit={edit} />}
                {meta.id === 'activities' && <ActivitiesStep course={course} edit={edit} />}
                {meta.id === 'facilitators' && <FacilitatorsStep course={course} edit={edit} />}
                {meta.id === 'enrollment' && <EnrollmentStep course={course} edit={edit} />}
                {meta.id === 'gamification' && <GamificationStep course={course} edit={edit} />}
                {meta.id === 'forum' && <ForumStep />}
                {meta.id === 'trails' && <TrailsStep course={course} />}
              </section>
            ))}
          </main>
        </div>
      </div>

      {previewOpen && <CourseLearner mode="preview" course={course} onClose={() => setPreviewOpen(false)} />}
    </div>
  );
}
