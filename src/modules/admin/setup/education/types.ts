/** Situação da escolaridade · arquivada some das opções, mas não é apagada. */
export type EducationStatus = 'active' | 'archived';

export type SortDirection = 'asc' | 'desc';

/**
 * Escolaridade cadastrada pelo admin · no legado é a tabela `graduation`
 * (`customer_id`, `name`, soft delete). `archivedAt` é novo: o legado só
 * apaga, não arquiva.
 */
export interface Education {
  id: string;
  name: string;
  /** ISO 8601 · `null` enquanto ativa. */
  archivedAt: string | null;
}
