/* Formatação de número e data do módulo.
 *
 * PORTÁVEL · zero React. */

/** Duas casas, separador pt-BR · valores de meta e desvio. */
export function decimal2(value: number | null): string {
  if (value === null) return '-';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Uma casa · a grade do Acompanhamento tem doze colunas de ~57px, e com duas
 * casas um valor de três dígitos ("320,00%") passa da célula. O card da meta
 * segue com duas, porque lá sobra espaço e a precisão é a mesma do resto. */
export function decimal1(value: number | null): string {
  if (value === null) return '-';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Percentual com duas casas · mesma régua do `decimal2`, que a tabela já usa.
 *
 * Eram seis casas, copiadas do legado: "10.000000%" e "-90.000000%". Seis casas
 * não são precisão, são ruído · o dado não tem essa resolução, e a 1200px três
 * cards estouravam a própria caixa em 11 a 30px. Duas casas é o que o resto do
 * módulo fala. */
export function percent2(value: number): string {
  return `${decimal2(value)}%`;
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
