/* Meses do ciclo · nomes e formatação.
 *
 * PORTÁVEL · zero React. Este arquivo roda em Vue, em Node ou em teste sem
 * mudar uma linha. Estava duplicado em quatro componentes antes desta extração. */

export const MONTH_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
] as const;

export const MONTH_LONG = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
] as const;

/** Referência de mês no formato persistido · `YYYY-MM`. */
export type MonthRef = string;

export function monthRef(year: number, monthIndex: number): MonthRef {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

/** `2026-05` → `Maio de 2026`. */
export function formatMonthRef(ref: MonthRef): string {
  const [year, month] = ref.split('-');
  return `${MONTH_LONG[Number(month) - 1]} de ${year}`;
}

/**
 * Meses selecionáveis como referência de encerramento.
 *
 * A regra é do card 86ak6ehbg: a referência é limitada ao intervalo do ciclo
 * vigente. Hoje o ciclo é o ano inteiro; quando ele virar um intervalo de
 * verdade, é este o único lugar que muda.
 */
export function cycleMonths(year: number): Array<{ value: MonthRef; label: string }> {
  return MONTH_LONG.map((label, index) => ({
    value: monthRef(year, index),
    label: `${label} de ${year}`,
  }));
}
