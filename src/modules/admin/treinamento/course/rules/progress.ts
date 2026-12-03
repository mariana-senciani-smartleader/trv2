/**
 * Progresso do colaborador no curso · reproduz o comportamento do SML em
 * produção (mapeamento de 29/11/2026): o progresso sobe por atividade
 * concluída, o botão principal muda de "Iniciar curso" para "Revisar conteúdo"
 * e a navegação sequencial trava as atividades seguintes. TS puro.
 */
import type { Activity, Course, LearnerProgress } from '../types';

export interface FlatActivity {
  activity: Activity;
  moduleId: string;
  moduleName: string;
  /** Posição no curso inteiro, a partir de 0. */
  index: number;
}

export const EMPTY_PROGRESS: LearnerProgress = { completedActivityIds: [], quizAttempts: {} };

export function flattenActivities(course: Course): FlatActivity[] {
  const flat: FlatActivity[] = [];
  for (const module of course.modules) {
    for (const activity of module.activities) {
      flat.push({ activity, moduleId: module.id, moduleName: module.name, index: flat.length });
    }
  }
  return flat;
}

export function isCompleted(progress: LearnerProgress, activityId: string): boolean {
  return progress.completedActivityIds.includes(activityId);
}

export function progressPercent(course: Course, progress: LearnerProgress): number {
  const flat = flattenActivities(course);
  if (!flat.length) return 0;
  const done = flat.filter((item) => isCompleted(progress, item.activity.id)).length;
  return Math.round((done / flat.length) * 100);
}

export function isCourseCompleted(course: Course, progress: LearnerProgress): boolean {
  const flat = flattenActivities(course);
  return flat.length > 0 && flat.every((item) => isCompleted(progress, item.activity.id));
}

/** Primeira atividade ainda não concluída · `null` quando o curso acabou. */
export function nextPendingActivity(course: Course, progress: LearnerProgress): FlatActivity | null {
  return flattenActivities(course).find((item) => !isCompleted(progress, item.activity.id)) ?? null;
}

/** Atividade em que o botão principal do curso entra. */
export function resumeActivity(course: Course, progress: LearnerProgress): FlatActivity | null {
  return nextPendingActivity(course, progress) ?? flattenActivities(course)[0] ?? null;
}

/**
 * Navegação sequencial: a atividade só abre quando todas as anteriores
 * estão concluídas. Sem a configuração, tudo fica livre.
 */
export function isActivityLocked(course: Course, progress: LearnerProgress, activityId: string): boolean {
  if (!course.settings.sequentialNavigation) return false;
  const flat = flattenActivities(course);
  const position = flat.findIndex((item) => item.activity.id === activityId);
  if (position <= 0) return false;
  return flat.slice(0, position).some((item) => !isCompleted(progress, item.activity.id));
}

export function courseActionLabel(percent: number): string {
  if (percent <= 0) return 'Iniciar curso';
  if (percent >= 100) return 'Revisar conteúdo';
  return 'Continuar de onde parou';
}

/**
 * Atividade presencial depende da lista de presença do facilitador · o
 * colaborador só conclui sozinho quando a presença é opcional.
 */
export function canSelfComplete(activity: Activity): boolean {
  if (activity.type !== 'presential') return true;
  return Boolean(activity.presential?.optionalAttendance);
}

export function markCompleted(progress: LearnerProgress, activityId: string): LearnerProgress {
  if (isCompleted(progress, activityId)) return progress;
  return { ...progress, completedActivityIds: [...progress.completedActivityIds, activityId] };
}
