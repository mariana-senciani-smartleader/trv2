import type { To } from 'react-router';
import { useMemo, useState } from 'react';
import { Badge, EmptyState, Icon, Sheet, Table, type TableColumn } from '@smartleader/ui';
import { REPORT_COMPETENCIES, REPORT_STEPS, type EvaluationRow, type EvaluationStatus } from '../../data/reports';
import {
  PROGRESS_GROUPING_LABELS,
  REPORT_ACCESS,
  STATUSES,
  STATUS_LABELS,
  competencyNoteOf,
  formatNumber,
  formatPercent,
  paginate,
  percentOf,
  progressGroups,
  scaleOf,
  type ProgressGroup,
  type ProgressGrouping,
} from '../../rules/reports';
import {
  FilterPill,
  PercentBar,
  PersonCell,
  ReportPagination,
  ReportShell,
  ScaleTag,
  StatusTag,
  StepPill,
} from './ReportShell';
import styles from './Reports.module.css';

type Mode = 'evaluations' | 'progress';
type ReportType = 'summary' | 'complete';
type EmployeeStatus = 'all' | 'active' | 'inactive';

const ALL = 'all';

const STATUS_OPTIONS = [
  { value: ALL, label: 'Todas' },
  ...STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

const STEP_OPTIONS = [
  { value: ALL, label: 'Todas as etapas' },
  ...REPORT_STEPS.map((step) => ({ value: step.id, label: step.name })),
];

const GROUPING_OPTIONS = (Object.keys(PROGRESS_GROUPING_LABELS) as ProgressGrouping[]).map((value) => ({
  value,
  label: PROGRESS_GROUPING_LABELS[value],
}));

const EMPLOYEE_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
];

const EMPTY_ROWS = 'Nenhuma avaliação encontrada com os filtros aplicados.';

function isStatus(value: string): value is EvaluationStatus {
  return STATUSES.some((status) => status === value);
}

function isGrouping(value: string): value is ProgressGrouping {
  return value in PROGRESS_GROUPING_LABELS;
}

function isEmployeeStatus(value: string): value is EmployeeStatus {
  return value === 'all' || value === 'active' || value === 'inactive';
}

/** Linha do Detalhado · uma por competência de cada avaliação finalizada. */
interface CompleteRow {
  id: string;
  evaluation: EvaluationRow;
  competency: string;
  note: number;
}

function completeRowsOf(rows: readonly EvaluationRow[]): CompleteRow[] {
  return rows
    .filter((row) => row.note !== null)
    .flatMap((row) =>
      REPORT_COMPETENCIES.map((competency, index) => ({
        id: `${row.id}-${competency.id}`,
        evaluation: row,
        competency: competency.name,
        note: competencyNoteOf(row.note ?? 0, index),
      })),
    );
}

interface EvaluationsReportProps {
  mode: Mode;
  rows: readonly EvaluationRow[];
  backTo: To;
  isAdmin: boolean;
  showAccessTag: boolean;
}

/**
 * Relatório de avaliações e Progresso por etapa (`EvaluationsReport.vue`, um
 * componente com `mode`). Avaliações: Situação + Tipo de Relatório (Resumido ou
 * Detalhado, só admin) e a linha abre o detalhe. Progresso: Situação, Etapa,
 * Agrupar por e Colaborador; agrupado vira a tabela de grupos.
 */
export function EvaluationsReport({ mode, rows, backTo, isAdmin, showAccessTag }: EvaluationsReportProps) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<EvaluationStatus | typeof ALL>(ALL);
  const [type, setType] = useState<ReportType>('summary');
  const [step, setStep] = useState(ALL);
  const [grouping, setGrouping] = useState<ProgressGrouping>('none');
  const [employee, setEmployee] = useState<EmployeeStatus>('all');
  const [page, setPage] = useState(1);
  const [opened, setOpened] = useState<EvaluationRow | null>(null);
  const [openedGroup, setOpenedGroup] = useState<ProgressGroup | null>(null);

  const grouped = mode === 'progress' && grouping !== 'none';

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR');
    return rows.filter((row) => {
      if (term && !`${row.evaluated.name} ${row.evaluator.name}`.toLocaleLowerCase('pt-BR').includes(term))
        return false;
      if (!grouped && status !== ALL && row.status !== status) return false;
      if (mode === 'progress') {
        if (!grouped && step !== ALL && row.step.id !== step) return false;
        if (employee === 'active' && !row.evaluated.active) return false;
        if (employee === 'inactive' && row.evaluated.active) return false;
      }
      return true;
    });
  }, [rows, query, status, step, employee, mode, grouped]);

  function resetPage<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  const person = (key: 'evaluated' | 'evaluator', header: string): TableColumn<EvaluationRow> => ({
    key,
    header,
    render: (row) => <PersonCell person={row[key]} />,
  });

  const summaryColumns: TableColumn<EvaluationRow>[] = [
    person('evaluated', 'Avaliado'),
    person('evaluator', 'Avaliador'),
    {
      key: 'relation',
      header: 'Relação',
      render: (row) => (
        <Badge size="sm" color="brand">
          {row.relation}
        </Badge>
      ),
    },
    { key: 'step', header: 'Etapa', render: (row) => <StepPill name={row.step.name} color={row.step.color} /> },
    { key: 'status', header: 'Situação', render: (row) => <StatusTag status={row.status} /> },
    ...(mode === 'evaluations'
      ? [
          {
            key: 'note',
            header: 'Nota',
            align: 'right' as const,
            render: (row: EvaluationRow) => <span className={styles.num}>{formatNumber(row.note)}</span>,
          },
          {
            key: 'finalNote',
            header: 'Nota final',
            align: 'right' as const,
            render: (row: EvaluationRow) => <span className={styles.num}>{formatNumber(row.finalNote)}</span>,
          },
        ]
      : []),
  ];

  const completeColumns: TableColumn<CompleteRow>[] = [
    { key: 'evaluator', header: 'Avaliador', render: (row) => <PersonCell person={row.evaluation.evaluator} /> },
    { key: 'evaluated', header: 'Avaliado', render: (row) => <PersonCell person={row.evaluation.evaluated} /> },
    {
      key: 'relation',
      header: 'Relação',
      render: (row) => (
        <Badge size="sm" color="brand">
          {row.evaluation.relation}
        </Badge>
      ),
    },
    { key: 'competency', header: 'Competência', render: (row) => row.competency },
    {
      key: 'note',
      header: 'Nota',
      align: 'right',
      render: (row) => <span className={styles.num}>{formatNumber(row.note)}</span>,
    },
    {
      key: 'scale',
      header: 'Escala da competência',
      render: (row) => <ScaleTag label={scaleOf(percentOf(row.note))} />,
    },
    {
      key: 'final',
      header: 'Nota final',
      align: 'right',
      render: (row) => <span className={styles.num}>{formatNumber(row.evaluation.finalNote)}</span>,
    },
  ];

  const groupLabel = PROGRESS_GROUPING_LABELS[grouping];
  const groupColumns: TableColumn<ProgressGroup>[] =
    grouping === 'step'
      ? [
          { key: 'label', header: groupLabel, render: (row) => row.label },
          { key: 'expected', header: 'Esperado na etapa', align: 'right', render: (row) => row.expected },
          { key: 'completed', header: 'Concluíram a etapa', align: 'right', render: (row) => row.completed },
          { key: 'pending', header: 'Pendentes na etapa', align: 'right', render: (row) => row.pending },
          { key: 'percent', header: 'Progresso', render: (row) => <PercentBar value={row.percent} /> },
        ]
      : [
          { key: 'label', header: groupLabel, render: (row) => row.label },
          { key: 'total', header: 'Avaliações', align: 'right', render: (row) => row.total },
          ...(grouping === 'relation'
            ? [
                {
                  key: 'notStarted',
                  header: 'Não iniciadas',
                  align: 'right' as const,
                  render: (row: ProgressGroup) => row.notStarted,
                },
                {
                  key: 'inProgress',
                  header: 'Em progresso',
                  align: 'right' as const,
                  render: (row: ProgressGroup) => row.inProgress,
                },
                {
                  key: 'finished',
                  header: 'Finalizadas',
                  align: 'right' as const,
                  render: (row: ProgressGroup) => row.finished,
                },
              ]
            : []),
          { key: 'percent', header: '% do ciclo', render: (row) => <PercentBar value={row.percent} /> },
        ];

  const title = mode === 'evaluations' ? 'Relatório de avaliações' : 'Progresso por etapa';
  const subtitle =
    mode === 'evaluations'
      ? 'A lista de avaliações do ciclo. Clique na linha para ver competências e comportamentos; no Exportar você escolhe o formato do arquivo.'
      : undefined;

  const pills =
    mode === 'evaluations' ? (
      <>
        <FilterPill
          id="report-status"
          label="Situação"
          value={status}
          options={STATUS_OPTIONS}
          onChange={resetPage((value: string) => setStatus(isStatus(value) ? value : ALL))}
        />
        {isAdmin && (
          <FilterPill
            id="report-type"
            label="Tipo de Relatório"
            value={type}
            options={[
              { value: 'summary', label: 'Resumido' },
              { value: 'complete', label: 'Detalhado' },
            ]}
            onChange={resetPage((value: string) => setType(value === 'complete' ? 'complete' : 'summary'))}
          />
        )}
      </>
    ) : (
      <>
        {!grouped && (
          <>
            <FilterPill
              id="report-status"
              label="Situação"
              value={status}
              options={STATUS_OPTIONS}
              onChange={resetPage((value: string) => setStatus(isStatus(value) ? value : ALL))}
            />
            <FilterPill
              id="report-step"
              label="Etapa"
              value={step}
              options={STEP_OPTIONS}
              onChange={resetPage(setStep)}
            />
          </>
        )}
        <FilterPill
          id="report-grouping"
          label="Agrupar por"
          value={grouping}
          options={GROUPING_OPTIONS}
          onChange={resetPage((value: string) => setGrouping(isGrouping(value) ? value : 'none'))}
        />
        <FilterPill
          id="report-employee"
          label="Colaborador"
          value={employee}
          options={EMPLOYEE_OPTIONS}
          onChange={resetPage((value: string) => setEmployee(isEmployeeStatus(value) ? value : 'all'))}
        />
      </>
    );

  let body;
  if (grouped) {
    const groups = progressGroups(filtered, grouping, REPORT_STEPS);
    body = (
      <Table
        size="sm"
        columns={groupColumns}
        data={groups}
        rowKey="key"
        onRowClick={setOpenedGroup}
        empty={
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title="Nenhum grupo com avaliações para os filtros aplicados."
          />
        }
      />
    );
  } else if (mode === 'evaluations' && type === 'complete') {
    const all = completeRowsOf(filtered);
    const pageData = paginate(all, page);
    body = (
      <Table
        size="sm"
        columns={completeColumns}
        data={pageData.rows}
        rowKey="id"
        empty={
          <EmptyState
            icon={<Icon name="file-06" size={24} />}
            title="Sem resultados"
            subtitle="Nenhuma avaliação encontrada."
          />
        }
        pagination={
          <ReportPagination
            total={all.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    );
  } else {
    const pageData = paginate(filtered, page);
    body = (
      <Table
        size="sm"
        columns={summaryColumns}
        data={pageData.rows}
        rowKey="id"
        onRowClick={mode === 'evaluations' ? setOpened : undefined}
        empty={<EmptyState icon={<Icon name="search-lg" size={24} />} title={EMPTY_ROWS} />}
        pagination={
          <ReportPagination
            total={filtered.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    );
  }

  return (
    <ReportShell
      backTo={backTo}
      title={title}
      subtitle={subtitle}
      audience={showAccessTag ? REPORT_ACCESS[mode] : undefined}
      search={{ value: query, placeholder: 'Buscar por pessoa...', onChange: resetPage(setQuery) }}
      pills={pills}
    >
      {body}
      <EvaluationDrill row={opened} onClose={() => setOpened(null)} />
      <ProgressGroupDrill group={openedGroup} grouping={grouping} onClose={() => setOpenedGroup(null)} />
    </ReportShell>
  );
}

/** Detalhe da avaliação (`RpDrillDrawer`) · notas, competências e comportamentos. */
function EvaluationDrill({ row, onClose }: { row: EvaluationRow | null; onClose: () => void }) {
  const percent = row?.note != null ? percentOf(row.note) : null;
  return (
    <Sheet
      open={row !== null}
      onClose={onClose}
      size="2xl"
      title={row?.evaluated.name}
      description={row ? `Avaliado por ${row.evaluator.name} · ${row.relation}` : undefined}
    >
      {row && (
        <div className={styles.drill}>
          <StatusTag status={row.status} />
          <div className={styles.stats}>
            <Stat label="Nota" value={formatNumber(row.note)} />
            <Stat label="Percentual" value={formatPercent(percent)} />
            <Stat label="Escala" value={scaleOf(percent) ?? '—'} />
          </div>
          {row.note === null ? (
            <EmptyState
              icon={<Icon name="file-06" size={24} />}
              title="Sem respostas por aqui ainda"
              subtitle="Esta avaliação ainda não tem formulário preenchido. Assim que o avaliador responder, o detalhamento aparece aqui."
            />
          ) : (
            REPORT_COMPETENCIES.map((competency, index) => {
              const note = competencyNoteOf(row.note ?? 0, index);
              const competencyPercent = percentOf(note);
              return (
                <article key={competency.id} className={styles.competencyCard}>
                  <div className={styles.competencyHeader}>
                    <h3 className={styles.sectionTitle}>{competency.name}</h3>
                    <Badge size="sm" color="gray">{`Nota ${formatNumber(note)}`}</Badge>
                    <Badge size="sm" color="gray">
                      {formatPercent(competencyPercent)}
                    </Badge>
                    <ScaleTag label={scaleOf(competencyPercent)} />
                  </div>
                  <Table
                    size="sm"
                    columns={[
                      { key: 'title', header: 'Comportamento', render: (behavior) => behavior.title },
                      {
                        key: 'note',
                        header: 'Nota',
                        align: 'right',
                        render: (behavior) => (
                          <span className={styles.num}>{formatNumber(Math.min(5, behavior.note))}</span>
                        ),
                      },
                      {
                        key: 'percent',
                        header: 'Percentual',
                        align: 'right',
                        render: (behavior) => formatPercent(percentOf(Math.min(5, behavior.note))),
                      },
                      {
                        key: 'scale',
                        header: 'Escala',
                        render: (behavior) => <ScaleTag label={scaleOf(percentOf(Math.min(5, behavior.note)))} />,
                      },
                    ]}
                    data={competency.behaviors.map((behavior) => ({
                      ...behavior,
                      note: behavior.note + (note - 3.5) / 3,
                    }))}
                    rowKey="id"
                  />
                </article>
              );
            })
          )}
        </div>
      )}
    </Sheet>
  );
}

/** Grupo do Progresso agrupado · lista nominal das avaliações do grupo. */
function ProgressGroupDrill({
  group,
  grouping,
  onClose,
}: {
  group: ProgressGroup | null;
  grouping: ProgressGrouping;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const pageData = paginate(group?.rows ?? [], page);
  return (
    <Sheet
      open={group !== null}
      onClose={() => {
        setPage(1);
        onClose();
      }}
      size="2xl"
      title={group?.label}
      description={group ? `${group.total} avaliações` : undefined}
    >
      {group && (
        <div className={styles.drill}>
          <div className={styles.stats}>
            <Stat label="Avaliações" value={String(group.total)} />
            {grouping === 'step' ? (
              <Stat label="Progresso" value={`${group.percent}%`} />
            ) : (
              <Stat label="% do ciclo" value={formatPercent(group.percent)} />
            )}
            {grouping !== 'status' && (
              <>
                <Stat label="Não iniciadas" value={String(group.notStarted)} />
                <Stat label="Em progresso" value={String(group.inProgress)} />
                <Stat label="Finalizadas" value={String(group.finished)} />
              </>
            )}
          </div>
          <Table
            size="sm"
            columns={[
              { key: 'evaluated', header: 'Avaliado', render: (row) => <PersonCell person={row.evaluated} /> },
              { key: 'evaluator', header: 'Avaliador', render: (row) => <PersonCell person={row.evaluator} /> },
              {
                key: 'step',
                header: 'Etapa',
                render: (row) => <StepPill name={row.step.name} color={row.step.color} />,
              },
              { key: 'status', header: 'Situação', render: (row) => <StatusTag status={row.status} /> },
            ]}
            data={pageData.rows}
            rowKey="id"
            empty={<EmptyState icon={<Icon name="search-lg" size={24} />} title="Nenhuma avaliação neste grupo." />}
            pagination={
              <ReportPagination
                total={group.rows.length}
                page={pageData.page}
                totalPages={pageData.totalPages}
                onPageChange={setPage}
              />
            }
          />
        </div>
      )}
    </Sheet>
  );
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span className={styles.statValue}>{value}</span>
    </div>
  );
}
