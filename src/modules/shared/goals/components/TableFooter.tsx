import { Pagination, Select } from '@smartleader/ui';

import { PAGE_SIZE_OPTIONS, rowsLabel } from '../lib/table';
import styles from '../styles/table-footer.module.css';

/**
 * Rodapé das listas do módulo · seletor de linhas por página, contagem e
 * paginação.
 *
 * Os três ficam na mesma linha porque respondem à mesma pergunta ("onde estou
 * nesta lista"). O seletor vem primeiro, como no legado: é ele que define o que
 * a contagem ao lado significa.
 */
interface TableFooterProps {
  /** Prefixo do `id` do seletor · precisa ser único na página. */
  id: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  /** Índice da primeira linha visível, base zero. */
  firstRowIndex: number;
  visibleCount: number;
  total: number;
}

export function TableFooter({
  id,
  page,
  pageCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  firstRowIndex,
  visibleCount,
  total,
}: TableFooterProps) {
  return (
    <div className={styles.footer}>
      <Pagination
        page={page}
        totalPages={pageCount}
        onPageChange={onPageChange}
        variant="aligned-right"
        resultsLabel={
          <span className={styles.results}>
            <span className={styles.sizeField}>
              <Select
                id={`${id}-page-size`}
                ariaLabel="Linhas por página"
                /* Quatro números não precisam de busca · o campo de texto só
                   atrasaria o clique. */
                searchable={false}
                value={String(pageSize)}
                options={PAGE_SIZE_OPTIONS.map((size) => ({
                  value: String(size),
                  label: String(size),
                }))}
                onChange={(value) => onPageSizeChange(Number(value))}
              />
            </span>
            <span className={styles.sizeLabel}>Por página</span>
            <span className={styles.separator} aria-hidden>
              ·
            </span>
            <span>{rowsLabel(firstRowIndex, visibleCount, total)}</span>
          </span>
        }
      />
    </div>
  );
}
