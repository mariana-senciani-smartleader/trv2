/* Convenções de tabela do módulo · paginação e rodapé.
 *
 * Fica em `lib/` e não em `rules/`: `rules` guarda DECISÃO de negócio, e quantas
 * linhas cabem numa página é convenção de apresentação. O valor mora aqui, e não
 * solto em cada view, porque as listas do Plano de metas têm que paginar igual ·
 * duas tabelas com páginas de tamanhos diferentes leem como bug.
 */

/** Linhas por página nas listas do produto. */
export const PAGE_SIZE = 12;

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
