import type { EvaluationStatus } from '../types';

/** Rótulo do status da avaliação (código 1 a 4 na produção). */
export const STATUS_LABEL: Record<EvaluationStatus, string> = {
  draft: 'Rascunho',
  released: 'Liberada',
  completed: 'Concluída',
  archived: 'Arquivada',
};
