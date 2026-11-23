import type { Competence, EvaluatorGroup, MassEvaluation, ScaleLevel } from '../types';
import { answersOf, buildSteps } from './answering';

/* Notas do acompanhamento · réplica do cálculo do BACKEND da produção
   (`Smartleader/api-smartleader`: `ScaleCalculationTrait`,
   `BuildIndividualResultJob`, `GenerateFinalNote`, `UpdateCompetencySummariesJob`).
   Referência em `.nutshell/modules/mass-evaluation-production.md` §7.

   - Percentual de uma resposta = `value` da faixa (já é %).
   - Nota = posição interpolada na escala a partir do percentual (padrão: % ÷ 25).
   - Par (avaliador × avaliado): competência com comportamentos = média
     ponderada dos comportamentos respondidos (peso ausente = 1) e 0% se nenhum
     foi respondido; percentual do par = média das competências (ponderada com
     peso por competência ligado).
   - Grupos: os que responderam são renormalizados para 100%.
   - Nota Final = soma, por grupo, da média dos percentuais ponderados.
   - Média = média simples de todos os pares, sem peso. */

export interface Score {
  /** "Média" · nota média simples dos pares. */
  average: number;
  averagePercentage: number;
  /** "Nota Final" · nota da porcentagem final. */
  final: number;
  /** "Porcentagem" · porcentagem final ponderada pelos grupos. */
  percentage: number;
  scale: ScaleLevel | null;
  /** Algum peso foi redistribuído pela regra proporcional. */
  proportional: boolean;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Faixas em ordem de valor, com a posição (1..n) que vira nota. */
function ranked(evaluation: MassEvaluation): { scale: ScaleLevel; position: number }[] {
  return evaluation.scales
    .map((scale, i) => ({ scale, position: i + 1 }))
    .sort((a, b) => a.scale.value - b.scale.value);
}

/** Percentual → nota (`calculateNoteFromPercentageWithContext`). */
export function noteFromPercentage(evaluation: MassEvaluation, percentage: number): number {
  const scales = ranked(evaluation);
  if (scales.length === 0 || percentage <= 0) return 0;
  const first = scales[0];
  if (percentage < first.scale.value) return round2((percentage / first.scale.value) * first.position);
  const last = scales[scales.length - 1];
  if (percentage >= last.scale.value) return last.position;
  let k = 0;
  while (k + 1 < scales.length && scales[k + 1].scale.value <= percentage) k += 1;
  const lower = scales[k];
  const upper = scales[k + 1];
  const span = upper.scale.value - lower.scale.value;
  if (span === 0) return lower.position;
  return round2(lower.position + ((percentage - lower.scale.value) / span) * (upper.position - lower.position));
}

/** Percentual → faixa (`determineScaleIdFromNoteWithContext`). */
export function scaleForPercentage(evaluation: MassEvaluation, percentage: number): ScaleLevel | null {
  if (evaluation.scales.length === 0) return null;
  if (evaluation.hasScaleRange) {
    const hit = evaluation.scales.find((s) => percentage >= s.min && percentage <= s.max);
    if (hit) return hit;
    return evaluation.scales.reduce((best, s) => {
      const dist = (x: ScaleLevel) => Math.min(Math.abs(percentage - x.min), Math.abs(percentage - x.max));
      return dist(s) < dist(best) ? s : best;
    });
  }
  const scales = ranked(evaluation);
  const reached = scales.filter((s) => percentage >= s.scale.value);
  return (reached[reached.length - 1] ?? scales[0]).scale;
}

function valueOf(evaluation: MassEvaluation, scaleId: string | undefined): number | null {
  if (!scaleId) return null;
  return evaluation.scales.find((s) => s.id === scaleId)?.value ?? null;
}

/** Percentual de uma competência num par · null se não entra no cálculo. */
function competencePercentage(
  evaluation: MassEvaluation,
  competence: Competence,
  allocations: ReturnType<typeof answersOf>['allocations'],
  evaluatedId: string,
): number | null {
  if (competence.behaviors.length === 0) {
    /* Sem comportamentos: só entra se foi respondida. */
    return valueOf(evaluation, allocations[competence.id]?.[evaluatedId]);
  }
  let sum = 0;
  let totalWeight = 0;
  for (const b of competence.behaviors) {
    const value = valueOf(evaluation, allocations[`${competence.id}:${b.id}`]?.[evaluatedId]);
    if (value === null) continue;
    /* Peso desligado vira NULL no backend, e NULL conta como 1. */
    const w = evaluation.isCompetenceWeightEnabled ? b.weight : 1;
    sum += (value * w) / 100;
    totalWeight += w;
  }
  /* Nenhum comportamento respondido: 0% e ainda conta (resposta parcial derruba). */
  if (totalWeight === 0) return 0;
  return totalWeight === 100 ? sum : (sum / totalWeight) * 100;
}

export interface PairResult {
  percentage: number;
  note: number;
  scale: ScaleLevel | null;
}

/** Resultado de um avaliador para um avaliado · null se o par não tem resposta. */
export function pairResult(evaluation: MassEvaluation, evaluatorId: string, evaluatedId: string): PairResult | null {
  const { allocations } = answersOf(evaluation, evaluatorId);
  const answeredAny = buildSteps(evaluation).some((s) => allocations[s.key]?.[evaluatedId]);
  if (!answeredAny) return null;

  const parts: { pct: number; weight: number }[] = [];
  for (const c of evaluation.competences) {
    const pct = competencePercentage(evaluation, c, allocations, evaluatedId);
    if (pct !== null) parts.push({ pct, weight: c.weight });
  }
  if (parts.length === 0) return null;

  let percentage: number;
  if (evaluation.isCompetenceWeightEnabled) {
    const weighted = parts.filter((p) => p.weight > 0);
    const sum = weighted.reduce((acc, p) => acc + (p.pct * p.weight) / 100, 0);
    const totalWeight = weighted.reduce((acc, p) => acc + p.weight, 0);
    percentage = totalWeight === 0 ? 0 : totalWeight !== 100 ? (sum / totalWeight) * 100 : sum;
  } else {
    percentage = parts.reduce((acc, p) => acc + p.pct, 0) / parts.length;
  }
  return {
    percentage,
    note: noteFromPercentage(evaluation, percentage),
    scale: scaleForPercentage(evaluation, percentage),
  };
}

/** Nota que um avaliador deu a um avaliado · atalho usado nas tabelas. */
export function pairNote(evaluation: MassEvaluation, evaluatorId: string, evaluatedId: string): number | null {
  return pairResult(evaluation, evaluatorId, evaluatedId)?.note ?? null;
}

function groupWeight(group: EvaluatorGroup | undefined): number {
  return group && group.isActive ? group.weight : 0;
}

interface WeightedPair {
  evaluatorId: string;
  groupId: string;
  /** Peso do grupo depois da regra proporcional. */
  adjustedWeight: number;
  proportional: boolean;
}

/** Regra proporcional (`recalculateAllEvaluatorWeightedFields`). */
function adjustedWeights(evaluation: MassEvaluation, evaluatedId: string): WeightedPair[] {
  const pairs = evaluation.relationships.filter((r) => r.evaluatedId === evaluatedId);
  const sumActive = evaluation.groups.filter((g) => g.isActive && g.weight > 0).reduce((acc, g) => acc + g.weight, 0);

  /* "Grupo respondeu" = algum avaliador desse grupo, para este avaliado, tem
     qualquer resposta na avaliação (não necessariamente sobre este avaliado). */
  const answeredGroups = new Set(
    pairs
      .filter((r) => Object.values(answersOf(evaluation, r.evaluatorId).allocations).some((row) => Object.keys(row).length > 0))
      .map((r) => r.groupId),
  );
  const sumAnswered = [...answeredGroups].reduce(
    (acc, id) => acc + groupWeight(evaluation.groups.find((g) => g.id === id)),
    0,
  );

  return pairs.map((r) => {
    const w = groupWeight(evaluation.groups.find((g) => g.id === r.groupId));
    if (sumAnswered <= 0) return { evaluatorId: r.evaluatorId, groupId: r.groupId, adjustedWeight: 0, proportional: true };
    if (sumAnswered !== 100 || sumAnswered < sumActive) {
      return { evaluatorId: r.evaluatorId, groupId: r.groupId, adjustedWeight: (w / sumAnswered) * 100, proportional: true };
    }
    return { evaluatorId: r.evaluatorId, groupId: r.groupId, adjustedWeight: w, proportional: false };
  });
}

/** Soma, por grupo, da média dos percentuais já ponderados. */
function groupWeightedSum(rows: { groupId: string; weighted: number }[]): number {
  const byGroup = new Map<string, number[]>();
  for (const row of rows) {
    const list = byGroup.get(row.groupId) ?? [];
    list.push(row.weighted);
    byGroup.set(row.groupId, list);
  }
  let total = 0;
  for (const list of byGroup.values()) total += list.reduce((a, b) => a + b, 0) / list.length;
  return total;
}

/** Resultado final do avaliado (`GenerateFinalNote`). */
export function evaluatedScore(evaluation: MassEvaluation, evaluatedId: string): Score | null {
  const weights = adjustedWeights(evaluation, evaluatedId);
  const rows = weights
    .map((w) => ({ ...w, result: pairResult(evaluation, w.evaluatorId, evaluatedId) }))
    .filter((r): r is WeightedPair & { result: PairResult } => r.result !== null);
  if (rows.length === 0) return null;

  const proportional = rows.some((r) => r.proportional);
  const weighted = rows.map((r) => ({ groupId: r.groupId, weighted: (r.result.percentage * r.adjustedWeight) / 100 }));
  const percentage = rows.length === 1 ? weighted[0].weighted : groupWeightedSum(weighted);

  /* Média: soma de todos ÷ quantos têm nota > 0 (um zero de verdade entra na
     soma mas não no divisor · comportamento da produção). */
  const counted = rows.filter((r) => r.result.note > 0).length || 1;
  const average = rows.reduce((acc, r) => acc + r.result.note, 0) / counted;
  const averagePercentage = rows.reduce((acc, r) => acc + r.result.percentage, 0) / counted;

  return {
    average,
    averagePercentage,
    final: noteFromPercentage(evaluation, percentage),
    percentage,
    scale: scaleForPercentage(evaluation, percentage),
    proportional,
  };
}

/** Percentual de uma competência (média simples dos comportamentos) ou de um comportamento, num par. */
function entityPairPercentage(
  evaluation: MassEvaluation,
  evaluatorId: string,
  evaluatedId: string,
  competence: Competence,
  behaviorId: string | null,
): number | null {
  const { allocations } = answersOf(evaluation, evaluatorId);
  if (behaviorId) return valueOf(evaluation, allocations[`${competence.id}:${behaviorId}`]?.[evaluatedId]);
  if (competence.behaviors.length === 0) return valueOf(evaluation, allocations[competence.id]?.[evaluatedId]);
  const values = competence.behaviors
    .map((b) => valueOf(evaluation, allocations[`${competence.id}:${b.id}`]?.[evaluatedId]))
    .filter((v): v is number => v !== null);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}

/** Resultado de uma competência ou comportamento na avaliação (`UpdateCompetencySummariesJob`):
    por avaliado, média simples e média ponderada pelos grupos; depois, média entre avaliados. */
export function entityScore(
  evaluation: MassEvaluation,
  competence: Competence,
  behaviorId: string | null = null,
): Score | null {
  const evaluatedIds = [...new Set(evaluation.relationships.map((r) => r.evaluatedId))];
  const perEvaluated: { average: number; weighted: number }[] = [];
  for (const evaluatedId of evaluatedIds) {
    const rows = adjustedWeights(evaluation, evaluatedId)
      .map((w) => ({ ...w, pct: entityPairPercentage(evaluation, w.evaluatorId, evaluatedId, competence, behaviorId) }))
      .filter((r): r is WeightedPair & { pct: number } => r.pct !== null);
    if (rows.length === 0) continue;
    perEvaluated.push({
      average: rows.reduce((acc, r) => acc + r.pct, 0) / rows.length,
      weighted: groupWeightedSum(rows.map((r) => ({ groupId: r.groupId, weighted: (r.pct * r.adjustedWeight) / 100 }))),
    });
  }
  if (perEvaluated.length === 0) return null;
  const averagePercentage = perEvaluated.reduce((acc, r) => acc + r.average, 0) / perEvaluated.length;
  const percentage = perEvaluated.reduce((acc, r) => acc + r.weighted, 0) / perEvaluated.length;
  return {
    average: noteFromPercentage(evaluation, averagePercentage),
    averagePercentage,
    final: noteFromPercentage(evaluation, percentage),
    percentage,
    scale: scaleForPercentage(evaluation, percentage),
    proportional: false,
  };
}

function scoresOf(evaluation: MassEvaluation, onlyEvaluatedIds?: Set<string>): Score[] {
  return [...new Set(evaluation.relationships.map((r) => r.evaluatedId))]
    .filter((id) => !onlyEvaluatedIds || onlyEvaluatedIds.has(id))
    .map((id) => evaluatedScore(evaluation, id))
    .filter((s): s is Score => s !== null);
}

/** "Média das Avaliações" (`evaluation_average`) · média da Média (sem pesos) dos avaliados. */
export function evaluationAverage(evaluation: MassEvaluation, onlyEvaluatedIds?: Set<string>): number | null {
  const scores = scoresOf(evaluation, onlyEvaluatedIds);
  if (scores.length === 0) return null;
  return scores.reduce((acc, s) => acc + s.averagePercentage, 0) / scores.length;
}

/** "Média da Empresa" (`company_overall_percentage`) · média da Porcentagem final dos avaliados desta avaliação. */
export function companyAverage(evaluation: MassEvaluation): number | null {
  const scores = scoresOf(evaluation);
  if (scores.length === 0) return null;
  return scores.reduce((acc, s) => acc + s.percentage, 0) / scores.length;
}

/** 2 casas com vírgula (pt-BR) · `7.3` → `7,30`. */
function decimal(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatNote(value: number | null | undefined): string {
  if (value === null || value === undefined) return '--';
  return decimal(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return '--';
  return `${decimal(value)}%`;
}
