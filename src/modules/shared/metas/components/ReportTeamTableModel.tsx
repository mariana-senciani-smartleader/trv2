import { useMemo, useState } from 'react';
import {
  Button,
  Pagination,
  Table,
  TableCardHeader,
  Tag,
  type SortChange,
  type SortDirection,
  type TableColumn,
} from '@smartleader/ui';
import { Download, SlidersHorizontal } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { computeTeamReportRows, type TeamReportRow } from '../logic/reports';
import { ProgressCell } from './ReportTableModel';
import styles from '../styles/reportTableModel.module.css';

/**
 * Relatório por Time · setores/áreas do ciclo ativo (dados reais via useMetas):
 *  - Time · rótulo do setor/área (getTeamLabel).
 *  - Status · tem OKR de Time no ciclo (help no header).
 *  - OKRs · qtd de OKRs de Time do setor.
 *  - KRs · qtd de KRs do time. Time sem OKR próprio · KRs tagueados com o setor.
 *  - Progresso · média dos OKRs de time (ou, sem OKR de time, média dos KRs do setor).
 * O resultado é sempre do OKR de Time, independente de quem participa.
 */

const TEAM_BASE_COLUMNS: TableColumn<TeamReportRow>[] = [
  {
    key: 'name',
    header: 'Time',
    width: '320px',
    render: row => <span className={styles.cellPrimary}>{row.name}</span>,
  },
  {
    key: 'hasTeamOkr',
    header: 'Status',
    sortable: true,
    render: row =>
      row.hasTeamOkr ? (
        <Tag color="success" icon="dot">
          Com OKR de Time
        </Tag>
      ) : (
        <Tag color="gray" icon="dot">
          Sem OKR de Time
        </Tag>
      ),
  },
  {
    key: 'okrCount',
    header: 'OKRs',
    render: row => <span className={styles.krCount}>{row.okrCount}</span>,
  },
  {
    key: 'krCount',
    header: 'KRs',
    render: row => <span className={styles.krCount}>{row.krCount}</span>,
  },
  {
    key: 'progress',
    header: 'Progresso',
    width: '220px',
    render: row => <ProgressCell value={row.progress} />,
  },
];

interface ReportTeamTableModelProps {
  pageSize?: number;
  search?: string;
  onOpenColumns?: () => void;
}

export default function ReportTeamTableModel({
  pageSize = 5,
  search = '',
  onOpenColumns,
}: ReportTeamTableModelProps) {
  const { activeCycle, okrs, krs, deletedOkrIds } = useMetas();
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<SortDirection | undefined>(undefined);

  // Conta OKRs/KRs ativos E encerrados (resultado contabilizado · card OKR V2) ·
  // só exclui soft-deleted.
  const cycleOkrs = useMemo(
    () =>
      activeCycle
        ? okrs.filter(o => o.cycleId === activeCycle.id && !deletedOkrIds.has(o.id))
        : [],
    [activeCycle, okrs, deletedOkrIds],
  );
  const cycleKrs = useMemo(
    () => krs.filter(kr => cycleOkrs.some(o => o.id === kr.okrId)),
    [krs, cycleOkrs],
  );
  const rows = useMemo(
    () => computeTeamReportRows(cycleOkrs, cycleKrs),
    [cycleOkrs, cycleKrs],
  );

  const columns = TEAM_BASE_COLUMNS;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(t => t.name.toLowerCase().includes(term));
  }, [rows, search]);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return filtered;
    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey as keyof TeamReportRow];
      const bv = b[sortKey as keyof TeamReportRow];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv), 'pt-BR') * dir;
    });
  }, [filtered, sortKey, sortDirection]);

  const totalRecords = sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const pageSafe = Math.min(page, totalPages);
  const start = (pageSafe - 1) * pageSize;
  const pagedData = sortedData.slice(start, start + pageSize);
  const rangeStart = totalRecords === 0 ? 0 : start + 1;
  const rangeEnd = Math.min(start + pageSize, totalRecords);

  const handleSortChange = (sort: SortChange) => {
    setSortKey(sort.direction ? sort.key : undefined);
    setSortDirection(sort.direction ?? undefined);
    setPage(1);
  };

  return (
    <Table<TeamReportRow>
      columns={columns}
      data={pagedData}
      rowKey="name"
      size="xs"
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSortChange={handleSortChange}
      header={
        <TableCardHeader
          title="Times"
          badge={`${totalRecords} times`}
          subtitle="Resultado dos times no ciclo."
          actions={
            <>
              <Button size="sm" iconLeading={<Download size={16} strokeWidth={2} />}>
                Baixar Relatório
              </Button>
              {onOpenColumns && (
                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Visibilidade das colunas"
                  onClick={onOpenColumns}
                >
                  <SlidersHorizontal size={18} strokeWidth={2} />
                </button>
              )}
            </>
          }
        />
      }
      pagination={
        <Pagination
          page={pageSafe}
          totalPages={totalPages}
          onPageChange={setPage}
          variant="aligned-right"
          resultsLabel={`Resultados: ${rangeStart}-${rangeEnd} de ${totalRecords}`}
        />
      }
    />
  );
}
