import type {
  CalibrationRow,
  EvaluationDashboardData,
  EvaluatorProgress,
  PendingActionRow,
  ScopeSummary,
  TeamPendingRow,
  TrendBucket,
} from '../../performance/data/dashboard';
import { CALIBRATION_BANDS } from '../../performance/data/dashboard';
import type { ViewerIds } from '../../performance/rules/dashboard';
import type { Employee, MassEvaluation, Relationship } from '../types';
import { answersOf } from './answering';
import { pairStatus, type ProgressStatus } from './metrics';
import { evaluatedScore, pairResult, type Score } from './scoring';

/* Adaptador da Massa para o contrato do dashboard único de Desempenho
   (`performance/data/dashboard.ts`) · TS puro.

   Unidade de contagem igual à da Formal: avaliação = par avaliador → avaliado.
   A Massa não tem etapas nem desligamento, então esses blocos saem pelas
   `capabilities`. */

type Find = (id: string) => Employee | undefined;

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

/** Percentual médio · média da Porcentagem final dos avaliados (a "Média da Empresa" da produção). */
function summaryOf(evaluation: MassEvaluation, pairs: readonly Pair[]): ScopeSummary {
  const evaluated = [...new Set(pairs.map((pair) => pair.evaluatedId))];
  const scores = evaluated
    .map((id) => evaluatedScore(evaluation, id))
    .filter((score): score is Score => score !== null)
    .map((score) => score.percentage);
  return {
    evaluatedCount: evaluated.length,
    averagePercent: mean(scores),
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

/** Faixa do Mapa de notas · `CALIBRATION_BANDS` vai de 0-20% a 81-100%. */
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

/** Dados da Avaliação em Massa no formato do dashboard único. */
export function massDashboardData(
  evaluation: MassEvaluation,
  employees: readonly Employee[],
  viewerIds: ViewerIds,
  today: string,
): EvaluationDashboardData {
  const find: Find = (id) => employees.find((employee) => employee.id === id);
  const pairs: Pair[] = evaluation.relationships.map((relationship) => ({
    ...relationship,
    status: pairStatus(evaluation, relationship.evaluatorId, relationship.evaluatedId),
  }));

  const managerOf = (id: string) => find(id)?.leaderId ?? null;
  const mine = pairs.filter((pair) => pair.evaluatorId === viewerIds.leader);
  const team = pairs.filter((pair) => managerOf(pair.evaluatorId) === viewerIds.leader);

  return {
    startDate: evaluation.startDate,
    endDate: evaluation.endDate,
    capabilities: { steps: false, terminated: false },
    evaluators: evaluatorRows(pairs, employees, find),
    scopes: {
      admin: summaryOf(evaluation, pairs),
      leader: summaryOf(evaluation, [...mine, ...team]),
      collaborator: summaryOf(evaluation, pairs.filter((pair) => pair.evaluatorId === viewerIds.collaborator)),
    },
    leaderScopes: { mine: summaryOf(evaluation, mine), team: summaryOf(evaluation, team) },
    trend: trendOf(evaluation, pairs, today),
    pending: {
      leader: pendingRows(evaluation, pairs, viewerIds.leader, find),
      collaborator: pendingRows(evaluation, pairs, viewerIds.collaborator, find),
    },
    team: teamRows(pairs, viewerIds.leader, employees),
    calibration: calibrationOf(evaluation, pairs, find),
    terminated: { evaluators: [], evaluated: [] },
  };
}
