/* Convenções de tabela do módulo · paginação e rodapé.
 *
 * Fica em `lib/` e não em `rules/`: `rules` guarda DECISÃO de negócio, e quantas
 * linhas cabem numa página é convenção de apresentação. O valor mora aqui, e não
 * solto em cada view, porque as listas do Plano de metas têm que paginar igual ·
 * duas tabelas com páginas de tamanhos diferentes leem como bug.
 */

/** Linhas por página que a lista abre · primeiro degrau do seletor. */
export const PAGE_SIZE = 12;

/**
 * Degraus do seletor de linhas por página.
 *
 * O legado abre em 10; aqui o primeiro degrau é 12, que é o tamanho de página
 * do módulo. Os outros três seguem o legado, então quem vem de lá encontra os
 * mesmos números.
 */
export const PAGE_SIZE_OPTIONS = [12, 25, 50, 100];

/**
 * Rodapé da tabela · "Exibindo 1 a 12 de 19 registros".
 *
 * Recebe o índice da primeira linha (base zero) e conta a partir de 1 para o
 * usuário. Com zero registros diz isso em vez de "Exibindo 1 a 0 de 0".
 */
export function rowsLabel(firstRowIndex: number, visibleCount: number, total: number): string {
  if (total === 0) return 'Nenhum registro';
  const from = firstRowIndex + 1;
  const to = firstRowIndex + visibleCount;
  return `Exibindo ${from} a ${to} de ${total} registros`;
}
