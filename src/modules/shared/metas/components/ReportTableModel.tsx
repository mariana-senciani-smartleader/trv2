import { useMemo, useState, type CSSProperties } from 'react';
import {
  AvatarLabelGroup,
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
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { computeCollaboratorReportRows, type CollaboratorReportRow } from '../logic/reports';
import { getAvatarUrl } from '../logic/avatars';
import styles from '../styles/reportTableModel.module.css';

/**
 * Relatório por Colaborador · colaboradores do ciclo ativo (dados reais via
 * useMetas + meta consolidada). Mantém o layout do template:
 *  - Nome · avatar + nome (real) · email é placeholder (não existe no modelo de dados).
 *  - Status · placeholder fixo "Ativo" (sem fonte real de status do colaborador).
 *  - Cargo · placeholder "—" (sem fonte real de cargo).
 *  - Equipes · times/áreas reais em que o colaborador atua.
 *  - Progresso · meta consolidada (%) real.
 */

const MUTED: CSSProperties = { color: 'var(--sl-text-quaternary)' };

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Email placeholder a partir do primeiro nome · só pra preencher o layout. */
function placeholderEmail(name: string): string {
  const first = name.trim().split(/\s+/)[0]?.toLowerCase() ?? 'usuario';
  return `${first}@smartleader.com.br`;
}

export function ProgressCell({ value }: { value: number }) {
  // Largura trava em 100%; o label mostra o valor real (superávit visível).
  const fill = Math.max(0, Math.min(100, value));
  const display = Math.max(0, Math.round(value));
  return (
    <div className={styles.progressCell}>
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${fill}%` }} />
      </div>
      <span className={styles.progressValue}>{display}%</span>
    </div>
  );
}

const BASE_COLUMNS: TableColumn<CollaboratorReportRow>[] = [
  {
    key: 'name',
    header: 'Nome',
    width: '320px',
    render: row => (
      <AvatarLabelGroup
        size="sm"
        src={getAvatarUrl(row.name)}
        initials={initialsOf(row.name)}
        title={row.name}
        supportingText={placeholderEmail(row.name)}
      />
    ),
  },
  {
    key: 'status',
    header: 'Status',
    // Placeholder · sem fonte real de status do colaborador.
    render: () => (
      <Tag color="success" icon="dot">
        Ativo
      </Tag>
    ),
  },
  {
    key: 'role',
    header: 'Cargo',
    // Placeholder · sem fonte real de cargo.
    render: () => <span style={MUTED}>—</span>,
  },
  {
    key: 'teams',
    header: 'Equipes',
    render: row => {
      if (row.teams.length === 0) return <span style={MUTED}>—</span>;
      const visible = row.teams.slice(0, 2);
      const overflow = row.teams.length - visible.length;
      return (
        <div className={styles.teamTags}>
          {visible.map(team => (
            <Tag key={team} color="brand" size="sm">
              {team}
            </Tag>
          ))}
          {overflow > 0 && <Tag color="gray" size="sm">{`+${overflow}`}</Tag>}
        </div>
      );
    },
  },
  {
    key: 'progress',
    header: 'Progresso',
    width: '220px',
    render: row => <ProgressCell value={row.progress} />,
  },
];

interface ReportTableModelProps {
  /** Itens por página · default 5. */
  pageSize?: number;
  /** Filtro de busca (nome). Vazio = sem filtro. */
  search?: string;
  /** Abre o modal de visibilidade das colunas · botão à direita do CTA do card. */
  onOpenColumns?: () => void;
}

export default function ReportTableModel({
  pageSize = 5,
  search = '',
  onOpenColumns,
}: ReportTableModelProps) {
  const { activeCycle, okrs, krs, deletedOkrIds } = useMetas();
  const viewProfile = useMetasViewProfile();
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
    () => computeCollaboratorReportRows(viewProfile, cycleOkrs, cycleKrs),
    [viewProfile, cycleOkrs, cycleKrs],
  );

  const columns = BASE_COLUMNS;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(r => r.name.toLowerCase().includes(term));
  }, [rows, search]);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDirection) return filtered;
    const dir = sortDirection === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey as keyof CollaboratorReportRow];
      const bv = b[sortKey as keyof CollaboratorReportRow];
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
    <Table<CollaboratorReportRow>
      columns={columns}
      data={pagedData}
      rowKey="name"
      size="xs"
      sortKey={sortKey}
      sortDirection={sortDirection}
      onSortChange={handleSortChange}
      header={
        <TableCardHeader
          title="Colaboradores"
          badge={`${totalRecords} pessoas`}
          subtitle="Meta consolidada por colaborador no ciclo."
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
