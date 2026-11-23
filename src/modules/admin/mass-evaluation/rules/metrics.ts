import type { MassEvaluation } from '../types';
import { answersOf, buildSteps } from './answering';

/* Leitura do andamento · TS puro. Na produção esses números vêm prontos de
   `reports/stats`, `reports/progress` e afins; aqui saem das respostas. */

export type ProgressStatus = 'not-started' | 'in-progress' | 'finished';

export const PROGRESS_LABEL: Record<ProgressStatus, string> = {
  'not-started': 'Não iniciado',
  'in-progress': 'Em progresso',
  finished: 'Finalizado',
};

export function evaluatorIds(evaluation: MassEvaluation): string[] {
  return [...new Set(evaluation.relationships.map((r) => r.evaluatorId))];
}

export function evaluatedIds(evaluation: MassEvaluation): string[] {
  return [...new Set(evaluation.relationships.map((r) => r.evaluatedId))];
}

export function evaluatorStatus(evaluation: MassEvaluation, evaluatorId: string): ProgressStatus {
  const answers = answersOf(evaluation, evaluatorId);
  if (answers.finishedAt) return 'finished';
  const any = Object.values(answers.allocations).some((row) => Object.keys(row).length > 0);
  return any ? 'in-progress' : 'not-started';
}

/** Status de um avaliador para um avaliado específico. */
export function pairStatus(evaluation: MassEvaluation, evaluatorId: string, evaluatedId: string): ProgressStatus {
  const answers = answersOf(evaluation, evaluatorId);
  if (answers.finishedAt) return 'finished';
  const any = buildSteps(evaluation).some((step) => answers.allocations[step.key]?.[evaluatedId]);
  return any ? 'in-progress' : 'not-started';
}

/** Status do avaliado: finalizado quando todos os avaliadores dele finalizaram. */
export function evaluatedStatus(evaluation: MassEvaluation, evaluatedId: string): ProgressStatus {
  const statuses = evaluation.relationships
    .filter((r) => r.evaluatedId === evaluatedId)
    .map((r) => pairStatus(evaluation, r.evaluatorId, evaluatedId));
  if (statuses.length > 0 && statuses.every((s) => s === 'finished')) return 'finished';
  if (statuses.some((s) => s !== 'not-started')) return 'in-progress';
  return 'not-started';
}

/** Engajamento = avaliadores que finalizaram ÷ avaliadores, em %. */
export function engagementOf(evaluation: MassEvaluation): number {
  const ids = evaluatorIds(evaluation);
  if (ids.length === 0) return 0;
  const done = ids.filter((id) => evaluatorStatus(evaluation, id) === 'finished').length;
  return Math.round((done / ids.length) * 100);
}
