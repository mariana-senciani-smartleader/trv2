import { useMemo, useState } from 'react';
import { Button, DropdownMenu, EmptyState, Icon, Input, Pagination, Select, Sheet, Table, TableCardHeader, type DropdownMenuItem, type TableColumn } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { findEmployee } from '../../data/employees';
import { hasNotification } from '../../data/store';
import { formatDate } from '../../rules/format';
import { evaluatorIds, evaluatorStatus, pairStatus, type ProgressStatus } from '../../rules/metrics';
import { formatNote, formatPercent, pairResult } from '../../rules/scoring';
import { canSetExtraPeriod, restartEvaluator, restartPair, setExtraPeriod, transferPair } from '../../rules/tracking';
import type { Employee, MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { PersonCell } from '../participants/PersonCell';
import { ColumnsSheet, type ColumnOption } from './ColumnsSheet';
import type { Mutate } from './EvaluatedTab';
import { ProgressTag } from './ProgressTag';
import { ExtraPeriodModal, RestartModal, TransferModal } from './TrackingModals';

const PAGE_SIZE = 10;
const ALL = 'all';
const SELF_GROUP = 'group-1';

interface EvaluatorRow {
  employee: Employee;
  status: ProgressStatus;
}

const MAIN_COLUMNS: ColumnOption[] = [
  { key: 'department', label: 'Área' },
  { key: 'jobRole', label: 'Cargo' },
  { key: 'jobLevel', label: 'Nível de Cargo' },
  { key: 'board', label: 'Diretoria' },
  { key: 'regional', label: 'Regional' },
  { key: 'unit', label: 'Unidade' },
  { key: 'extra', label: 'Período extra (avaliação)' },
  { key: 'status', label: 'Status' },
];

type Pending =
  | { kind: 'extra'; evaluator: Employee }
  | { kind: 'restart-all'; evaluator: Employee }
  | null;

interface EvaluatorTabProps {
  evaluation: MassEvaluation;
  manager: boolean;
  onMutate: Mutate;
}

/* Aba "Avaliador" (`BulkEvaluationEvaluatorReviewTab`). */
export function EvaluatorTab({ evaluation, manager, onMutate }: EvaluatorTabProps) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(ALL);
  const [page, setPage] = useState(1);
  const [visible, setVisible] = useState(['unit', 'extra', 'status']);
  const [configOpen, setConfigOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);

  const rows = useMemo<EvaluatorRow[]>(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    return evaluatorIds(evaluation)
      .map((id) => findEmployee(id))
      .filter((e): e is Employee => e !== undefined)
      .map((employee) => ({ employee, status: evaluatorStatus(evaluation, employee.id) }))
      .filter((r) => !term || `${r.employee.name} ${r.employee.jobRole} ${r.employee.department}`.toLocaleLowerCase('pt-BR').includes(term))
      .filter((r) => status === ALL || r.status === status)
      .sort((a, b) => a.employee.name.localeCompare(b.employee.name, 'pt-BR'));
  }, [evaluation, query, status]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const show = (key: string) => visible.includes(key);
  const extraAllowed = canSetExtraPeriod(evaluation);

  const menu = (row: EvaluatorRow): DropdownMenuItem[] => {
    const items: DropdownMenuItem[] = [];
    if (hasNotification(evaluation)) {
      items.push({ id: 'notify', label: 'Notificar Colaborador', icon: <Icon name="bell-01" size={16} />, onSelect: () => toast.show({ message: 'Avaliador notificado!' }) });
    }
    if (row.status !== 'not-started') {
      items.push({ id: 'restart', label: 'Reiniciar Avaliações', icon: <Icon name="refresh-ccw-01" size={16} />, onSelect: () => setPending({ kind: 'restart-all', evaluator: row.employee }) });
    }
    return items;
  };

  const columns: TableColumn<EvaluatorRow>[] = [
    { key: 'name', header: 'Avaliador', render: (r) => <PersonCell employee={r.employee} /> },
    ...(['department', 'jobRole', 'jobLevel', 'board', 'regional', 'unit'] as const).filter(show).map((field) => ({
      key: field,
      header: MAIN_COLUMNS.find((c) => c.key === field)?.label ?? field,
      render: (r: EvaluatorRow) => r.employee[field] ?? (field === 'unit' ? 'Sem unidade' : '--'),
    })),
    ...(show('extra')
      ? [
          {
            key: 'extra',
            header: 'Período extra (avaliação)',
            render: (r: EvaluatorRow) => {
              const period = evaluation.extraPeriods[r.employee.id];
              const label = period ? `${formatDate(period.startDate)} até ${formatDate(period.endDate)}` : 'Definir';
              if (!manager) return period ? label : '--';
              return (
                <Button
                  size="sm"
                  variant="secondary"
                  iconLeading={<Icon name="calendar-date" size={16} />}
                  disabled={!extraAllowed}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPending({ kind: 'extra', evaluator: r.employee });
                  }}
                >
                  {label}
                </Button>
              );
            },
          },
        ]
      : []),
    ...(show('status') ? [{ key: 'status', header: 'Status', render: (r: EvaluatorRow) => <ProgressTag status={r.status} /> }] : []),
    ...(manager
      ? [
          {
            key: 'actions',
            header: 'Ações',
            align: 'center' as const,
            render: (r: EvaluatorRow) => {
              const items = menu(r);
              return items.length > 0 ? (
                <span onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu placement="bottom-end" triggerLabel="Ações" items={items} />
                </span>
              ) : (
                '--'
              );
            },
          },
        ]
      : []),
  ];

  const detail = detailId ? findEmployee(detailId) : undefined;

  return (
    <div className={styles.tab}>

      {manager && !extraAllowed && (
        <p className={styles.note}>
          O período extra fica disponível a partir de 7 dias antes da data de término
          {evaluation.endDate ? ` (${formatDate(evaluation.endDate)})` : ', e esta avaliação não tem data de término'}.
        </p>
      )}

      <Table
        header={
          <>
            <TableCardHeader title="Avaliadores" badge={`${rows.length} ${rows.length === 1 ? 'avaliador' : 'avaliadores'}`} />
            <div className={styles.filters}>
              <div className={styles.filterSearch}>
                <Input
                  size="sm"
                  placeholder="Pesquisar avaliador"
                  iconLeading={<Icon name="search-md" size={16} />}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div className={styles.filterSelect}>
                <Select
                  id="evaluator-status"
                  size="sm"
                  ariaLabel="Filtrar situação da avaliação."
                  options={[
                    { value: ALL, label: 'Todos os status' },
                    { value: 'not-started', label: 'Não iniciado' },
                    { value: 'in-progress', label: 'Em progresso' },
                    { value: 'finished', label: 'Finalizado' },
                  ]}
                  value={status}
                  onChange={setStatus}
                />
              </div>
              <span className={styles.spacer} />
              {manager && (
                <DropdownMenu
                  placement="bottom-end"
                  trigger={
                    <Button size="sm" variant="secondary" iconTrailing={<Icon name="chevron-down" size={16} />}>
                      Ações
                    </Button>
                  }
                  items={[
                    {
                      id: 'export',
                      label: 'Exportar para Excel',
                      icon: <Icon name="file-download-01" size={16} />,
                      onSelect: () =>
                        toast.show({ message: 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.' }),
                    },
                    ...(hasNotification(evaluation)
                      ? [{ id: 'notify', label: 'Notificar pendentes', icon: <Icon name="bell-01" size={16} />, onSelect: () => toast.show({ message: 'Os avaliadores foram notificados.' }) }]
                      : []),
                  ]}
                />
              )}
              <Button size="sm" variant="secondary" iconOnly aria-label="Configurar Tabela" onClick={() => setConfigOpen(true)}>
                <Icon name="settings-01" size={16} />
              </Button>
            </div>
          </>
        }
        columns={columns}
        data={pageRows}
        empty={
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title="Nenhum avaliador encontrado"
            subtitle="Ajuste a busca ou os filtros para ver outros resultados."
          />
        }
        rowKey={(r) => r.employee.id}
        onRowClick={(r) => setDetailId(r.employee.id)}
        pagination={totalPages > 1 ? <Pagination page={current} totalPages={totalPages} onPageChange={setPage} /> : undefined}
      />

      {configOpen && (
        <ColumnsSheet
          onClose={() => setConfigOpen(false)}
          sections={[{ title: 'Tabela Avaliadores', columns: MAIN_COLUMNS, visible, onChange: setVisible }]}
        />
      )}

      {detail && (
        <EvaluatorDetailSheet
          evaluation={evaluation}
          evaluator={detail}
          manager={manager}
          onMutate={onMutate}
          onClose={() => setDetailId(null)}
        />
      )}

      {pending?.kind === 'extra' && (
        <ExtraPeriodModal
          evaluator={pending.evaluator}
          current={evaluation.extraPeriods[pending.evaluator.id]}
          onClose={() => setPending(null)}
          onSave={(period) => {
            onMutate((ev) => setExtraPeriod(ev, pending.evaluator.id, period));
            toast.show({
              message: period
                ? 'Período extra de avaliação ativado com sucesso!'
                : 'Período extra de avaliação desativado com sucesso!',
            });
            setPending(null);
          }}
        />
      )}
      {pending?.kind === 'restart-all' && (
        <RestartModal
          evaluator={pending.evaluator}
          evaluated={null}
          onClose={() => setPending(null)}
          onConfirm={() => {
            onMutate((ev) => restartEvaluator(ev, pending.evaluator.id));
            toast.show({ message: 'A avaliação foi reiniciada!' });
            setPending(null);
          }}
        />
      )}
    </div>
  );
}

type DetailPending = { kind: 'restart' | 'transfer'; evaluated: Employee } | null;

function EvaluatorDetailSheet({
  evaluation,
  evaluator,
  manager,
  onMutate,
  onClose,
}: {
  evaluation: MassEvaluation;
  evaluator: Employee;
  manager: boolean;
  onMutate: Mutate;
  onClose: () => void;
}) {
  const toast = useToast();
  const [pending, setPending] = useState<DetailPending>(null);

  const rows = evaluation.relationships
    .filter((r) => r.evaluatorId === evaluator.id)
    .map((r) => ({ groupId: r.groupId, evaluated: findEmployee(r.evaluatedId) }))
    .filter((r): r is { groupId: string; evaluated: Employee } => r.evaluated !== undefined);

  type Row = (typeof rows)[number];

  const menu = (row: Row): DropdownMenuItem[] => {
    const status = pairStatus(evaluation, evaluator.id, row.evaluated.id);
    const items: DropdownMenuItem[] = [];
    if (row.groupId !== SELF_GROUP) {
      items.push({
        id: 'restart',
        label: 'Reiniciar Avaliação',
        icon: <Icon name="refresh-ccw-01" size={16} />,
        disabled: status === 'not-started',
        onSelect: () => setPending({ kind: 'restart', evaluated: row.evaluated }),
      });
      if (status !== 'finished') {
        items.push({ id: 'transfer', label: 'Transferir avaliação', icon: <Icon name="switch-horizontal-01" size={16} />, onSelect: () => setPending({ kind: 'transfer', evaluated: row.evaluated }) });
      }
    }
    return items;
  };

  const columns: TableColumn<Row>[] = [
    { key: 'name', header: 'Avaliado', render: (r) => <PersonCell employee={r.evaluated} /> },
    { key: 'status', header: 'Status', render: (r) => <ProgressTag status={pairStatus(evaluation, evaluator.id, r.evaluated.id)} /> },
    { key: 'note', header: 'Nota', align: 'right', render: (r) => formatNote(pairResult(evaluation, evaluator.id, r.evaluated.id)?.note) },
    {
      key: 'pct',
      header: 'Porcentagem',
      align: 'right',
      render: (r) => formatPercent(pairResult(evaluation, evaluator.id, r.evaluated.id)?.percentage),
    },
    ...(manager
      ? [
          {
            key: 'options',
            header: 'Opções',
            align: 'center' as const,
            render: (r: Row) => {
              const items = menu(r);
              return items.length > 0 ? (
                <span onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu placement="bottom-end" triggerLabel="Opções" items={items} />
                </span>
              ) : (
                '--'
              );
            },
          },
        ]
      : []),
  ];

  return (
    <Sheet open onClose={onClose} size="2xl" title={evaluator.name} description={`${evaluator.jobRole} · ${rows.length} ${rows.length === 1 ? 'avaliado' : 'avaliados'}`}>
      <div className={styles.sheetStack}>
        <Table columns={columns} data={rows} rowKey={(r) => r.evaluated.id} size="sm" />
      </div>

      {pending?.kind === 'restart' && (
        <RestartModal
          evaluator={evaluator}
          evaluated={pending.evaluated}
          onClose={() => setPending(null)}
          onConfirm={() => {
            onMutate((ev) => restartPair(ev, evaluator.id, pending.evaluated.id));
            toast.show({ message: 'A avaliação foi reiniciada!' });
            setPending(null);
          }}
        />
      )}
      {pending?.kind === 'transfer' && (
        <TransferModal
          evaluation={evaluation}
          evaluator={evaluator}
          evaluated={pending.evaluated}
          onClose={() => setPending(null)}
          onTransfer={(next) => {
            onMutate((ev) => transferPair(ev, evaluator.id, pending.evaluated.id, next.id));
            toast.show({ message: `A avaliação foi transferida para ${next.name}` });
            setPending(null);
          }}
        />
      )}
    </Sheet>
  );
}
