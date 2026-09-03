/** Contrato do Smart Filter da lista de Metas · tipos + helpers compartilhados
 *  entre o Sheet e a view. Fica fora do `.tsx` do componente pra não quebrar o
 *  Fast Refresh (arquivo de componente só exporta componentes). */

/** Um lote de importação · data/hora + quantas metas entraram nele. */
export interface ImportBatch {
  stamp: string;
  count: number;
}

/** Estado dos filtros da lista de metas.
 *  Categoria única "Metas em massa": lotes (data/hora) selecionados · vazio =
 *  sem filtro (mostra todas as metas). */
export interface GoalFilters {
  massImportStamps: string[];
}

export const EMPTY_FILTERS: GoalFilters = {
  massImportStamps: [],
};

/** Quantas categorias estão com seleção · alimenta o contador do botão. */
export function activeFilterCount(f: GoalFilters): number {
  return f.massImportStamps.length > 0 ? 1 : 0;
}
