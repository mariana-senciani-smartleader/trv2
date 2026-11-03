import { useMemo, useState } from 'react';
import {
  Button,
  DatePicker,
  DropdownMenu,
  EmptyState,
  Icon,
  Modal,
  Select,
  Table,
  Tag,
  type DropdownMenuItem,
  type SelectOption,
  type TableColumn,
} from '@smartleader/ui';
import { ImportResultPanel } from './BulkImportModal/ImportResultPanel';
import { downloadErrorReport, hasIssues } from './BulkImportModal/importFiles';
import { scenarioOf } from './BulkImportModal/mockImport';
import { STATUS_META, type ImportRecord, type ImportRecordStatus } from './BulkImportModal/importRecords';
import styles from './ImportReportModal.module.css';

const ALL = 'all';

const STATUS_OPTIONS: SelectOption[] = [
  { value: ALL, label: 'Todos os status' },
  ...(Object.keys(STATUS_META) as ImportRecordStatus[]).map((status) => ({
    value: status,
    label: STATUS_META[status].label,
  })),
];

const isStatus = (value: string): value is ImportRecordStatus => value in STATUS_META;

const formatDateTime = (d: Date) =>
  `${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(d)} · ${new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)}`;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

export interface ImportReportModalProps {
  open: boolean;
  onClose: () => void;
  records: ImportRecord[];
  /** "Ver metas na lista" · fecha o relatório e aplica o Smart Filter no lote. */
  onViewBatch: (batchId: string) => void;
}

/**
 * Exportar → Relatório de importação de metas · histórico das cargas de metas em massa
 * num modal. É a mesma tela da aba Gerenciamento → Relatórios da v1
 * (`feat/inserir_metas_em_massa`), trazida pra cá sem a aba.
 *
 * Espelha o "Relatório de atualizações via excel" do Gerenciamento de Equipe
 * (ng-app, `employee/management/Reports.vue`): filtro por status e período,
 * uma linha por planilha, e ações de ver o resultado e baixar o relatório de
 * erros. Os filtros aplicam na hora · sem os botões "Filtrar"/"Limpar" do
 * legado, que existiam porque lá cada filtro disparava uma consulta ao backend.
 */
export function ImportReportModal({ open, onClose, records, onViewBatch }: ImportReportModalProps) {
  const [status, setStatus] = useState<string>(ALL);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [detail, setDetail] = useState<ImportRecord | null>(null);

  const filtered = useMemo(
    () =>
      records
        .filter((r) => status === ALL || r.status === status)
        .filter((r) => !from || r.sentAt >= startOfDay(from))
        .filter((r) => !to || r.sentAt <= endOfDay(to))
        .sort((a, b) => b.sentAt.getTime() - a.sentAt.getTime()),
    [records, status, from, to],
  );

  const hasFilters = status !== ALL || from !== null || to !== null;
  const clearFilters = () => {
    setStatus(ALL);
    setFrom(null);
    setTo(null);
  };

  /* Ações da linha · só as que valem pra aquela carga, num menu kebab (padrão
     das tabelas do sistema: coluna "Ações" com um kebab por linha). */
  const rowActions = (r: ImportRecord): DropdownMenuItem[] => {
    const summary = r.summary;
    const items: DropdownMenuItem[] = [];
    /* Ponte pro Smart Filter · vale também pra carga interrompida, cujas metas
       já criadas "permanecem na lista". */
    if (r.created > 0) {
      items.push({
        id: 'view-goals',
        label: 'Ver metas na lista',
        icon: <Icon name="list" size={16} />,
        onSelect: () => onViewBatch(r.id),
      });
    }
    if (summary) {
      items.push({
        id: 'view-result',
        label: 'Ver resultado',
        icon: <Icon name="eye" size={16} />,
        onSelect: () => setDetail(r),
      });
      if (hasIssues(summary)) {
        items.push({
          id: 'download-errors',
          label: 'Baixar relatório de erros',
          icon: <Icon name="download-01" size={16} />,
          onSelect: () => downloadErrorReport(summary),
        });
      }
    }
    return items;
  };

  /* `dense` nas colunas curtas · no modal (1200px) a tabela da página não cabia
     e a coluna Ações ficava atrás da rolagem horizontal. */
  const columns: TableColumn<ImportRecord>[] = [
    {
      key: 'file',
      header: 'Arquivo',
      render: (r) => (
        <span className={styles.file}>
          <span className={styles.fileName} title={r.fileName}>
            {r.fileName}
          </span>
          <span className={styles.fileStamp}>Lote {r.stamp}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Tag size="sm" icon="dot" color={STATUS_META[r.status].color}>
          {STATUS_META[r.status].label}
        </Tag>
      ),
    },
    { key: 'sentBy', header: 'Enviado por', dense: true, render: (r) => r.sentBy },
    { key: 'sentAt', header: 'Data de envio', dense: true, render: (r) => formatDateTime(r.sentAt) },
    { key: 'created', header: 'Criadas', align: 'right', dense: true, render: (r) => r.created },
    { key: 'failed', header: 'Com erro', align: 'right', dense: true, render: (r) => r.failed },
    { key: 'duplicated', header: 'Já existiam', align: 'right', dense: true, render: (r) => r.duplicated },
    {
      key: 'actions',
      header: 'Ações',
      align: 'center',
      width: 72,
      dense: true,
      render: (r) => {
        const items = rowActions(r);
        /* Sem ação possível · célula vazia em vez de um kebab que abriria um
           menu sem nada. */
        if (items.length === 0) return null;
        return (
          <DropdownMenu
            placement="bottom-end"
            items={items}
            trigger={
              <Button
                size="sm"
                variant="tertiary"
                iconOnly
                aria-label={`Ações para ${r.fileName}`}
                iconLeading={<Icon name="dots-vertical" size={20} />}
              />
            }
          />
        );
      },
    },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Relatório de importação de metas"
      subtitle="Cada planilha enviada, com o que virou meta e o que ficou de fora."
      maxWidth={1200}
      maxHeight="viewport"
    >
      <div className={styles.view}>
        <div className={styles.filters}>
          <div className={styles.statusFilter}>
            <Select
              id="goal-import-report-status"
              label="Status"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(value) => setStatus(value === ALL || isStatus(value) ? value : ALL)}
            />
          </div>
          <div className={styles.dateFilter}>
            <DatePicker id="goal-import-report-from" label="Enviado de" value={from} onChange={setFrom} />
          </div>
          <div className={styles.dateFilter}>
            <DatePicker id="goal-import-report-to" label="Até" value={to} onChange={setTo} />
          </div>
          {hasFilters && (
            <Button variant="link-gray" onClick={clearFilters}>
              Limpar filtros
            </Button>
          )}
        </div>

        <Table
          columns={columns}
          data={filtered}
          rowKey="id"
          size="sm"
          empty={
            <EmptyState
              icon={<Icon name="file-search-02" size={24} />}
              title={hasFilters ? 'Nenhuma importação com esses filtros' : 'Nenhuma importação ainda'}
              subtitle={
                hasFilters
                  ? 'Ajuste o status ou o período para ver outras cargas.'
                  : 'As planilhas enviadas em Importação aparecem aqui.'
              }
              action={hasFilters ? { label: 'Limpar filtros', onClick: clearFilters } : undefined}
            />
          }
        />

        {detail?.summary && (
          <Modal
            open
            onClose={() => setDetail(null)}
            title="Resultado da importação"
            subtitle={`${detail.fileName} · lote ${detail.stamp}`}
            maxWidth={1200}
            maxHeight="viewport"
            baseZIndex={200}
            actions={
              <div className={styles.modalActions}>
                {hasIssues(detail.summary) && (
                  <Button
                    variant="secondary"
                    iconLeading={<Icon name="download-01" size={20} />}
                    onClick={() => detail.summary && downloadErrorReport(detail.summary)}
                  >
                    Baixar relatório de erros
                  </Button>
                )}
                {detail.created > 0 ? (
                  <Button
                    variant="primary"
                    onClick={() => {
                      setDetail(null);
                      onViewBatch(detail.id);
                    }}
                  >
                    Ver metas na lista
                  </Button>
                ) : (
                  <Button variant="primary" onClick={() => setDetail(null)}>
                    Fechar
                  </Button>
                )}
              </div>
            }
          >
            <ImportResultPanel summary={detail.summary} scenario={scenarioOf(detail.summary)} />
          </Modal>
        )}
      </div>
    </Modal>
  );
}
