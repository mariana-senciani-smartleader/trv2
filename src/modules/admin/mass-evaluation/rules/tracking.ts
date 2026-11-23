import type { Employee, EvaluatorAnswers, ExtraPeriod, MassEvaluation } from '../types';
import { answersOf, upsertAnswers } from './answering';
import type { StructureField } from './automation';
import { dateToIso, isoToDate } from './format';
import { evaluatorIds, evaluatorStatus, pairStatus, type ProgressStatus } from './metrics';
import { evaluatedScore, scaleForPercentage, type Score } from './scoring';

/* Acompanhamento · operações e leituras em TS puro. */

/* ---------- Ações do admin ---------- */

function clearEvaluated(answers: EvaluatorAnswers, evaluatedId: string): EvaluatorAnswers {
  const allocations: EvaluatorAnswers['allocations'] = {};
  for (const [step, row] of Object.entries(answers.allocations)) {
    allocations[step] = Object.fromEntries(Object.entries(row).filter(([id]) => id !== evaluatedId));
  }
  return { ...answers, allocations, finishedAt: null };
}

/** "Reiniciar Avaliação" · zera o que um avaliador respondeu sobre um avaliado. */
export function restartPair(evaluation: MassEvaluation, evaluatorId: string, evaluatedId: string): MassEvaluation {
  return upsertAnswers(evaluation, clearEvaluated(answersOf(evaluation, evaluatorId), evaluatedId));
}

/** "Reiniciar Avaliações" · zera tudo de um avaliador. */
export function restartEvaluator(evaluation: MassEvaluation, evaluatorId: string): MassEvaluation {
  return { ...evaluation, answers: evaluation.answers.filter((a) => a.evaluatorId !== evaluatorId) };
}

export type TransferError = 'same-as-evaluated' | 'same-as-evaluator' | 'already-evaluating';

export function transferError(
  evaluation: MassEvaluation,
  evaluatorId: string,
  evaluatedId: string,
  newEvaluatorId: string,
): TransferError | null {
  if (newEvaluatorId === evaluatedId) return 'same-as-evaluated';
  if (newEvaluatorId === evaluatorId) return 'same-as-evaluator';
  if (evaluation.relationships.some((r) => r.evaluatorId === newEvaluatorId && r.evaluatedId === evaluatedId)) {
    return 'already-evaluating';
  }
  return null;
}

/** Passa o par para outro avaliador · o progresso do antigo sobre esse avaliado se perde. */
export function transferPair(
  evaluation: MassEvaluation,
  evaluatorId: string,
  evaluatedId: string,
  newEvaluatorId: string,
): MassEvaluation {
  const cleared = restartPair(evaluation, evaluatorId, evaluatedId);
  /* Quem recebe ganha pendência nova · se já tinha finalizado, reabre. */
  const receiver = answersOf(cleared, newEvaluatorId);
  const reopened = receiver.finishedAt ? upsertAnswers(cleared, { ...receiver, finishedAt: null }) : cleared;
  return {
    ...reopened,
    relationships: reopened.relationships.map((r) =>
      r.evaluatorId === evaluatorId && r.evaluatedId === evaluatedId ? { ...r, evaluatorId: newEvaluatorId } : r,
    ),
  };
}

export function changePairGroup(
  evaluation: MassEvaluation,
  evaluatorId: string,
  evaluatedId: string,
  groupId: string,
): MassEvaluation {
  return {
    ...evaluation,
    relationships: evaluation.relationships.map((r) =>
      r.evaluatorId === evaluatorId && r.evaluatedId === evaluatedId ? { ...r, groupId } : r,
    ),
  };
}

const EXTRA_PERIOD_WINDOW_DAYS = 7;

/** Produção: só a partir de 7 dias antes do término (inclusive depois dele). */
export function canSetExtraPeriod(evaluation: MassEvaluation, today: Date = new Date()): boolean {
  const end = isoToDate(evaluation.endDate);
  if (!end) return false;
  const opens = new Date(end);
  opens.setDate(opens.getDate() - EXTRA_PERIOD_WINDOW_DAYS);
  return today >= opens;
}

export function setExtraPeriod(evaluation: MassEvaluation, evaluatorId: string, period: ExtraPeriod | null): MassEvaluation {
  const rest = Object.fromEntries(Object.entries(evaluation.extraPeriods).filter(([id]) => id !== evaluatorId));
  return { ...evaluation, extraPeriods: period ? { ...rest, [evaluatorId]: period } : rest };
}

/* ---------- Recorte por perfil ---------- */

function subtreeOf(leaderId: string, employees: Employee[]): Set<string> {
  const ids = new Set<string>();
  const walk = (id: string) => {
    for (const e of employees) {
      if (e.leaderId === id && !ids.has(e.id)) {
        ids.add(e.id);
        walk(e.id);
      }
    }
  };
  walk(leaderId);
  return ids;
}

/** O que cada perfil enxerga · o admin vê tudo; o líder, a linha hierárquica e o que ele avaliou; o colaborador, só o próprio. */
export function scopeFor(
  evaluation: MassEvaluation,
  viewer: { manager: boolean; employeeId: string },
  employees: Employee[],
): MassEvaluation {
  if (viewer.manager) return evaluation;
  const team = subtreeOf(viewer.employeeId, employees);
  const visible = evaluation.relationships.filter(
    (r) =>
      r.evaluatorId === viewer.employeeId ||
      r.evaluatedId === viewer.employeeId ||
      (evaluation.visibility.leaderCanViewHierarchy && team.has(r.evaluatedId)),
  );
  return { ...evaluation, relationships: visible };
}

/* ---------- Filtros do dashboard ---------- */

export type DashboardFilterKey = StructureField | 'leaders' | 'evaluators';

export type DashboardFilters = Record<DashboardFilterKey, string[]>;

export function emptyDashboardFilters(): DashboardFilters {
  return {
    jobRole: [],
    department: [],
    unit: [],
    regional: [],
    board: [],
    jobLevel: [],
    leaders: [],
    evaluators: [],
  };
}

export function filterCount(filters: DashboardFilters): number {
  return Object.values(filters).reduce((sum, list) => sum + list.length, 0);
}

const FILTER_NAMES: Record<DashboardFilterKey, [singular: string, plural: string]> = {
  jobRole: ['Cargo', 'Cargos'],
  department: ['Área', 'Áreas'],
  unit: ['Unidade', 'Unidades'],
  regional: ['Regional', 'Regionais'],
  board: ['Diretoria', 'Diretorias'],
  jobLevel: ['Nível de cargo', 'Níveis de cargo'],
  leaders: ['Líder', 'Líderes'],
  evaluators: ['Avaliador', 'Avaliadores'],
};

/** "Área: Produção · Cargos: Analista, Gerente" · nome do segmento no Comparativo (US-06). `null` sem filtro. */
export function describeFilters(filters: DashboardFilters, find: (id: string) => Employee | undefined): string | null {
  const people = new Set<DashboardFilterKey>(['leaders', 'evaluators']);
  const parts = (Object.keys(FILTER_NAMES) as DashboardFilterKey[]).flatMap((key) => {
    const values = filters[key];
    if (values.length === 0) return [];
    const names = people.has(key) ? values.map((id) => find(id)?.name ?? id) : values;
    const [singular, plural] = FILTER_NAMES[key];
    return [`${names.length === 1 ? singular : plural}: ${names.join(', ')}`];
  });
  return parts.length > 0 ? parts.join(' · ') : null;
}

/** Aplica os filtros às relações · estrutura e líder olham o avaliado; "Avaliadores" olha o avaliador. */
export function applyFilters(
  evaluation: MassEvaluation,
  filters: DashboardFilters,
  find: (id: string) => Employee | undefined,
): MassEvaluation {
  const structure: StructureField[] = ['jobRole', 'department', 'unit', 'regional', 'board', 'jobLevel'];
  const relationships = evaluation.relationships.filter((r) => {
    const evaluated = find(r.evaluatedId);
    if (!evaluated) return false;
    for (const field of structure) {
      const selected = filters[field];
      if (selected.length > 0 && !selected.includes(evaluated[field] ?? '')) return false;
    }
    if (filters.leaders.length > 0 && !filters.leaders.includes(evaluated.leaderId ?? '')) return false;
    if (filters.evaluators.length > 0 && !filters.evaluators.includes(r.evaluatorId)) return false;
    return true;
  });
  return { ...evaluation, relationships };
}

/* ---------- Evolução ---------- */

export interface EvolutionPoint {
  date: string;
  /** Acumulado de (finalizados + em progresso) dentro da janela. */
  evolution: number;
  /** Avaliadores que começaram no período e seguem em andamento. */
  inProgress: number;
  /** Avaliadores que finalizaram no período. */
  finished: number;
}

/** Série da produção (`ChartStatsService`, `reports/progress`): últimos N dias
    até hoje (padrão 15), contagem por dia e acumulado só dentro da janela.
    Por mês, o mesmo agrupado por mês desde o início da avaliação. */
export function evolutionSeries(
  evaluation: MassEvaluation,
  by: 'day' | 'month',
  lastDays: number,
  today: Date = new Date(),
): EvolutionPoint[] {
  const answers = evaluatorIds(evaluation).map((id) => answersOf(evaluation, id));
  const keyOf = (iso: string) => (by === 'month' ? iso.slice(0, 7) : iso.slice(0, 10));

  const buckets: string[] = [];
  if (by === 'month') {
    const start = isoToDate(evaluation.startDate);
    if (!start) return [];
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= today) {
      buckets.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}`);
      cursor.setMonth(cursor.getMonth() + 1);
    }
  } else {
    for (let i = lastDays - 1; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      buckets.push(dateToIso(d) ?? '');
    }
  }

  let running = 0;
  return buckets.map((bucket) => {
    const finished = answers.filter((a) => a.finishedAt && keyOf(a.finishedAt) === bucket).length;
    const inProgress = answers.filter((a) => !a.finishedAt && a.startedAt && keyOf(a.startedAt) === bucket).length;
    running += finished + inProgress;
    return { date: bucket, evolution: running, inProgress, finished };
  });
}

/* ---------- Progresso por ---------- */

export interface LeaderProgressRow {
  evaluator: Employee;
  leader: Employee | undefined;
  totalEvaluated: number;
  status: ProgressStatus;
  /** AVG(final_results.average_note) dos avaliados dele. */
  averageNote: number | null;
  /** AVG(final_results.final_percentage) dos avaliados dele. */
  averagePercentage: number | null;
}

/** Tabela "Líder" (`reports/progress/by/leader`) · uma linha por avaliador. */
export function progressByLeader(evaluation: MassEvaluation, find: (id: string) => Employee | undefined): LeaderProgressRow[] {
  return evaluatorIds(evaluation)
    .map((id) => find(id))
    .filter((e): e is Employee => e !== undefined)
    .map((evaluator) => {
      const mine = evaluation.relationships.filter((r) => r.evaluatorId === evaluator.id);
      const scores = mine.map((r) => evaluatedScore(evaluation, r.evaluatedId)).filter((s): s is Score => s !== null);
      const mean = (pick: (s: Score) => number) =>
        scores.length ? scores.reduce((acc, s) => acc + pick(s), 0) / scores.length : null;
      return {
        evaluator,
        leader: evaluator.leaderId ? find(evaluator.leaderId) : undefined,
        totalEvaluated: mine.length,
        status: evaluatorStatus(evaluation, evaluator.id),
        averageNote: mean((s) => s.average),
        averagePercentage: mean((s) => s.percentage),
      };
    })
    .sort((a, b) => a.evaluator.name.localeCompare(b.evaluator.name, 'pt-BR'));
}

export interface GroupProgressRow {
  key: string;
  label: string;
  engagement: number;
  totalEvaluated: number;
  done: number;
  total: number;
  /** AVG(final_note) · média por linha de par, então pesa pelo número de avaliadores. */
  note: number | null;
  /** AVG(final_percentage), idem. */
  percentage: number | null;
  scaleName: string | null;
  evaluatedIds: string[];
}

/** Tabelas por estrutura (`reports/progress/by/{campo}`) · agrupam pelo campo do avaliado.
    Diferença proposital: a produção rotula a escala comparando a nota (1 a 4)
    com faixas em %, e mistura unidades no engajamento; aqui a escala sai do
    percentual e o engajamento é pares finalizados ÷ pares. */
export function progressByField(
  evaluation: MassEvaluation,
  field: StructureField,
  find: (id: string) => Employee | undefined,
): GroupProgressRow[] {
  const groups = new Map<string, string[]>();
  for (const r of evaluation.relationships) {
    const evaluated = find(r.evaluatedId);
    const key = evaluated?.[field] ?? 'Sem informação';
    const list = groups.get(key) ?? [];
    if (!list.includes(r.evaluatedId)) list.push(r.evaluatedId);
    groups.set(key, list);
  }
  return [...groups.entries()]
    .map(([label, ids]) => {
      const pairs = evaluation.relationships.filter((r) => ids.includes(r.evaluatedId));
      const done = pairs.filter((r) => pairStatus(evaluation, r.evaluatorId, r.evaluatedId) === 'finished').length;
      const perPair = pairs.map((r) => evaluatedScore(evaluation, r.evaluatedId)).filter((s): s is Score => s !== null);
      const note = perPair.length ? perPair.reduce((acc, s) => acc + s.final, 0) / perPair.length : null;
      const percentage = perPair.length ? perPair.reduce((acc, s) => acc + s.percentage, 0) / perPair.length : null;
      return {
        key: label,
        label,
        engagement: pairs.length ? Math.round((done / pairs.length) * 100) : 0,
        totalEvaluated: ids.length,
        done,
        total: pairs.length,
        note,
        percentage,
        scaleName: percentage === null ? null : (scaleForPercentage(evaluation, percentage)?.name ?? null),
        evaluatedIds: ids,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}
