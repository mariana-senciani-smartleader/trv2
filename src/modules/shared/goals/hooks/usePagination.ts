import { useState } from 'react';

import { PAGE_SIZE } from '../lib/table';

/**
 * Paginação de uma lista em memória · página, tamanho de página e a fatia.
 *
 * Existe para as três listas do módulo paginarem igual sem repetir as mesmas
 * seis linhas: duas tabelas do mesmo produto com comportamentos diferentes de
 * página leem como bug.
 *
 * Sem `useEffect` de propósito (invariante 10): a página atual é derivada no
 * render pelo `Math.min`, e não sincronizada por efeito. É o que segura o caso
 * de filtrar até sobrar menos páginas do que a atual · a lista ficaria vazia
 * com o rodapé dizendo que há registros.
 */
export function usePagination<T>(items: T[]) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);

  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstRowIndex = (currentPage - 1) * pageSize;
  const visible = items.slice(firstRowIndex, firstRowIndex + pageSize);

  return {
    /** A fatia da página atual · é isto que a lista renderiza. */
    visible,
    /** Volta para a primeira página · buscar ou trocar de filtro chama isto. */
    resetPage: () => setPage(1),
    /** Tudo que o `TableFooter` precisa, já calculado. */
    footer: {
      page: currentPage,
      pageCount,
      onPageChange: setPage,
      pageSize,
      onPageSizeChange: (size: number) => {
        setPageSize(size);
        /* Trocar o tamanho recomeça a listagem · a página 3 de 12 em 12 não
           corresponde à página 3 de 50 em 50, e manter o número faria a lista
           saltar para um trecho arbitrário. */
        setPage(1);
      },
      firstRowIndex,
      visibleCount: visible.length,
      total: items.length,
    },
  };
}
