import { useMemo, useState } from 'react';
import { Button, DropdownMenu, EmptyState, Icon, Input, Pagination, Popover, Select, Sheet, Table, TableCardHeader, Tag, type DropdownMenuItem, type TableColumn } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { EMPLOYEES, findEmployee } from '../../data/employees';
import { hasNotification } from '../../data/store';
import { evaluatedIds, evaluatedStatus, pairStatus, type ProgressStatus } from '../../rules/metrics';
import { evaluatedScore, formatNote, formatPercent, pairNote, type Score } from '../../rules/scoring';
import { reachedGoal } from '../../rules/access';
import { changePairGroup, restartPair, transferPair } from '../../rules/tracking';
import type { Employee, MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { PersonCell } from '../participants/PersonCell';
import { ColumnsSheet, type ColumnOption } from './ColumnsSheet';
import { ProgressTag } from './ProgressTag';
import { RestartModal, TransferModal } from './TrackingModals';

const PAGE_SIZE = 10;
const ALL = 'all';
const SELF_GROUP = 'group-1';

export type Mutate = (update: (e: MassEvaluation) => MassEvaluation) => void;

interface EvaluatedRow {
  employee: Employee;
  status: ProgressStatus;
  score: Score | null;
}

type Condition = 'all' | 'eq' | 'gt' | 'lt';

const MAIN_COLUMNS: ColumnOption[] = [
  { key: 'department', label: 'Áreas' },
  { key: 'jobRole', label: 'Funções' },
  { key: 'jobLevel', label: 'Nível de Cargo' },
  { key: 'unit', label: 'Unidade' },
  { key: 'board', label: 'Diretoria' },
  { key: 'regional', label: 'Regional' },
  { key: 'status', label: 'Status' },
  { key: 'average', label: 'Média' },
  { key: 'final', label: 'Nota Final' },
  { key: 'scale', label: 'Escala' },
  { key: 'percentage', label: 'Porcentagem' },
];

const DEFAULT_VISIBLE = ['status', 'average', 'final', 'scale', 'percentage'];

/** O que o perfil vê de nota · vem do controle de visualização (Aba Avaliado). */
export interface EvaluatedScoreAccess {
  /** Nota Final, Escala, Porcentagem e os filtros por nota e escala. */
  final: boolean;
  /** Nota de cada avaliador no detalhe do avaliado. */
  byEvaluator: boolean;
}

/** Colunas que expõem a nota final · saem da tabela e do Configurar Tabela sem acesso. */
const SCORE_COLUMNS = ['average', 'final', 'scale', 'percentage'];

interface EvaluatedTabProps {
  evaluation: MassEvaluation;
  manager: boolean;
  scores: EvaluatedScoreAccess;
  onMutate: Mutate;
}

/* Aba "Avaliado" (`BulkEvaluationEvaluatedReviewTab`) · a linha expansível da
   produção abre aqui um painel lateral com os avaliadores daquele avaliado. */
export function EvaluatedTab({ evaluation, manager, scores, onMutate }: EvaluatedTabProps) {
  const toast = useToast();
  const [leader, setLeader] = useState(ALL);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(ALL);
  const [target, setTarget] = useState<'average' | 'final'>('average');
  const [condition, setCondition] = useState<Condition>('all');
  const [value, setValue] = useState('');
  const [scale, setScale] = useState(ALL);
  const [page, setPage] = useState(1);
  const [visible, setVisible] = useState(DEFAULT_VISIBLE);
  const [configOpen, setConfigOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  const rows = useMemo<EvaluatedRow[]>(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    const threshold = Number(value.replace(',', '.'));
    return evaluatedIds(evaluation)
      .map((id) => findEmployee(id))
      .filter((e): e is Employee => e !== undefined)
      .map((employee) => ({
        employee,
        status: evaluatedStatus(evaluation, employee.id),
        score: evaluatedScore(evaluation, employee.id),
      }))
      .filter((r) => leader === ALL || r.employee.leaderId === leader)
      .filter((r) => !term || `${r.employee.name} ${r.employee.jobRole} ${r.employee.department} ${r.employee.unit ?? ''}`.toLocaleLowerCase('pt-BR').includes(term))
      .filter((r) => status === ALL || r.status === status)
      .filter((r) => scale === ALL || r.score?.scale?.id === scale)
      .filter((r) => {
        if (condition === 'all' || value === '' || Number.isNaN(threshold)) return true;
        const n = r.score ? (target === 'average' ? r.score.average : r.score.final) : null;
        if (n === null) return false;
        return condition === 'eq' ? Math.abs(n - threshold) < 0.005 : condition === 'gt' ? n > threshold : n < threshold;
      })
      .sort((a, b) => a.employee.name.localeCompare(b.employee.name, 'pt-BR'));
  }, [evaluation, leader, query, status, scale, condition, value, target]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const leaders = [...new Set(EMPLOYEES.map((e) => e.leaderId).filter((id): id is string => id !== null))]
    .map((id) => findEmployee(id))
    .filter((e): e is Employee => e !== undefined);

  const show = (key: string) => visible.includes(key) && (scores.final || !SCORE_COLUMNS.includes(key));
  const columnOptions = scores.final ? MAIN_COLUMNS : MAIN_COLUMNS.filter((c) => !SCORE_COLUMNS.includes(c.key));

  const columns: TableColumn<EvaluatedRow>[] = [
    { key: 'name', header: 'Avaliado', render: (r) => <PersonCell employee={r.employee} /> },
    ...(['department', 'jobRole', 'jobLevel', 'unit', 'board', 'regional'] as const)
      .filter(show)
      .map((field) => ({
        key: field,
        header: MAIN_COLUMNS.find((c) => c.key === field)?.label ?? field,
        render: (r: EvaluatedRow) => r.employee[field] ?? '--',
      })),
    ...(show('status') ? [{ key: 'status', header: 'Status', render: (r: EvaluatedRow) => <ProgressTag status={r.status} /> }] : []),
    ...(show('average') && manager
      ? [{ key: 'average', header: 'Média', align: 'right' as const, render: (r: EvaluatedRow) => formatNote(r.score?.average) }]
      : []),
    ...(show('final')
      ? [
          {
            key: 'final',
            header: 'Nota Final',
            align: 'right' as const,
            render: (r: EvaluatedRow) => (
              <span className={reachedGoal(evaluation, r.score) === null ? undefined : reachedGoal(evaluation, r.score) ? styles.goalOk : styles.goalMiss}>
                {formatNote(r.score?.final)}
              </span>
            ),
          },
        ]
      : []),
    ...(show('scale') ? [{ key: 'scale', header: 'Escala', render: (r: EvaluatedRow) => r.score?.scale?.name ?? '--' }] : []),
    ...(show('percentage')
      ? [{ key: 'percentage', header: 'Porcentagem', align: 'right' as const, render: (r: EvaluatedRow) => formatPercent(r.score?.percentage) }]
      : []),
  ];

  const detail = detailId ? findEmployee(detailId) : undefined;
  /* `target` sozinho não filtra nada · só conta com uma condição escolhida. */
  const activeFilterCount =
    (leader !== ALL ? 1 : 0) + (condition !== 'all' ? 1 : 0) + (scale !== ALL ? 1 : 0);

  return (
    <div className={styles.tab}>
      <Table
        header={
          <>
            <TableCardHeader title="Avaliados" badge={`${rows.length} ${rows.length === 1 ? 'avaliado' : 'avaliados'}`} />
            <div className={styles.filters}>
              <div className={styles.filterSearch}>
                <Input
                  size="sm"
                  placeholder="Pesquisar avaliado"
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
                  id="evaluated-status"
                  size="sm"
                  ariaLabel="Status"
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
              {/* Líder, nota, condição e escala moram na gaveta · na barra, com a
                  busca, o status e as ações, eles quebravam para a segunda linha a
                  1200px. O contador diz quantos estão valendo, para um filtro
                  guardado nunca recortar a tabela em silêncio. */}
              <Button
                size="sm"
                variant="secondary"
                iconLeading={<Icon name="filter-lines" size={16} />}
                onClick={() => setFiltersOpen(true)}
              >
                Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </Button>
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
            title="Nenhum avaliado encontrado"
            subtitle="Ajuste a busca ou os filtros para ver outros resultados."
          />
        }
        rowKey={(r) => r.employee.id}
        onRowClick={(r) => setDetailId(r.employee.id)}
        pagination={totalPages > 1 ? <Pagination page={current} totalPages={totalPages} onPageChange={setPage} /> : undefined}
      />

      {filtersOpen && (
        <EvaluatedFiltersSheet
          leaders={leaders}
          scales={evaluation.scales}
          showScoreFilters={scores.final}
          applied={{ leader, target, condition, value, scale }}
          onApply={(next) => {
            setLeader(next.leader);
            setTarget(next.target);
            setCondition(next.condition);
            setValue(next.value);
            setScale(next.scale);
            setPage(1);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}

      {configOpen && (
        <ColumnsSheet
          onClose={() => setConfigOpen(false)}
          sections={[{ title: 'Tabela Avaliados', columns: columnOptions, visible, onChange: setVisible }]}
        />
      )}

      {detail && (
        <EvaluatedDetailSheet
          evaluation={evaluation}
          evaluated={detail}
          manager={manager}
          showNotes={scores.byEvaluator}
          onMutate={onMutate}
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}

type PendingAction =
  | { kind: 'restart'; evaluator: Employee }
  | { kind: 'transfer'; evaluator: Employee }
  | null;

interface EvaluatedFilters {
  leader: string;
  target: 'average' | 'final';
  condition: Condition;
  value: string;
  scale: string;
}

/* Gaveta de Filtros da aba Avaliado · montada só aberta, então o rascunho
   recomeça do aplicado, como na `DashboardFiltersSheet`. Os filtros por nota e
   escala só existem para quem enxerga a nota (`scores.final`) · filtrar por
   nota revelaria a nota escondida. */
function EvaluatedFiltersSheet({
  leaders,
  scales,
  showScoreFilters,
  applied,
  onApply,
  onClose,
}: {
  leaders: Employee[];
  scales: MassEvaluation['scales'];
  showScoreFilters: boolean;
  applied: EvaluatedFilters;
  onApply: (filters: EvaluatedFilters) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<EvaluatedFilters>(applied);
  const set = <K extends keyof EvaluatedFilters>(key: K, value: EvaluatedFilters[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  return (
    <Sheet
      open
      side="left"
      size="md"
      onClose={onClose}
      title="Filtros"
      actions={
        <>
          <Button
            variant="secondary"
            iconLeading={<Icon name="refresh-ccw-01" size={16} />}
            onClick={() => onApply({ leader: ALL, target: 'average', condition: 'all', value: '', scale: ALL })}
          >
            Limpar Filtro
          </Button>
          <Button variant="primary" onClick={() => onApply(draft)}>
            Aplicar
          </Button>
        </>
      }
    >
      <div className={styles.sheetStack}>
        <Select
          id="evaluated-filter-leader"
          label="Líder"
          searchable
          options={[{ value: ALL, label: 'Todos os líderes' }, ...leaders.map((l) => ({ value: l.id, label: l.name }))]}
          value={draft.leader}
          onChange={(v) => set('leader', v)}
        />
        {showScoreFilters && (
          <>
            <Select
              id="evaluated-filter-target"
              label="Filtrar por"
              options={[
                { value: 'average', label: 'Média' },
                { value: 'final', label: 'Nota' },
              ]}
              value={draft.target}
              onChange={(v) => set('target', v === 'final' ? 'final' : 'average')}
            />
            <Select
              id="evaluated-filter-condition"
              label="Condição"
              options={[
                { value: 'all', label: 'todas' },
                { value: 'eq', label: 'igual a' },
                { value: 'gt', label: 'maior que' },
                { value: 'lt', label: 'menor que' },
              ]}
              value={draft.condition}
              onChange={(v) => set('condition', v === 'eq' || v === 'gt' || v === 'lt' ? v : 'all')}
            />
            {draft.condition !== 'all' && (
              <Input
                label="Valor"
                placeholder="0.00"
                value={draft.value}
                onChange={(e) => set('value', e.target.value)}
              />
            )}
            <Select
              id="evaluated-filter-scale"
              label="Escala"
              options={[{ value: ALL, label: 'Todas as escalas' }, ...scales.map((s) => ({ value: s.id, label: s.name }))]}
              value={draft.scale}
              onChange={(v) => set('scale', v)}
            />
          </>
        )}
      </div>
    </Sheet>
  );
}

function EvaluatedDetailSheet({
  evaluation,
  evaluated,
  manager,
  showNotes,
  onMutate,
  onClose,
}: {
  evaluation: MassEvaluation;
  evaluated: Employee;
  manager: boolean;
  showNotes: boolean;
  onMutate: Mutate;
  onClose: () => void;
}) {
  const toast = useToast();
  const [pending, setPending] = useState<PendingAction>(null);
  const [relationFor, setRelationFor] = useState<string | null>(null);
  const [newGroup, setNewGroup] = useState('');

  const rows = evaluation.relationships
    .filter((r) => r.evaluatedId === evaluated.id)
    .map((r) => ({ relationship: r, evaluator: findEmployee(r.evaluatorId) }))
    .filter((r): r is { relationship: (typeof evaluation.relationships)[number]; evaluator: Employee } => r.evaluator !== undefined);

  const groupOptions = evaluation.groups.filter((g) => g.id !== SELF_GROUP).map((g) => ({ value: g.id, label: g.name }));

  type Row = (typeof rows)[number];

  const menu = (row: Row): DropdownMenuItem[] => {
    const status = pairStatus(evaluation, row.evaluator.id, evaluated.id);
    const items: DropdownMenuItem[] = [];
    if (status !== 'not-started') items.push({ id: 'restart', label: 'Reiniciar Avaliação', icon: <Icon name="refresh-ccw-01" size={16} />, onSelect: () => setPending({ kind: 'restart', evaluator: row.evaluator }) });
    if (status !== 'finished' && hasNotification(evaluation)) {
      items.push({ id: 'notify', label: 'Notificar Avaliador', icon: <Icon name="bell-01" size={16} />, onSelect: () => toast.show({ message: 'Colaborador notificado!' }) });
    }
    if (status !== 'finished' && row.relationship.groupId !== SELF_GROUP) {
      items.push({ id: 'transfer', label: 'Transferir avaliação', icon: <Icon name="switch-horizontal-01" size={16} />, onSelect: () => setPending({ kind: 'transfer', evaluator: row.evaluator }) });
    }
    return items;
  };

  const columns: TableColumn<Row>[] = [
    { key: 'evaluator', header: 'Avaliador', render: (r) => <PersonCell employee={r.evaluator} /> },
    {
      key: 'relation',
      header: 'Relação',
      render: (r) => {
        const group = evaluation.groups.find((g) => g.id === r.relationship.groupId);
        const editable = manager && r.relationship.groupId !== SELF_GROUP;
        return (
          <span className={styles.relationCell}>
            <Tag size="sm" color={r.relationship.groupId === SELF_GROUP ? 'purple' : 'gray'}>
              {group?.name ?? 'Sem relação'}
            </Tag>
            {editable && (
              <Popover
                open={relationFor === r.evaluator.id}
                onOpenChange={(open) => {
                  setRelationFor(open ? r.evaluator.id : null);
                  setNewGroup('');
                }}
                placement="bottom-start"
                maxWidth={280}
                trigger={
                  <Button size="sm" variant="tertiary" iconOnly aria-label="Trocar relação">
                    <Icon name="refresh-cw-01" size={16} />
                  </Button>
                }
              >
                <div className={styles.popoverForm}>
                  <span className={styles.popoverTitle}>Trocar relação</span>
                  <Select
                    id={`relation-${r.evaluator.id}`}
                    label="Selecione uma relação"
                    placeholder="Selecionar relação"
                    options={groupOptions.filter((g) => g.value !== r.relationship.groupId)}
                    value={newGroup}
                    onChange={setNewGroup}
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={!newGroup}
                    onClick={() => {
                      onMutate((ev) => changePairGroup(ev, r.evaluator.id, evaluated.id, newGroup));
                      const name = evaluation.groups.find((g) => g.id === newGroup)?.name ?? '';
                      toast.show({ message: `Relação trocada com sucesso! O colaborador teve sua relação alterada para "${name}"` });
                      setRelationFor(null);
                    }}
                  >
                    Confirmar
                  </Button>
                </div>
              </Popover>
            )}
          </span>
        );
      },
    },
    { key: 'status', header: 'Status', render: (r) => <ProgressTag status={pairStatus(evaluation, r.evaluator.id, evaluated.id)} /> },
    ...(showNotes
      ? [
          {
            key: 'note',
            header: 'Nota',
            align: 'right' as const,
            render: (r: Row) => formatNote(pairNote(evaluation, r.evaluator.id, evaluated.id)),
          },
        ]
      : []),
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
    <Sheet open onClose={onClose} size="2xl" title={evaluated.name} description={`${evaluated.jobRole} · ${rows.length} ${rows.length === 1 ? 'avaliador' : 'avaliadores'}`}>
      <div className={styles.sheetStack}>
        <Table columns={columns} data={rows} rowKey={(r) => r.evaluator.id} size="sm" />
      </div>

      {pending?.kind === 'restart' && (
        <RestartModal
          evaluator={pending.evaluator}
          evaluated={evaluated}
          onClose={() => setPending(null)}
          onConfirm={() => {
            onMutate((ev) => restartPair(ev, pending.evaluator.id, evaluated.id));
            toast.show({ message: 'A avaliação foi reiniciada!' });
            setPending(null);
          }}
        />
      )}
      {pending?.kind === 'transfer' && (
        <TransferModal
          evaluation={evaluation}
          evaluator={pending.evaluator}
          evaluated={evaluated}
          onClose={() => setPending(null)}
          onTransfer={(next) => {
            onMutate((ev) => transferPair(ev, pending.evaluator.id, evaluated.id, next.id));
            toast.show({ message: `A avaliação foi transferida para ${next.name}` });
            setPending(null);
          }}
        />
      )}
    </Sheet>
  );
}
