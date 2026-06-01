import { useMemo, useRef, useState } from 'react';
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
import { Download, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { computeCycleReportRows, type CycleReportRow } from '../logic/reports';
import { ProgressCell } from './ReportTableModel';
import ConfirmDeleteRowModal from './modals/ConfirmDeleteRowModal';
import styles from '../styles/reportTableModel.module.css';

/**
 * Relatório Completo do Ciclo · uma linha por ciclo (dados reais via useMetas):
 *  - Ciclo · nome.  - Status · Ativo/Encerrado.
 *  - OKRs/KRs · quantidades ativas no ciclo.
 *  - Equipes · times com OKR de Time que têm KRs no ciclo.
 *  - Progresso · resultado consolidado do ciclo.
 * Ordenado do ciclo atual (ativo) para o mais antigo (em computeCycleReportRows).
 */

/** Máximo de chips de time visíveis na cell antes de agrupar no "+N". */
const TEAMS_VISIBLE = 2;

/**
 * Cell de Equipes · mostra os 2 primeiros times e agrupa o resto num chip "+N"
 * (N = quantos ficaram ocultos). Hover no "+N" abre um tooltip com os chips dos
 * times ocultos. Tooltip via position: fixed (escapa o overflow:clip da Table).
 */
function TeamsCell({ teams }: { teams: string[] }) {
  const visible = teams.slice(0, TEAMS_VISIBLE);
  const hidden = teams.slice(TEAMS_VISIBLE);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [tipPos, setTipPos] = useState<{ top: number; left: number } | null>(null);

  if (teams.length === 0) return <span className={styles.krCount}>—</span>;

  const openTip = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) setTipPos({ top: rect.top, left: rect.left + rect.width / 2 });
  };

  return (
    <div className={styles.teamTags}>
      {visible.map(team => (
        <Tag key={team} color="brand" size="sm">
          {team}
        </Tag>
      ))}
      {hidden.length > 0 && (
        <span
          ref={triggerRef}
          className={styles.teamsOverflowTrigger}
          onMouseEnter={openTip}
          onMouseLeave={() => setTipPos(null)}
        >
          <Tag color="gray" size="sm">{`+${hidden.length}`}</Tag>
          {tipPos && (
            <span
              className={styles.teamsOverflowTip}
              style={{ top: tipPos.top, left: tipPos.left }}
              role="tooltip"
            >
              {hidden.map(team => (
                <Tag key={team} color="brand" size="sm">
                  {team}
                </Tag>
              ))}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

const CYCLE_BASE_COLUMNS: TableColumn<CycleReportRow>[] = [
  {
    key: 'name',
    header: 'Ciclo',
    width: '240px',
    render: row => <span className={styles.cellPrimary}>{row.name}</span>,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: row =>
      row.status === 'active' ? (
        <Tag color="success" icon="dot">
          Ativo
        </Tag>
      ) : (
        <Tag color="gray" icon="dot">
          Encerrado
        </Tag>
      ),
  },
  {
    key: 'okrs',
    header: 'OKRs',
    render: row => <span className={styles.krCount}>{row.okrCount}</span>,
  },
  {
    key: 'krs',
    header: 'KRs',
    render: row => <span className={styles.krCount}>{row.krCount}</span>,
  },
  {
    key: 'teams',
    header: 'Equipes',
    render: row => <TeamsCell teams={row.teams} />,
  },
  {
    key: 'progress',
    header: 'Progresso',
    width: '200px',
    render: row => <ProgressCell value={row.progress} />,
  },
];

interface ReportCycleTableModelProps {
  /** Itens por página · default 5. */
  pageSize?: number;
  /** Filtro de busca (nome do ciclo). Vazio = sem filtro. */
  search?: string;
  /** Abre o modal de visibilidade das colunas · botão à direita do CTA do card. */
  onOpenColumns?: () => void;
}

export default function ReportCycleTableModel({
  pageSize = 5,
  search = '',
  onOpenColumns,
}: ReportCycleTableModelProps) {
  const { cycles, okrs, krs } = useMetas();
  const [deleteTarget, setDeleteTarget] = useState<CycleReportRow | null>(null);
  /* Sem deleteCycle no contexto · a lixeira esconde a linha do relatório (não apaga o ciclo). */
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  // Sem sort por coluna por padrão · mantém a ordem do array (atual → mais antigo).
  const [sortKey, setSortKey] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<SortDirection | undefined>(undefined);

  const columns = useMemo<TableColumn<CycleReportRow>[]>(
    () => [
      ...CYCLE_BASE_COLUMNS,
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: row => (
          <div className={styles.rowActions}>
            <button
              type="button"
              className={styles.rowActionBtn}
              aria-label="Excluir"
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 size={16} strokeWidth={2} />
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const rows = useMemo(
    () => computeCycleReportRows(cycles, okrs, krs).filter(r => !hiddenIds.has(r.id)),
    [cycles, okrs, krs, hiddenIds],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(c => c.name.toLowerCase().includes(term));
  }, [rows, search]);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return filtered;
    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey as keyof CycleReportRow];
      const bv = b[sortKey as keyof CycleReportRow];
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
    <>
      <Table<CycleReportRow>
        columns={columns}
        data={pagedData}
        rowKey="id"
        size="xs"
        selectable
        selectedRowIds={selected}
        onSelectionChange={setSelected}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        header={
          <TableCardHeader
            title="Ciclos"
            badge={`${totalRecords} ciclos`}
            subtitle="Resultado consolidado por ciclo."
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

      <ConfirmDeleteRowModal
        open={deleteTarget !== null}
        title="Excluir ciclo?"
        itemLabel={deleteTarget?.name}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setHiddenIds(prev => {
              const next = new Set(prev);
              next.add(deleteTarget.id);
              return next;
            });
          }
        }}
      />
    </>
  );
}
