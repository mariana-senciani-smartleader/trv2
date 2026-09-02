/* Formatação de número e data do módulo.
 *
 * PORTÁVEL · zero React. */

/** Duas casas, separador pt-BR · valores de meta e desvio. */
export function decimal2(value: number | null): string {
  if (value === null) return '-';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Seis casas · é o que os cards de resultado consolidado mostram hoje. */
export function percent6(value: number): string {
  return `${value.toFixed(6)}%`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR');
}

/** `Set 1, 2026 - 13:01:40` · formato do rodapé de autosave. */
export function formatSavedAt(date: Date): string {
  const month = date.toLocaleDateString('pt-BR', { month: 'short' });
  const label = month.charAt(0).toUpperCase() + month.slice(1).replace('.', '');
  return `${label} ${date.getDate()}, ${date.getFullYear()} - ${date.toLocaleTimeString('pt-BR')}`;
}
