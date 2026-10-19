import { useMemo, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  Icon,
  Input,
  Pagination,
  Select,
  Table,
  TableCardHeader,
  Tag,
  Tooltip,
  type IconName,
  type TableColumn,
} from '@smartleader/ui';
import { downloadXlsx } from '../../../../lib/xlsx';
import { getPendingSignatureReport, type PendingSignatureReportData } from '../data/feedbacks';
import {
  DEFAULT_PENDING_SIGNATURE_SORT,
  EMPTY_PENDING_SIGNATURE_FILTERS,
  EMPTY_SEGMENTS,
  FEEDBACK_KIND_LABELS,
  NO_MANAGER_LABEL,
  PENDING_SIGNATURE_EXPORT_SHEET_NAME,
  REMOVED_AUTHOR_LABEL,
  SEGMENT_FIELDS,
  SEGMENT_FIELD_LABELS,
  SIGNATURE_STATUSES,
  SIGNATURE_STATUS_LABELS,
  buildPendingSignatureExportRows,
  countSelectedSegments,
  filterPendingSignatureRows,
  formatDaysAgo,
  formatIsoDate,
  hasActivePendingSignatureFilters,
  isPendingSignatureReportAvailable,
  isPendingSignatureSortKey,
  isSignatureStatus,
  pendingSignatureExportFileName,
  segmentOptions,
  sortPendingSignatureRows,
  summarizePendingSignatures,
  type PendingSignatureFilters,
  type PendingSignatureSort,
  type SegmentSelection,
} from '../rules';
import type { FeedbackKind, PendingSignatureRow, PersonRef, SignatureStatus } from '../types';
import { SegmentFilterPopover } from './SegmentFilterPopover';
import styles from './PendingSignaturesReport.module.css';

const PAGE_SIZE = 10;
const ALL = 'all';

/* Cor e ícone são leitura rápida, o rótulo é quem informa · nenhum dos dois sozinho. */
const KIND_BADGE: Record<FeedbackKind, { color: 'success' | 'warning' | 'brand'; icon: IconName }> = {
  favorable: { color: 'success', icon: 'thumbs-up' },
  improvement: { color: 'warning', icon: 'rocket-01' },
  special: { color: 'brand', icon: 'gift-01' },
};

const STATUS_COLOR: Record<SignatureStatus, 'warning' | 'error'> = {
  awaiting: 'warning',
  'no-signature': 'error',
};

const STATUS_HELP =
  'Sem assinatura cadastrada: o colaborador precisa cadastrar a assinatura no perfil antes de conseguir assinar.';

function initials(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  return parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0]?.[0] ?? '?');
}

/* O `helper` da coluna no DS é só o `title` nativo (não abre tooltip de verdade) ·
   aqui o ícone de ajuda usa o `Tooltip` do DS. Ver `.sml-ui-pending/2026-10-15-table-helper-tooltip.md`. */
function HeaderWithHelp({ label, help }: { label: string; help: string }) {
  return (
    <span className={styles.headerHelp}>
      {label}
      <Tooltip text={help} side="top" arrow>
        <span className={styles.helpIcon} tabIndex={0} role="img" aria-label={help}>
          <Icon name="help-circle" size={14} />
        </span>
      </Tooltip>
    </span>
  );
}

/* Nome em cima e "cargo | área" embaixo. Cada pedaço é inteiro (nowrap): com a
   coluna estreita, a quebra cai só depois do "|", nunca no meio do nome ou do cargo. */
function PersonLines({ name, role, area }: { name: string; role: string; area: string }) {
  return (
    <span className={styles.stack}>
      <span className={`${styles.primary} ${styles.nowrap}`}>{name}</span>
      <span className={styles.secondary}>
        <span className={styles.nowrap}>{role} |</span> <span className={styles.nowrap}>{area}</span>
      </span>
    </span>
  );
}

/* Remetente e gestor direto · sem avatar: o avatar fica só em quem precisa
   assinar, que é por quem a linha é lida. */
function PersonText({ person, fallback }: { person: PersonRef | null; fallback: string }) {
  if (!person) return <span className={styles.secondary}>{fallback}</span>;
  return <PersonLines name={person.name} role={person.role} area={person.area} />;
}

const COLUMNS: TableColumn<PendingSignatureRow>[] = [
  {
    key: 'recipient',
    header: 'Colaborador',
    sortable: true,
    /* As três colunas de pessoa quebram linha (só depois do "|"): com cargo e área
       por extenso numa linha só, a tabela passava 296px da largura do card a 1440px. */
    wrap: true,
    render: (row) => (
      <span className={styles.person}>
        <Avatar size="sm" initials={initials(row.recipientName)} />
        <PersonLines name={row.recipientName} role={row.recipientRole} area={row.area} />
      </span>
    ),
  },
  {
    key: 'feedback',
    header: 'Feedback relacionado',
    /* Seis colunas não cabem no card com o respiro padrão (24px) · as que vêm depois
       do Colaborador usam o denso do DS (16px). O Colaborador mantém 24px pra
       alinhar com o título e os filtros do card. */
    dense: true,
    render: (row) => {
      const badge = KIND_BADGE[row.kind];
      return (
        <Badge
          color={badge.color}
          type="badge-color"
          size="sm"
          icon="icon-leading"
          iconLeading={<Icon name={badge.icon} size={12} />}
        >
          {FEEDBACK_KIND_LABELS[row.kind]}
        </Badge>
      );
    },
  },
  {
    key: 'author',
    header: 'Remetente',
    wrap: true,
    dense: true,
    render: (row) => <PersonText person={row.author} fallback={REMOVED_AUTHOR_LABEL} />,
  },
  {
    key: 'manager',
    header: 'Gestor direto',
    wrap: true,
    dense: true,
    render: (row) => <PersonText person={row.manager} fallback={NO_MANAGER_LABEL} />,
  },
  {
    key: 'sentAt',
    header: 'Data de envio',
    sortable: true,
    dense: true,
    render: (row) => (
      <span className={styles.stack}>
        <span className={styles.date}>{formatIsoDate(row.sentAt)}</span>
        <span className={styles.secondary}>{formatDaysAgo(row.daysPending)}</span>
      </span>
    ),
  },
  {
    key: 'status',
    header: <HeaderWithHelp label="Status da assinatura" help={STATUS_HELP} />,
    dense: true,
    render: (row) => (
      <Badge color={STATUS_COLOR[row.status]} type="badge-color" size="sm" icon="dot">
        {SIGNATURE_STATUS_LABELS[row.status]}
      </Badge>
    ),
  },
];

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function ReportTable({ report }: { report: PendingSignatureReportData }) {
  const [filters, setFilters] = useState<PendingSignatureFilters>(EMPTY_PENDING_SIGNATURE_FILTERS);
  const [sort, setSort] = useState<PendingSignatureSort>(DEFAULT_PENDING_SIGNATURE_SORT);
  const [page, setPage] = useState(1);
  const [smartFilterOpen, setSmartFilterOpen] = useState(false);
  const smartFilterAnchor = useRef<HTMLDivElement>(null);

  const options = useMemo(() => segmentOptions(report.rows), [report.rows]);
  const visible = useMemo(
    () => sortPendingSignatureRows(filterPendingSignatureRows(report.rows, filters), sort),
    [report.rows, filters, sort],
  );
  const summary = summarizePendingSignatures(visible);
  const selectedSegments = countSelectedSegments(filters.segments);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const changeFilters = (next: Partial<PendingSignatureFilters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };
  const changeSegments = (segments: SegmentSelection) => changeFilters({ segments });
  const clearFilters = () => {
    setFilters(EMPTY_PENDING_SIGNATURE_FILTERS);
    setPage(1);
  };

  /* Exporta o recorte filtrado inteiro, não só a página · mesma ordem da tabela. */
  const exportXlsx = () => {
    downloadXlsx(pendingSignatureExportFileName(report.today), [
      { name: PENDING_SIGNATURE_EXPORT_SHEET_NAME, rows: buildPendingSignatureExportRows(visible) },
    ]);
  };

  const subtitle =
    visible.length === 0
      ? 'Feedbacks já entregues que o colaborador ainda não assinou'
      : `${plural(summary.employees, 'colaborador', 'colaboradores')} com assinatura pendente` +
        (summary.withoutSignature > 0 ? ` · ${summary.withoutSignature} sem assinatura cadastrada` : '');

  return (
    <Table<PendingSignatureRow>
      header={
        <>
          <TableCardHeader
            title="Feedbacks pendentes de assinatura"
            badge={plural(summary.feedbacks, 'feedback', 'feedbacks')}
            subtitle={subtitle}
            actions={
              <Button
                variant="secondary"
                iconLeading={<Icon name="download-01" size={20} />}
                onClick={exportXlsx}
                disabled={visible.length === 0}
              >
                Baixar relatório
              </Button>
            }
          />
          {/* Filtros numa faixa própria · ao lado do título, eles espremiam o título em duas linhas. */}
          <div className={styles.toolbar}>
            <div className={styles.controls}>
              <div className={styles.search}>
                <Input
                  id="fb-pending-signatures-search"
                  aria-label="Buscar colaborador"
                  placeholder="Buscar colaborador"
                  value={filters.query}
                  onChange={(event) => changeFilters({ query: event.target.value })}
                  iconLeading={<Icon name="search-md" size={20} />}
                />
              </div>
              <div ref={smartFilterAnchor}>
                <Button
                  variant="secondary"
                  iconLeading={<Icon name="filter-lines" size={20} />}
                  aria-expanded={smartFilterOpen}
                  aria-haspopup="dialog"
                  onClick={() => setSmartFilterOpen((open) => !open)}
                >
                  {selectedSegments > 0 ? `Filtro Smart · ${selectedSegments}` : 'Filtro Smart'}
                </Button>
              </div>
              <div className={styles.statusSelect}>
                <Select
                  id="fb-pending-signatures-status"
                  ariaLabel="Status da assinatura"
                  options={[
                    { value: ALL, label: 'Todos os status' },
                    ...SIGNATURE_STATUSES.map((status) => ({ value: status, label: SIGNATURE_STATUS_LABELS[status] })),
                  ]}
                  value={filters.status ?? ALL}
                  onChange={(value) => changeFilters({ status: isSignatureStatus(value) ? value : null })}
                />
              </div>
            </div>
            {selectedSegments > 0 && (
              <div className={styles.chips}>
                {SEGMENT_FIELDS.filter((field) => filters.segments[field].length > 0).map((field) => (
                  <Tag
                    key={field}
                    color="brand"
                    action="xClose"
                    onClose={() => changeSegments({ ...filters.segments, [field]: [] })}
                  >
                    {SEGMENT_FIELD_LABELS[field]}: {filters.segments[field].join(', ')}
                  </Tag>
                ))}
                <Button variant="link-gray" size="sm" onClick={() => changeSegments(EMPTY_SEGMENTS)}>
                  Limpar Filtro Smart
                </Button>
              </div>
            )}
          </div>
          <SegmentFilterPopover
            open={smartFilterOpen}
            anchorRef={smartFilterAnchor}
            options={options}
            value={filters.segments}
            onApply={changeSegments}
            onClose={() => setSmartFilterOpen(false)}
          />
        </>
      }
      columns={COLUMNS}
      data={pageRows}
      rowKey="id"
      size="sm"
      sortKey={sort.key}
      sortDirection={sort.direction}
      onSortChange={({ key, direction }) => {
        /* Terceiro clique limpa a ordenação no DS · aqui volta pra ordem padrão. */
        setSort(
          isPendingSignatureSortKey(key) && direction !== null ? { key, direction } : DEFAULT_PENDING_SIGNATURE_SORT,
        );
        setPage(1);
      }}
      pagination={
        visible.length > 0 ? (
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            variant="aligned-right"
            resultsLabel={`${firstIndex + 1}-${firstIndex + pageRows.length} de ${visible.length}`}
          />
        ) : undefined
      }
      empty={
        hasActivePendingSignatureFilters(filters) ? (
          <EmptyState
            icon={<Icon name="file-search-02" size={24} />}
            title="Nenhuma pendência encontrada"
            subtitle="Ajuste a busca ou limpe os filtros para ver todas as assinaturas pendentes."
            action={{ label: 'Limpar filtros', onClick: clearFilters }}
          />
        ) : (
          <EmptyState
            icon={<Icon name="check-circle" size={24} />}
            title="Nenhum feedback pendente de assinatura"
            subtitle="Todos os feedbacks entregues já foram assinados pelos colaboradores."
          />
        )
      }
    />
  );
}

/**
 * "Feedbacks pendentes de assinatura" · abre dentro da aba Relatórios (o "Voltar"
 * é do `ReportsPanel`). O card é o `Table` do DS: título e export no
 * `TableCardHeader`, filtros numa faixa logo abaixo, `Pagination` do DS no rodapé.
 */
export function PendingSignaturesReport() {
  const report = useMemo(() => getPendingSignatureReport(), []);

  /* A lista já esconde o relatório com a assinatura desligada · isto cobre a URL direta. */
  if (!isPendingSignatureReportAvailable(report.setup)) {
    return (
      <EmptyState
        icon={<Icon name="lock-01" size={24} />}
        title="Assinatura de feedbacks desligada"
        subtitle="Ative em Configurações · Permissões · Permitir assinatura nos Feedbacks para acompanhar as pendências."
      />
    );
  }
  return <ReportTable report={report} />;
}
