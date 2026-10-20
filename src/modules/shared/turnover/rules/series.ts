import type { StatusSeriesKey } from '../types';

/** Nome de cada contagem nos gráficos, na legenda e no tooltip. */
export const STATUS_SERIES_LABELS: Record<StatusSeriesKey, string> = {
  active: 'Ativos',
  entries: 'Entradas',
  exits: 'Saídas',
};
