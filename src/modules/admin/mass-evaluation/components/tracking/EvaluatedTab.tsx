import { useMemo, useState } from 'react';
import { ArrowLeftRight, Bell, ChevronDown, FileSpreadsheet, RefreshCw, RotateCcw, Search, Settings2 } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  Input,
  Pagination,
  Popover,
  Select,
  Sheet,
  Table,
  Tag,
  type DropdownMenuItem,
  type TableColumn,
} from '@smartleader/ui';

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

  return (
    <div className={styles.tab}>
      <div className={styles.filters}>
        <div className={styles.filterSelect}>
          <Select
            id="evaluated-leader"
            ariaLabel="Selecione o Líder"
            searchable
            options={[{ value: ALL, label: 'Selecione o Líder' }, ...leaders.map((l) => ({ value: l.id, label: l.name }))]}
            value={leader}
            onChange={setLeader}
          />
        </div>
        <div className={styles.filterSearch}>
          <Input
            size="sm"
            placeholder="Pesquisar avaliado"
            iconLeading={<Search size={16} />}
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
            ariaLabel="Status"
            options={[
              { value: ALL, label: 'Todas os Status' },
              { value: 'not-started', label: 'Não iniciado' },
              { value: 'in-progress', label: 'Em progresso' },
              { value: 'finished', label: 'Finalizado' },
            ]}
            value={status}
            onChange={setStatus}
          />
        </div>
        {/* Filtro por nota ou escala revelaria a nota escondida · some junto com ela. */}
        {scores.final && (
          <>
            <div className={styles.filterSmall}>
              <Select
                id="evaluated-note-target"
                ariaLabel="Filtrar por"
                options={[
                  { value: 'average', label: 'Média' },
                  { value: 'final', label: 'Nota' },
                ]}
                value={target}
                onChange={(v) => setTarget(v === 'final' ? 'final' : 'average')}
              />
            </div>
            <div className={styles.filterSmall}>
              <Select
                id="evaluated-note-condition"
                ariaLabel="Condição"
                options={[
                  { value: 'all', label: 'todas' },
                  { value: 'eq', label: 'igual a' },
                  { value: 'gt', label: 'maior que' },
                  { value: 'lt', label: 'menor que' },
                ]}
                value={condition}
                onChange={(v) => setCondition(v === 'eq' || v === 'gt' || v === 'lt' ? v : 'all')}
              />
            </div>
            {condition !== 'all' && (
              <div className={styles.filterTiny}>
                <Input size="sm" aria-label="Valor" placeholder="0.00" value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
            )}
            <div className={styles.filterSelect}>
              <Select
                id="evaluated-scale"
                ariaLabel="Escala"
                options={[{ value: ALL, label: 'Todas as escalas' }, ...evaluation.scales.map((s) => ({ value: s.id, label: s.name }))]}
                value={scale}
                onChange={setScale}
              />
            </div>
          </>
        )}
        <span className={styles.spacer} />
        {manager && (
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <Button size="sm" variant="secondary" iconTrailing={<ChevronDown size={16} />}>
                Ações
              </Button>
            }
            items={[
              {
                id: 'export',
                label: 'Exportar para Excel',
                icon: <FileSpreadsheet size={16} />,
                onSelect: () =>
                  toast.show({ message: 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.' }),
              },
              ...(hasNotification(evaluation)
                ? [{ id: 'notify', label: 'Notificar pendentes', icon: <Bell size={16} />, onSelect: () => toast.show({ message: 'Os avaliadores foram notificados.' }) }]
                : []),
            ]}
          />
        )}
        <Button size="sm" variant="secondary" iconOnly aria-label="Configurar Tabela" onClick={() => setConfigOpen(true)}>
          <Settings2 size={16} />
        </Button>
      </div>

      <Table
        columns={columns}
        data={pageRows}
        rowKey={(r) => r.employee.id}
        onRowClick={(r) => setDetailId(r.employee.id)}
        pagination={totalPages > 1 ? <Pagination page={current} totalPages={totalPages} onPageChange={setPage} /> : undefined}
      />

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
    if (status !== 'not-started') items.push({ id: 'restart', label: 'Reiniciar Avaliação', icon: <RotateCcw size={16} />, onSelect: () => setPending({ kind: 'restart', evaluator: row.evaluator }) });
    if (status !== 'finished' && hasNotification(evaluation)) {
      items.push({ id: 'notify', label: 'Notificar Avaliador', icon: <Bell size={16} />, onSelect: () => toast.show({ message: 'Colaborador notificado!' }) });
    }
    if (status !== 'finished' && row.relationship.groupId !== SELF_GROUP) {
      items.push({ id: 'transfer', label: 'Transferir avaliação', icon: <ArrowLeftRight size={16} />, onSelect: () => setPending({ kind: 'transfer', evaluator: row.evaluator }) });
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
                  <span className={styles.iconTrigger} role="button" tabIndex={0} aria-label="Trocar relação">
                    <RefreshCw size={14} />
                  </span>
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
