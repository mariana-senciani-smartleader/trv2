/**
 * Taxa de turnover do período, em %, com duas casas.
 *
 * Fórmula do legado (popover "A fórmula da taxa de Turnover"):
 * `(((entradas + saídas) / 2) / ativos) * 100`. Sem ativos não há base: 0.
 */
export function turnoverRate(active: number, entries: number, exits: number): number {
  if (active <= 0) return 0;
  const rate = ((entries + exits) / 2 / active) * 100;
  return Math.round(rate * 100) / 100;
}

/** Texto da fórmula, como aparece na ajuda do rodapé. */
export const TURNOVER_RATE_FORMULA = '((Entradas + Saídas) / 2) / Ativos × 100';

/** "14,33%" · vírgula decimal, sempre duas casas. */
export function formatPercent(value: number): string {
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
}

/** Contagem com ponto de milhar · "1.240". */
export function formatCount(value: number): string {
  return value.toLocaleString('pt-BR');
}
