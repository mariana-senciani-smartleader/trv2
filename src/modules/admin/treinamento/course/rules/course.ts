/**
 * Regras do editor de curso · TS puro, zero React. É o que a implementação real
 * copia: quais etapas existem e quais são essenciais, o que cada tipo de
 * atividade pede, o que pode ser movido/excluído e quando o curso aparece pro
 * colaborador.
 */
import type {
  Activity,
  ActivityType,
  Course,
  CourseModule,
  Enrollment,
  EnrollmentAccess,
} from '../types';
import { formatDuration, parseDuration, sumDurations } from './duration';

/* ── Etapas do editor ───────────────────────────────────────────────────── */

export type CourseStepId =
  | 'about'
  | 'activities'
  | 'facilitators'
  | 'enrollment'
  | 'gamification'
  | 'forum'
  | 'trails';

export interface CourseStep {
  id: CourseStepId;
  label: string;
  description: string;
  /** Etapa opcional · as essenciais são Sobre, Atividades e Inscrição. */
  optional: boolean;
}

/** Mesma ordem das abas do SML · agora uma trilha vertical. */
export const COURSE_STEPS: CourseStep[] = [
  { id: 'about', label: 'Sobre esse curso', description: 'Nome, descrição, capa e custo', optional: false },
  { id: 'activities', label: 'Atividades', description: 'Módulos e conteúdos do curso', optional: false },
  { id: 'facilitators', label: 'Facilitadores', description: 'Quem conduz o treinamento', optional: true },
  { id: 'enrollment', label: 'Inscrição', description: 'Quem acessa e obrigatoriedade', optional: false },
  { id: 'gamification', label: 'Gamificação', description: 'Conquistas e pontuações', optional: true },
  { id: 'forum', label: 'Fórum', description: 'Discussões dos alunos', optional: true },
  { id: 'trails', label: 'Trilhas', description: 'Trilhas que incluem o curso', optional: true },
];

export const DEFAULT_STEP: CourseStepId = 'about';

export function isCourseStepId(value: string | null): value is CourseStepId {
  return COURSE_STEPS.some((step) => step.id === value);
}

/* ── Conclusão das etapas ───────────────────────────────────────────────── */

export interface CourseStepState {
  id: CourseStepId;
  /** Todas as tarefas da etapa foram feitas · é o que marca o check. */
  complete: boolean;
  /** Etapa alcançada · as essenciais anteriores já estão completas. */
  unlocked: boolean;
}

/** Campos obrigatórios que ainda faltam na etapa · 0 quando está completa. */
export function stepMissingCount(course: Course, step: CourseStepId): number {
  switch (step) {
    case 'about':
      return [course.title.trim(), course.description.trim(), course.categoryIds.length, course.cover].filter(
        (value) => !value,
      ).length;
    case 'activities':
      return countActivities(course) > 0 ? 0 : 1;
    case 'enrollment':
      return [course.enrollment.access, course.enrollment.requirement].filter((value) => !value).length;
    default:
      return 0;
  }
}

/**
 * Etapa opcional está feita quando tem conteúdo. Fórum e Trilhas são só
 * leitura (o conteúdo vem de fora do editor), então nunca ganham check.
 */
function isOptionalStepDone(course: Course, step: CourseStepId): boolean {
  if (step === 'facilitators') return course.facilitators.length > 0;
  if (step === 'gamification') return course.achievements.length > 0;
  return false;
}

export function isStepComplete(course: Course, step: CourseStepId): boolean {
  const meta = COURSE_STEPS.find((item) => item.id === step);
  if (!meta) return false;
  return meta.optional ? isOptionalStepDone(course, step) : stepMissingCount(course, step) === 0;
}

/** A etapa abre quando todas as essenciais antes dela estão completas. */
export function isStepUnlocked(course: Course, step: CourseStepId): boolean {
  const index = COURSE_STEPS.findIndex((item) => item.id === step);
  if (index <= 0) return true;
  return COURSE_STEPS.slice(0, index)
    .filter((item) => !item.optional)
    .every((item) => isStepComplete(course, item.id));
}

export function courseStepStates(course: Course): CourseStepState[] {
  return COURSE_STEPS.map((step) => ({
    id: step.id,
    complete: isStepComplete(course, step.id),
    unlocked: isStepUnlocked(course, step.id),
  }));
}

/** Etapa que o editor abre quando a pedida na URL ainda está bloqueada. */
export function resolveOpenStep(course: Course, desired: CourseStepId): CourseStepId {
  if (isStepUnlocked(course, desired)) return desired;
  const pending = COURSE_STEPS.find((step) => !step.optional && !isStepComplete(course, step.id));
  return pending?.id ?? DEFAULT_STEP;
}

/* ── Tipos de atividade ─────────────────────────────────────────────────── */

export type ActivityGroup = 'media' | 'assessment' | 'external';

export interface ActivityTypeMeta {
  label: string;
  description: string;
  group: ActivityGroup;
  /** Extensões aceitas no upload · vazio quando o tipo não sobe arquivo. */
  accept: string;
  acceptLabel: string;
}

export const ACTIVITY_TYPES: Record<ActivityType, ActivityTypeMeta> = {
  scorm: { label: 'Scorm', description: 'Cursos no padrão SCORM 1.2 ou 2004', group: 'media', accept: '.zip', acceptLabel: '.zip' },
  pdf: { label: 'PDF/PPT', description: 'Arquivos com extensão PDF ou PPT', group: 'media', accept: '.pdf,.ppt,.pptx', acceptLabel: '.pdf, .ppt, .pptx' },
  video: { label: 'Vídeo', description: 'Vídeos com formato MP4 ou AVI', group: 'media', accept: '.mp4,.avi', acceptLabel: '.mp4, .avi' },
  embed: { label: 'Video Embed', description: 'Link de um vídeo do YouTube, Vimeo ou Panda', group: 'media', accept: '', acceptLabel: '' },
  audio: { label: 'Áudio', description: 'Áudios em MP3, AAC, OGG ou WEBM', group: 'media', accept: '.mp3,.aac,.ogg,.webm', acceptLabel: '.mp3, .aac, .ogg, .webm' },
  quiz: { label: 'Quiz', description: 'Quizzes com questões de múltipla escolha', group: 'assessment', accept: '', acceptLabel: '' },
  link: { label: 'Link', description: 'Links de sites externos', group: 'external', accept: '', acceptLabel: '' },
  presential: { label: 'Presencial', description: 'Atividades presenciais', group: 'external', accept: '', acceptLabel: '' },
};

/** Grupos da grade de tipos, na ordem em que aparecem. */
export const ACTIVITY_GROUPS: { id: ActivityGroup; label: string; types: ActivityType[] }[] = [
  { id: 'media', label: 'Mídia e conteúdo', types: ['scorm', 'pdf', 'video', 'embed', 'audio'] },
  { id: 'assessment', label: 'Avaliação', types: ['quiz'] },
  { id: 'external', label: 'Externo e presencial', types: ['link', 'presential'] },
];

export function activityUploadsFile(type: ActivityType): boolean {
  return ACTIVITY_TYPES[type].accept !== '';
}

export function activityUsesUrl(type: ActivityType): boolean {
  return type === 'embed' || type === 'link';
}

export function activityLocksSeek(type: ActivityType): boolean {
  return type === 'video' || type === 'embed';
}

/** Sem título digitado, a atividade leva o nome do tipo (como no SML). */
export function activityTitleOrDefault(type: ActivityType, title: string): string {
  return title.trim() || ACTIVITY_TYPES[type].label;
}

/** Extrai o domínio exibido no card de link do colaborador. */
export function linkDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/* ── Módulos e atividades ───────────────────────────────────────────────── */

export function moduleDuration(module: CourseModule): string {
  return sumDurations(module.activities.map((activity) => activity.duration));
}

export function courseDurationSeconds(course: Course): number {
  return course.modules.reduce(
    (total, module) =>
      total + module.activities.reduce((sum, activity) => sum + (parseDuration(activity.duration) ?? 0), 0),
    0,
  );
}

export function courseDuration(course: Course): string {
  return formatDuration(courseDurationSeconds(course));
}

export function countActivities(course: Course): number {
  return course.modules.reduce((total, module) => total + module.activities.length, 0);
}

/** O último módulo não pode ser excluído · o curso sempre tem onde adicionar conteúdo. */
export function canDeleteModule(course: Course): boolean {
  return course.modules.length > 1;
}

export function canMove(index: number, direction: -1 | 1, length: number): boolean {
  const target = index + direction;
  return target >= 0 && target < length;
}

export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  if (!canMove(index, direction, list.length)) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + direction, 0, item);
  return next;
}

/** Cópia da atividade logo abaixo da original, com "(cópia)" no título. */
export function duplicateActivity(activity: Activity, newId: string): Activity {
  const copy: Activity = JSON.parse(JSON.stringify(activity));
  return { ...copy, id: newId, title: `${activity.title} (cópia)` };
}

export function nextModuleName(course: Course): string {
  return `Módulo ${course.modules.length + 1}`;
}

/* ── Inscrição ──────────────────────────────────────────────────────────── */

/** Turmas só valem no acesso "Por Turmas" · trocar para "Para Todos" limpa a lista. */
export function setEnrollmentAccess(enrollment: Enrollment, access: EnrollmentAccess): Enrollment {
  return { ...enrollment, access, classIds: access === 'everyone' ? [] : enrollment.classIds };
}

export function classesApply(enrollment: Enrollment): boolean {
  return enrollment.access !== 'everyone';
}

/* ── Publicação e catálogo ──────────────────────────────────────────────── */

/** O colaborador só encontra no catálogo o curso publicado. */
export function isVisibleToLearners(course: Course): boolean {
  return course.status === 'published';
}

export const NEW_COURSE_TITLE = 'Seu Treinamento';

export function courseTitleOrDefault(course: Course): string {
  return course.title.trim() || NEW_COURSE_TITLE;
}
