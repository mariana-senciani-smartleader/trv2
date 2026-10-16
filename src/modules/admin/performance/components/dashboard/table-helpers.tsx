import { useState } from 'react';
import { Pagination } from '@smartleader/ui';

const PAGE_SIZE = 10;

/** Página derivada da lista · nunca passa da última quando o filtro encolhe a lista. */
export function usePagedRows<T>(rows: readonly T[]) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const from = rows.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, rows.length);

  return {
    pageRows: rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    resetPage: () => setPage(1),
    /** Slot `pagination` da `Table` · paginação do DS, "1-10 de N". */
    pagination:
      rows.length > 0 ? (
        <Pagination
          variant="aligned-right"
          page={current}
          totalPages={totalPages}
          onPageChange={setPage}
          resultsLabel={`${from}-${to} de ${rows.length}`}
        />
      ) : undefined,
  };
}

/** Iniciais do avatar · primeiro e último nome. */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}

/** Busca ignora caixa e acento. */
export function matchesQuery(text: string, query: string): boolean {
  const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  return normalize(text).includes(normalize(query));
}
