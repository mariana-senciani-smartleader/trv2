import type {
  CalibrationRow,
  CycleSnapshot,
  EvaluationDashboardData,
  HistoryCycle,
  EvaluatorProgress,
  PendingActionRow,
  ScopeSummary,
  ComparisonDimension,
  SegmentComparison,
  SegmentDimension,
  SegmentGroupResult,
  TeamPendingRow,
  TrendBucket,
} from '../../performance/data/dashboard';
import { CALIBRATION_BANDS, MIN_GROUP_SIZE } from '../../performance/data/dashboard';
import { hideResults, isTooSmall } from '../../performance/rules/anonymity';
import type { ViewerIds } from '../../performance/rules/dashboard';
import type { DashboardCapabilities } from '../../performance/rules/dashboard-visibility';
import type { Employee, MassEvaluation, Relationship } from '../types';
import { answersOf } from './answering';
import { pairStatus, type ProgressStatus } from './metrics';
import { entityScore, evaluatedScore, pairResult, type Score } from './scoring';

/* Adaptador da Massa para o contrato do dashboard único de Desempenho
   (`performance/data/dashboard.ts`) · TS puro.

   Unidade de contagem igual à da Formal: avaliação = par avaliador → avaliado.
   A Massa não tem etapas nem desligamento, então esses blocos saem pelas
   `capabilities`. */

type Find = (id: string) => Employee | undefined;

/**
 * A Massa tem uma etapa só e não registra desligamento · Progresso por etapa e
 * Desligados não existem. O colaborador não vê a dashboard, mas tem a aba Avaliado,
 * então só a Aba Avaliado aparece no controle para ele.
 */
export const MASS_CAPABILITIES: DashboardCapabilities = {
  steps: false,
  terminated: false,
  segments: true,
  evaluatedTab: true,
  dashboardProfiles: ['admin', 'leader'],
};

interface Pair extends Relationship {
  status: ProgressStatus;
}

const DAY_MS = 86_400_000;

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function toUtcDay(iso: string): number {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

function mean(values: readonly number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

/**
 * Resultados do recorte (US-03) · por avaliado, com todos os avaliadores dele.
 * - Percentual médio: média da Porcentagem final dos avaliados (a "Média da Empresa" da produção).
 * - Competências e comportamental: média do resultado de cada competência e de cada
 *   comportamento (`entityScore`, o `UpdateCompetencySummariesJob` da produção).
 */
function resultsOf(evaluation: MassEvaluation, evaluated: readonly string[]) {
  const ids = new Set(evaluated);
  const scoped = { ...evaluation, relationships: evaluation.relationships.filter((r) => ids.has(r.evaluatedId)) };
  const percentOfEntity = (score: Score | null) => score?.percentage ?? null;
  const present = (values: (number | null)[]) => values.filter((value): value is number => value !== null);
  const scores = evaluated
    .map((id) => evaluatedScore(evaluation, id))
    .filter((score): score is Score => score !== null);
  /* Anonimização (US-05) em todo recorte · perfil, filtro e ciclo comparado. Conta
     quem tem resultado, não quem está no recorte: 5 avaliados com 1 nota ainda
     mostrariam a nota dessa pessoa. */
  if (isTooSmall(scores.length)) return { averagePercent: null, competencePercent: null, behaviorPercent: null };
  return {
    averagePercent: mean(scores.map((score) => score.percentage)),
    competencePercent: mean(present(evaluation.competences.map((c) => percentOfEntity(entityScore(scoped, c))))),
    behaviorPercent: mean(
      present(evaluation.competences.flatMap((c) => c.behaviors.map((b) => percentOfEntity(entityScore(scoped, c, b.id))))),
    ),
  };
}

function summaryOf(evaluation: MassEvaluation, pairs: readonly Pair[]): ScopeSummary {
  const evaluated = [...new Set(pairs.map((pair) => pair.evaluatedId))];
  return {
    evaluatedCount: evaluated.length,
    ...resultsOf(evaluation, evaluated),
    steps: [
      {
        id: 'evaluation',
        name: 'Avaliação',
        expected: pairs.length,
        completed: pairs.filter((pair) => pair.status === 'finished').length,
      },
    ],
  };
}

/**
 * Ponto do ciclo anterior equivalente a hoje no atual · mesma fração do prazo
 * decorrida. `null` quando o atual já encerrou ou não tem prazo: aí vale o final.
 */
function equivalentDay(current: MassEvaluation, previous: MassEvaluation, today: string): number | null {
  if (!current.endDate || !previous.endDate) return null;
  const start = toUtcDay(current.startDate);
  const end = toUtcDay(current.endDate);
  const now = toUtcDay(today);
  if (now >= end || end <= start) return null;
  const fraction = Math.max(0, (now - start) / (end - start));
  const previousStart = toUtcDay(previous.startDate);
  return previousStart + fraction * (toUtcDay(previous.endDate) - previousStart);
}

/**
 * Indicadores do ciclo anterior. O engajamento conta só o que tinha finalizado até
 * `cutoff` (o mesmo ponto do prazo), senão um ciclo em andamento sempre "cai"
 * contra um encerrado. Os resultados são os finais.
 */
function snapshotOf(evaluation: MassEvaluation, pairs: readonly Pair[], cutoff: number | null): CycleSnapshot {
  const finished = pairs.filter((pair) => {
    if (pair.status !== 'finished') return false;
    if (cutoff === null) return true;
    const day = finishedDay(evaluation, pair);
    return day !== null && day <= cutoff;
  }).length;
  return {
    finishedPercent: pairs.length > 0 ? (finished / pairs.length) * 100 : null,
    ...resultsOf(evaluation, [...new Set(pairs.map((pair) => pair.evaluatedId))]),
  };
}

/** Pares com status e os recortes de cada perfil · o gestor é ele e a equipe direta. */
function pairsOf(evaluation: MassEvaluation, viewerIds: ViewerIds, find: Find) {
  const all: Pair[] = evaluation.relationships.map((relationship) => ({
    ...relationship,
    status: pairStatus(evaluation, relationship.evaluatorId, relationship.evaluatedId),
  }));
  const mine = all.filter((pair) => pair.evaluatorId === viewerIds.leader);
  const team = all.filter((pair) => find(pair.evaluatorId)?.leaderId === viewerIds.leader);
  const collaborator = all.filter((pair) => pair.evaluatorId === viewerIds.collaborator);
  return { all, mine, team, leader: [...mine, ...team], collaborator };
}

/** Avaliação encerrada · concluída ou arquivada (o "finalizado" das HUs). */
function isFinished(evaluation: MassEvaluation): boolean {
  return evaluation.status === 'completed' || evaluation.status === 'archived';
}

/**
 * Ciclos finalizados para o Histórico (US-08/09): as outras avaliações em massa
 * encerradas que terminaram antes do início desta, da mais recente à mais antiga.
 * Ciclo posterior não entra · ao abrir uma avaliação já encerrada, o histórico
 * olha para trás, como a variação dos cards.
 */
export function finishedCyclesOf(evaluation: MassEvaluation, all: readonly MassEvaluation[]): MassEvaluation[] {
  return all
    .filter(
      (other) =>
        other.id !== evaluation.id &&
        isFinished(other) &&
        other.endDate !== null &&
        other.endDate < evaluation.startDate,
    )
    .sort((a, b) => (b.endDate ?? '').localeCompare(a.endDate ?? ''));
}

/**
 * Ciclo anterior (US-06): o finalizado mais recente antes desta · o mesmo que o
 * Histórico marca por padrão.
 */
export function previousCycleOf(evaluation: MassEvaluation, all: readonly MassEvaluation[]): MassEvaluation | null {
  return finishedCyclesOf(evaluation, all)[0] ?? null;
}

function evaluatorRows(pairs: readonly Pair[], employees: readonly Employee[], find: Find): EvaluatorProgress[] {
  const ids = [...new Set(pairs.map((pair) => pair.evaluatorId))];
  return ids
    .map((id) => find(id))
    .filter((employee): employee is Employee => employee !== undefined)
    .map((employee) => {
      const mine = pairs.filter((pair) => pair.evaluatorId === employee.id);
      return {
        id: employee.id,
        name: employee.name,
        jobRole: employee.jobRole,
        area: employee.department,
        unit: employee.unit ?? 'Sem informação',
        board: employee.board,
        region: employee.regional,
        jobLevel: employee.jobLevel,
        isLeader: employees.some((other) => other.leaderId === employee.id),
        managerId: employee.leaderId,
        managerName: employee.leaderId === null ? undefined : find(employee.leaderId)?.name,
        assigned: mine.length,
        finished: mine.filter((pair) => pair.status === 'finished').length,
        inProgress: mine.filter((pair) => pair.status === 'in-progress').length,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

/** Data em que o par finalizou · na Massa o avaliador finaliza todos de uma vez. */
function finishedDay(evaluation: MassEvaluation, pair: Pair): number | null {
  if (pair.status !== 'finished') return null;
  const finishedAt = answersOf(evaluation, pair.evaluatorId).finishedAt;
  return finishedAt ? toUtcDay(finishedAt) : null;
}

/** Ritmo do ciclo · finalizadas acumuladas por semana (a partir do início) e por mês. */
function trendOf(evaluation: MassEvaluation, pairs: readonly Pair[], today: string): EvaluationDashboardData['trend'] {
  const start = toUtcDay(evaluation.startDate);
  const end = Math.min(toUtcDay(today), evaluation.endDate ? toUtcDay(evaluation.endDate) : Infinity);
  const days = pairs.map((pair) => finishedDay(evaluation, pair)).filter((day): day is number => day !== null);
  const total = pairs.length;

  function buckets(edges: { label: string; last: number }[]): TrendBucket[] {
    let previous = 0;
    return edges.map(({ label, last }) => {
      const cumulative = days.filter((day) => day <= last).length;
      const bucket = { label, cumulativePercent: percentOf(cumulative, total), cumulative, added: cumulative - previous };
      previous = cumulative;
      return bucket;
    });
  }

  const weeks: { label: string; last: number }[] = [];
  for (let cursor = start; cursor <= end; cursor += 7 * DAY_MS) {
    const date = new Date(cursor);
    const label = `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    weeks.push({ label, last: cursor + 6 * DAY_MS });
  }

  const months: { label: string; last: number }[] = [];
  const first = new Date(start);
  for (let offset = 0; Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + offset, 1) <= end; offset += 1) {
    const month = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + offset, 1));
    months.push({
      label: `${MONTHS[month.getUTCMonth()]}/${String(month.getUTCFullYear()).slice(2)}`,
      last: Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
    });
  }

  return { week: buckets(weeks), month: buckets(months) };
}

const STAGE: Record<ProgressStatus, Pick<PendingActionRow, 'stage' | 'stageTone' | 'action'>> = {
  'not-started': { stage: 'Não iniciada', stageTone: 'gray', action: 'start' },
  'in-progress': { stage: 'Em progresso', stageTone: 'brand', action: 'continue' },
  finished: { stage: 'Finalizada', stageTone: 'success', action: 'done' },
};

function pendingRows(evaluation: MassEvaluation, pairs: readonly Pair[], evaluatorId: string, find: Find): PendingActionRow[] {
  const closed = evaluation.status !== 'released';
  return pairs
    .filter((pair) => pair.evaluatorId === evaluatorId)
    .flatMap((pair) => {
      const evaluated = find(pair.evaluatedId);
      if (!evaluated) return [];
      const group = evaluation.groups.find((item) => item.id === pair.groupId);
      return [
        {
          id: `${pair.evaluatorId}:${pair.evaluatedId}`,
          name: evaluated.name,
          jobRole: evaluated.jobRole,
          relation: group?.name ?? 'Sem grupo',
          ...STAGE[pair.status],
          blockedReason: closed && pair.status !== 'finished' ? 'Avaliação encerrada' : undefined,
        },
      ];
    });
}

function teamRows(pairs: readonly Pair[], leaderId: string, employees: readonly Employee[]): TeamPendingRow[] {
  return employees
    .filter((employee) => employee.leaderId === leaderId)
    .flatMap((employee) => {
      const mine = pairs.filter((pair) => pair.evaluatorId === employee.id);
      if (mine.length === 0) return [];
      return [
        {
          id: employee.id,
          name: employee.name,
          jobRole: employee.jobRole,
          done: mine.filter((pair) => pair.status === 'finished').length,
          total: mine.length,
        },
      ];
    });
}

/** Faixa do Mapa de notas · `CALIBRATION_BANDS` vai de 0–20% a 80–100%. */
function bandIndex(percentage: number): number {
  const index = Math.ceil(percentage / 20) - 1;
  return Math.min(CALIBRATION_BANDS.length - 1, Math.max(0, index));
}

/** Mapa de notas · percentual de cada par finalizado, por avaliador. */
function calibrationOf(evaluation: MassEvaluation, pairs: readonly Pair[], find: Find): EvaluationDashboardData['calibration'] {
  const given = new Map<string, number[]>();
  for (const pair of pairs) {
    if (pair.status !== 'finished') continue;
    const result = pairResult(evaluation, pair.evaluatorId, pair.evaluatedId);
    if (!result) continue;
    given.set(pair.evaluatorId, [...(given.get(pair.evaluatorId) ?? []), result.percentage]);
  }
  const rows: CalibrationRow[] = [...given.entries()].flatMap(([id, percentages]) => {
    const evaluator = find(id);
    if (!evaluator) return [];
    const bands = CALIBRATION_BANDS.map(() => 0);
    for (const percentage of percentages) bands[bandIndex(percentage)] += 1;
    return [{ id, name: evaluator.name, bands, givenAverage: mean(percentages) ?? 0 }];
  });
  return { cycleAverage: mean([...given.values()].flat()) ?? 0, rows };
}

/** Campo do `Employee` de cada dimensão do Comparativo entre segmentos. */
const SEGMENT_FIELDS: Record<SegmentDimension, 'jobRole' | 'department' | 'unit' | 'board'> = {
  jobRole: 'jobRole',
  area: 'department',
  unit: 'unit',
  board: 'board',
};

/** Média da Porcentagem final de um conjunto de avaliados · a mesma do Percentual médio. */
function averageOf(evaluation: MassEvaluation, evaluated: readonly string[]): number | null {
  return resultsOf(evaluation, evaluated).averagePercent;
}

/**
 * Comparativo entre segmentos (US-06). O segmento é a avaliação filtrada; a empresa
 * e as dimensões são calculadas sobre a avaliação inteira (`full`), senão a
 * referência encolheria junto com o filtro.
 */
function segmentComparisonOf(
  filtered: MassEvaluation,
  full: MassEvaluation,
  label: string | null,
  find: Find,
): SegmentComparison {
  const everyone = [...new Set(full.relationships.map((r) => r.evaluatedId))];
  const segment = [...new Set(filtered.relationships.map((r) => r.evaluatedId))];
  const valueOf = (id: string, dimension: SegmentDimension) => find(id)?.[SEGMENT_FIELDS[dimension]] ?? 'Sem informação';
  const dimensions = (Object.keys(SEGMENT_FIELDS) as SegmentDimension[]).map((dimension) => {
    const groups = [...new Set(segment.map((id) => valueOf(id, dimension)))];
    const group = groups.length === 1 ? groups[0] : null;
    return {
      dimension,
      group,
      groupCount: groups.length,
      averagePercent: (() => {
        if (group === null) return null;
        const members = everyone.filter((id) => valueOf(id, dimension) === group);
        /* Grupo da empresa com menos de 3 avaliados também não mostra média (US-05). */
        return members.length < MIN_GROUP_SIZE ? null : averageOf(full, members);
      })(),
    };
  });
  const groupOf: Record<ComparisonDimension, (id: string) => string> = {
    area: (id) => valueOf(id, 'area'),
    jobRole: (id) => valueOf(id, 'jobRole'),
    unit: (id) => valueOf(id, 'unit'),
    board: (id) => valueOf(id, 'board'),
    regional: (id) => find(id)?.regional ?? 'Sem informação',
    leader: (id) => {
      const leaderId = find(id)?.leaderId;
      return (leaderId && find(leaderId)?.name) || 'Sem líder';
    },
  };
  /* Grupos dentro do recorte · a média de cada um é a dos avaliados dele no recorte. */
  const groupsBy = (dimension: ComparisonDimension): SegmentGroupResult[] => {
    const members = new Map<string, string[]>();
    for (const id of segment) {
      const group = groupOf[dimension](id);
      members.set(group, [...(members.get(group) ?? []), id]);
    }
    return [...members].map(([group, ids]) => ({
      group,
      count: ids.length,
      averagePercent: ids.length < MIN_GROUP_SIZE ? null : averageOf(full, ids),
    }));
  };
  const groups: Record<ComparisonDimension, SegmentGroupResult[]> = {
    area: groupsBy('area'),
    jobRole: groupsBy('jobRole'),
    unit: groupsBy('unit'),
    board: groupsBy('board'),
    regional: groupsBy('regional'),
    leader: groupsBy('leader'),
  };
  return {
    segmentLabel: label,
    segmentPercent: averageOf(full, segment),
    segmentCount: segment.length,
    companyPercent: averageOf(full, everyone),
    dimensions,
    groups,
  };
}

/** Ciclo no Histórico · indicadores finais (no atual, os de agora) por recorte. */
function historyCycleOf(evaluation: MassEvaluation, viewerIds: ViewerIds, find: Find): HistoryCycle {
  const pairs = pairsOf(evaluation, viewerIds, find);
  return {
    id: evaluation.id,
    name: evaluation.name,
    startDate: evaluation.startDate,
    endDate: evaluation.endDate,
    scopes: {
      admin: snapshotOf(evaluation, pairs.all, null),
      leader: snapshotOf(evaluation, pairs.leader, null),
      collaborator: snapshotOf(evaluation, pairs.collaborator, null),
    },
    leaderScopes: { mine: snapshotOf(evaluation, pairs.mine, null), team: snapshotOf(evaluation, pairs.team, null) },
  };
}

/** O que a dashboard da Massa compara com o ciclo atual · tudo já com os filtros aplicados. */
export interface MassDashboardContext {
  /** Ciclo anterior (`previousCycleOf`) · variação da US-03. */
  previous?: MassEvaluation | null;
  /** Avaliação sem filtro e a descrição do filtro · base do Comparativo entre segmentos (US-06). */
  segment?: { full: MassEvaluation; label: string | null };
  /** Ciclos finalizados (`finishedCyclesOf`) · Histórico entre ciclos (US-07/08). */
  finished?: readonly MassEvaluation[];
}

/** Dados da Avaliação em Massa no formato do dashboard único. */
export function massDashboardData(
  evaluation: MassEvaluation,
  employees: readonly Employee[],
  viewerIds: ViewerIds,
  today: string,
  { previous = null, segment, finished = [] }: MassDashboardContext = {},
): EvaluationDashboardData {
  const find: Find = (id) => employees.find((employee) => employee.id === id);
  const { all: pairs, mine, team, leader, collaborator } = pairsOf(evaluation, viewerIds, find);
  const before = previous ? pairsOf(previous, viewerIds, find) : null;
  const cutoff = previous ? equivalentDay(evaluation, previous, today) : null;

  const data: EvaluationDashboardData = {
    startDate: evaluation.startDate,
    endDate: evaluation.endDate,
    capabilities: MASS_CAPABILITIES,
    evaluators: evaluatorRows(pairs, employees, find),
    scopes: {
      admin: summaryOf(evaluation, pairs),
      leader: summaryOf(evaluation, leader),
      collaborator: summaryOf(evaluation, collaborator),
    },
    leaderScopes: { mine: summaryOf(evaluation, mine), team: summaryOf(evaluation, team) },
    previousCycle:
      previous && before
        ? {
            name: previous.name,
            endDate: previous.endDate,
            scopes: {
              admin: snapshotOf(previous, before.all, cutoff),
              leader: snapshotOf(previous, before.leader, cutoff),
              collaborator: snapshotOf(previous, before.collaborator, cutoff),
            },
            leaderScopes: { mine: snapshotOf(previous, before.mine, cutoff), team: snapshotOf(previous, before.team, cutoff) },
          }
        : null,
    cycleHistory: {
      current: historyCycleOf(evaluation, viewerIds, find),
      finished: finished.map((cycle) => historyCycleOf(cycle, viewerIds, find)),
    },
    segmentComparison: segmentComparisonOf(
      evaluation,
      segment?.full ?? evaluation,
      segment?.label ?? null,
      find,
    ),
    trend: trendOf(evaluation, pairs, today),
    pending: {
      leader: pendingRows(evaluation, pairs, viewerIds.leader, find),
      collaborator: pendingRows(evaluation, pairs, viewerIds.collaborator, find),
    },
    team: teamRows(pairs, viewerIds.leader, employees),
    calibration: calibrationOf(evaluation, pairs, find),
    terminated: { evaluators: [], evaluated: [] },
  };
  /* Anonimização (US-05) · filtro que deixa menos de 3 avaliados esconde os resultados em todos os blocos. */
  const filtered = segment?.label != null;
  return filtered && isTooSmall(new Set(evaluation.relationships.map((r) => r.evaluatedId)).size)
    ? hideResults(data)
    : data;
}
