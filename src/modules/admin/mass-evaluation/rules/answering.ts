import { meetsMinimumJustification } from './justification';
import type { Behavior, Competence, EvaluatorAnswers, MassEvaluation, ScaleLevel, StepKey } from '../types';

/* Ato de avaliar · TS puro. Uma etapa é uma competência sem comportamentos ou
   um comportamento de uma competência. Em cada etapa o avaliador aloca cada
   avaliado em exatamente uma faixa da escala. */

export interface Step {
  key: StepKey;
  competence: Competence;
  behavior: Behavior | null;
  /** Posição da competência (0-based) · base do "{0} de {1} competências". */
  competenceIndex: number;
}

export function stepKeyOf(competenceId: string, behaviorId: string | null): StepKey {
  return behaviorId ? `${competenceId}:${behaviorId}` : competenceId;
}

export function buildSteps(evaluation: MassEvaluation): Step[] {
  return evaluation.competences.flatMap((competence, competenceIndex): Step[] =>
    competence.behaviors.length === 0
      ? [{ key: stepKeyOf(competence.id, null), competence, behavior: null, competenceIndex }]
      : competence.behaviors.map((behavior) => ({
          key: stepKeyOf(competence.id, behavior.id),
          competence,
          behavior,
          competenceIndex,
        })),
  );
}

/** Avaliados do avaliador, na ordem das relações. */
export function evaluatedIdsOf(evaluation: MassEvaluation, evaluatorId: string): string[] {
  return evaluation.relationships.filter((r) => r.evaluatorId === evaluatorId).map((r) => r.evaluatedId);
}

export function emptyAnswers(evaluatorId: string): EvaluatorAnswers {
  return { evaluatorId, allocations: {}, justifications: {}, startedAt: null, finishedAt: null };
}

export function answersOf(evaluation: MassEvaluation, evaluatorId: string): EvaluatorAnswers {
  return evaluation.answers.find((a) => a.evaluatorId === evaluatorId) ?? emptyAnswers(evaluatorId);
}

export function isJustificationRequired(evaluation: MassEvaluation, competence: Competence, scaleId: string): boolean {
  if (!evaluation.isJustificationEnabled) return false;
  const scale = evaluation.scales.find((s) => s.id === scaleId);
  if (scale && !scaleHasJustification(scale)) return false;
  const mandatoryHere = scale !== undefined && isScaleJustificationMandatory(evaluation, scale);
  return mandatoryHere || competence.mandatoryJustificationScaleIds.includes(scaleId);
}

/** Justificativa obrigatória atendida · com a justificativa mínima ligada, vazio não basta. */
export function isJustificationFilled(evaluation: MassEvaluation, text: string): boolean {
  if (!text.trim()) return false;
  return !evaluation.isMinimumJustificationEnabled || meetsMinimumJustification(text);
}

/** Faixa marcada como obrigatória quando a obrigatoriedade geral está ligada (padrão: todas). */
export function scaleRequiresJustification(scale: ScaleLevel): boolean {
  return scale.requiresJustification !== false;
}

/** Faixa com campo de justificativa (padrão: todas). */
export function scaleHasJustification(scale: ScaleLevel): boolean {
  return scale.hasJustification !== false;
}

/** Justificativa obrigatória pela escala · obrigatoriedade geral ligada e a faixa marcada. */
export function isScaleJustificationMandatory(evaluation: MassEvaluation, scale: ScaleLevel): boolean {
  return evaluation.isJustificationMandatory && scaleHasJustification(scale) && scaleRequiresJustification(scale);
}

/** Avaliados de uma faixa na etapa, na ordem em que o avaliador os tem. */
export function peopleInScale(answers: EvaluatorAnswers, stepKey: StepKey, scaleId: string, order: string[]): string[] {
  const allocation = answers.allocations[stepKey] ?? {};
  return order.filter((id) => allocation[id] === scaleId);
}

export function unallocatedIn(answers: EvaluatorAnswers, stepKey: StepKey, order: string[]): string[] {
  const allocation = answers.allocations[stepKey] ?? {};
  return order.filter((id) => !allocation[id]);
}

export interface StepPendency {
  step: Step;
  missingCount: number;
  /** Faixa com gente e justificativa obrigatória vazia. */
  missingJustification: boolean;
}

export function stepPendency(
  evaluation: MassEvaluation,
  answers: EvaluatorAnswers,
  step: Step,
  order: string[],
): StepPendency {
  const missingCount = unallocatedIn(answers, step.key, order).length;
  const texts = answers.justifications[step.key] ?? {};
  const missingJustification = evaluation.scales.some(
    (scale) =>
      isJustificationRequired(evaluation, step.competence, scale.id) &&
      peopleInScale(answers, step.key, scale.id, order).length > 0 &&
      !isJustificationFilled(evaluation, texts[scale.id] ?? ''),
  );
  return { step, missingCount, missingJustification };
}

/** Faixa da etapa que barra o avanço pela justificativa mínima. */
export interface InvalidJustification {
  scale: ScaleLevel;
  text: string;
}

/** Só com a justificativa mínima ligada · faixas com gente e justificativa obrigatória fora das regras. */
export function invalidJustifications(
  evaluation: MassEvaluation,
  answers: EvaluatorAnswers,
  step: Step,
  order: string[],
): InvalidJustification[] {
  if (!evaluation.isMinimumJustificationEnabled) return [];
  const texts = answers.justifications[step.key] ?? {};
  return evaluation.scales
    .filter(
      (scale) =>
        isJustificationRequired(evaluation, step.competence, scale.id) &&
        peopleInScale(answers, step.key, scale.id, order).length > 0 &&
        !isJustificationFilled(evaluation, texts[scale.id] ?? ''),
    )
    .map((scale) => ({ scale, text: texts[scale.id] ?? '' }));
}

export function hasPendency(p: StepPendency): boolean {
  return p.missingCount > 0 || p.missingJustification;
}

export function pendencies(evaluation: MassEvaluation, answers: EvaluatorAnswers, order: string[]): StepPendency[] {
  return buildSteps(evaluation)
    .map((step) => stepPendency(evaluation, answers, step, order))
    .filter(hasPendency);
}

/** Competências ainda com alguma etapa pendente · alimenta o "Iniciar/Continuar" da lista. */
export function pendingCompetenceCount(evaluation: MassEvaluation, answers: EvaluatorAnswers, order: string[]): number {
  return new Set(pendencies(evaluation, answers, order).map((p) => p.step.competence.id)).size;
}

/** Percentual de alocações feitas no total de etapas × avaliados. */
export function progressPercent(evaluation: MassEvaluation, answers: EvaluatorAnswers, order: string[]): number {
  const steps = buildSteps(evaluation);
  const total = steps.length * order.length;
  if (total === 0) return 0;
  const done = steps.reduce((sum, step) => sum + (order.length - unallocatedIn(answers, step.key, order).length), 0);
  return Math.round((done / total) * 100);
}

export function allocate(answers: EvaluatorAnswers, stepKey: StepKey, ids: string[], scaleId: string): EvaluatorAnswers {
  const current = { ...(answers.allocations[stepKey] ?? {}) };
  for (const id of ids) current[id] = scaleId;
  return { ...answers, allocations: { ...answers.allocations, [stepKey]: current } };
}

export function unallocate(answers: EvaluatorAnswers, stepKey: StepKey, ids: string[]): EvaluatorAnswers {
  const current = { ...(answers.allocations[stepKey] ?? {}) };
  for (const id of ids) delete current[id];
  return { ...answers, allocations: { ...answers.allocations, [stepKey]: current } };
}

export function setJustification(
  answers: EvaluatorAnswers,
  stepKey: StepKey,
  scaleId: string,
  text: string,
): EvaluatorAnswers {
  const current = { ...(answers.justifications[stepKey] ?? {}), [scaleId]: text };
  return { ...answers, justifications: { ...answers.justifications, [stepKey]: current } };
}

export function upsertAnswers(evaluation: MassEvaluation, answers: EvaluatorAnswers): MassEvaluation {
  const others = evaluation.answers.filter((a) => a.evaluatorId !== answers.evaluatorId);
  return { ...evaluation, answers: [...others, answers] };
}
