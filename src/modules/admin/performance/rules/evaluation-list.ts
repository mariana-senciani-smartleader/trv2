/**
 * Regras da lista de ciclos avaliativos · TypeScript puro, zero React
 * (invariante 17). É o que a implementação real copia: filtro de status, busca,
 * ordenação e formatação dos valores da tabela.
 */
import type { Evaluation } from '../data/evaluations';

/**
 * Linha da tabela · as indicações vêm do store de indicações (pessoas que
 * indicaram), `null` quando o ciclo não usa indicação.
 */
export type EvaluationRow = Evaluation & { nominations: number | null };

export type EvaluationStatusFilter = 'active' | 'inactive' | 'all';

export const STATUS_FILTER_LABELS: Record<EvaluationStatusFilter, string> = {
  active: 'Ativas',
  inactive: 'Inativas',
  all: 'Todas',
};

export function parseStatusFilter(value: string): EvaluationStatusFilter | undefined {
  return (['active', 'inactive', 'all'] as const).find((status) => status === value);
}

/** Busca ignora caixa e acento · "avaliacao" encontra "Avaliação". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function filterEvaluations<T extends Evaluation>(
  evaluations: readonly T[],
  { query, status }: { query: string; status: EvaluationStatusFilter },
): T[] {
  const needle = normalize(query);
  return evaluations.filter((evaluation) => {
    if (status === 'active' && !evaluation.active) return false;
    if (status === 'inactive' && evaluation.active) return false;
    return needle === '' || normalize(evaluation.name).includes(needle);
  });
}

export type EvaluationSortKey =
  | 'name'
  | 'createdAt'
  | 'updatedAt'
  | 'evaluationReleased'
  | 'scoresReleased'
  | 'nominations'
  | 'goal';

export const EVALUATION_SORT_KEYS: readonly EvaluationSortKey[] = [
  'name',
  'createdAt',
  'updatedAt',
  'evaluationReleased',
  'scoresReleased',
  'nominations',
  'goal',
];

export function parseSortKey(value: string): EvaluationSortKey | undefined {
  return EVALUATION_SORT_KEYS.find((key) => key === value);
}

function compare(a: EvaluationRow, b: EvaluationRow, key: EvaluationSortKey): number {
  switch (key) {
    case 'name':
      return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
    case 'createdAt':
    case 'updatedAt':
      /* ISO ordena como texto. */
      return a[key].localeCompare(b[key]);
    case 'evaluationReleased':
    case 'scoresReleased':
      return Number(a[key]) - Number(b[key]);
    case 'nominations':
      /* Sem indicação conta como zero. */
      return (a.nominations ?? 0) - (b.nominations ?? 0);
    case 'goal':
      return a.goal - b.goal;
  }
}

/** Sem ordenação escolhida, a lista vem da criação mais recente para a mais antiga. */
export function sortEvaluations<T extends EvaluationRow>(
  evaluations: readonly T[],
  sort: { key: EvaluationSortKey; direction: 'asc' | 'desc' } | null,
): T[] {
  const { key, direction } = sort ?? { key: 'createdAt', direction: 'desc' };
  const factor = direction === 'asc' ? 1 : -1;
  return [...evaluations].sort((a, b) => compare(a, b, key) * factor);
}

/** `2026-10-07` → `07/10/2026`. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

/** `75` → `75,00%`. */
export function formatGoal(goal: number): string {
  return `${goal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}
