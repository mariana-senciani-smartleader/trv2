import type { TurnoverPeriod } from '../types';

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

/** Quantos anos para trás o "Ano de início" oferece (legado: ano do filtro - 5). */
export const START_YEAR_SPAN = 5;

/** Filtro padrão · o ano corrente inteiro (legado: `getSmartFilter`). */
export function defaultPeriod(today: Date): TurnoverPeriod {
  return { year: today.getFullYear(), startMonth: 1, endMonth: 12 };
}

/** Nome do mês, de 1 a 12. */
export function monthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? '';
}

/** Rótulo do chip de período · "Janeiro a Dezembro de 2026". */
export function formatPeriodLabel(period: TurnoverPeriod): string {
  const { year, startMonth, endMonth } = period;
  if (startMonth === endMonth) return `${monthName(startMonth)} de ${year}`;
  return `${monthName(startMonth)} a ${monthName(endMonth)} de ${year}`;
}

/** Meses do filtro, em ordem · base do "Ver por: Mês". */
export function periodMonths(period: TurnoverPeriod): number[] {
  const months: number[] = [];
  for (let m = period.startMonth; m <= period.endMonth; m++) months.push(m);
  return months;
}

/**
 * O período já começou? Mês posterior ao mês atual (ou ano futuro) ainda não
 * aconteceu: o gráfico não mostra barra nem número ali, porque o zero não é
 * um resultado (HU do card 86afa8v7n, passo 4).
 */
export function hasPeriodStarted(year: number, month: number, today: Date): boolean {
  const currentYear = today.getFullYear();
  if (year !== currentYear) return year < currentYear;
  return month <= today.getMonth() + 1;
}

/** Ano já começou? (visão por ano) · só ano futuro fica sem dado. */
export function hasYearStarted(year: number, today: Date): boolean {
  return year <= today.getFullYear();
}

/** Opções do "Ano de início" · os 5 anos anteriores ao ano do filtro. */
export function startYearOptions(filterYear: number): number[] {
  const years: number[] = [];
  for (let y = filterYear - START_YEAR_SPAN; y < filterYear; y++) years.push(y);
  return years;
}

/** Anos da visão por ano · do ano de início até o ano do filtro. */
export function yearsInRange(startYear: number, filterYear: number): number[] {
  const years: number[] = [];
  for (let y = startYear; y <= filterYear; y++) years.push(y);
  return years;
}

/**
 * Quantos filtros fogem do padrão · o número no botão "Filtro Smart".
 * Mesma conta do legado para o período: ano diferente do corrente, mês
 * inicial diferente de janeiro e mês final diferente de dezembro contam 1 cada.
 */
export function countActiveFilters(period: TurnoverPeriod, today: Date): number {
  let total = 0;
  if (period.year !== today.getFullYear()) total += 1;
  if (period.startMonth !== 1) total += 1;
  if (period.endMonth !== 12) total += 1;
  return total;
}

/** Troca o mês inicial sem deixar o período ao contrário · o final acompanha. */
export function withStartMonth(period: TurnoverPeriod, startMonth: number): TurnoverPeriod {
  return { ...period, startMonth, endMonth: Math.max(period.endMonth, startMonth) };
}

/** Troca o mês final sem deixar o período ao contrário · o inicial acompanha. */
export function withEndMonth(period: TurnoverPeriod, endMonth: number): TurnoverPeriod {
  return { ...period, endMonth, startMonth: Math.min(period.startMonth, endMonth) };
}

/** Anos do Filtro Smart · o corrente e os 5 anteriores, do mais novo ao mais antigo. */
export function filterYearOptions(today: Date): number[] {
  const current = today.getFullYear();
  const years: number[] = [];
  for (let y = current; y >= current - START_YEAR_SPAN; y--) years.push(y);
  return years;
}

/** Ano de início válido para o ano do filtro · fora da lista, volta ao padrão (5 anos antes). */
export function resolveStartYear(chosen: number | null, filterYear: number): number {
  const options = startYearOptions(filterYear);
  return chosen !== null && options.includes(chosen) ? chosen : filterYear - START_YEAR_SPAN;
}
