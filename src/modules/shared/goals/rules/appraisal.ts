import type { Farol, MonthlyAppraisal, TrackedGoal } from '../types';

/* Regras da apuração mensal · cards 86ak6ehbg e 86ak6tjyf.
 *
 * PORTÁVEL · zero React. Este é o arquivo que mais importa numa portabilidade:
 * são as decisões que a tela toma, e inferi-las lendo JSX é onde o retrabalho
 * erra. Antes desta extração, `needsEvidence` e `appraisableMonths` viviam
 * dentro do GoalAppraisalView. */

/** % do realizado sobre o planejado. `null` quando o mês não foi apurado. */
export function monthPercent(month: MonthlyAppraisal): number | null {
  if (month.planned === null || month.actual === null || month.planned === 0) return null;
  return (month.actual / month.planned) * 100;
}

/** Realizado menos planejado, na unidade da meta. */
export function monthDeviation(month: MonthlyAppraisal): number | null {
  if (month.planned === null || month.actual === null) return null;
  return month.actual - month.planned;
}

/**
 * Farol lido contra a FAIXA da meta (mínimo/máximo), não contra o planejado.
 *
 * É o que explica os prints de referência, onde 85% e 90% são ambos vermelhos
 * porque o mínimo da meta é 100%. Qualquer regra baseada em "% do planejado"
 * erra esse caso.
 */
export function monthFarol(month: MonthlyAppraisal, goal: TrackedGoal): Farol | null {
  const percent = monthPercent(month);
  if (percent === null) return null;
  if (percent < goal.minPercent) return 'below';
  if (percent > goal.maxPercent) return 'above';
  return 'within';
}

/** Acumulado até o mês (inclusive) · soma dos meses apurados. */
export function accumulated(goal: TrackedGoal, upToIndex: number) {
  let planned = 0;
  let actual = 0;
  for (const month of goal.months) {
    if (month.monthIndex > upToIndex) break;
    planned += month.planned ?? 0;
    actual += month.actual ?? 0;
  }
  return { planned, actual, deviation: actual - planned };
}

/**
 * Meses que a tela abre para apuração · os que já têm lançamento, e dezembro
 * como porta de entrada quando a meta nunca foi apurada.
 */
export function appraisableMonths(goal: TrackedGoal): MonthlyAppraisal[] {
  const withData = goal.months.filter((m) => m.planned !== null || m.actual !== null);
  return withData.length > 0 ? withData : [goal.months[11]];
}

/** Estado de um mês em edição · o que a tela sabe antes de salvar. */
export interface AppraisalDraft {
  attachments: unknown[];
  /** Apuração salva antes da ativação do switch de evidência. */
  savedBeforeEvidenceRule: boolean;
}

/**
 * Evidência é exigida nesta linha? · card 86ak6tjyf.
 *
 * A obrigatoriedade **não é retroativa**: apuração salva antes da ativação do
 * switch segue válida e não vira pendência (cenário 5). Só o que for lançado a
 * partir da ativação precisa de arquivo.
 */
export function needsEvidence(draft: AppraisalDraft, evidenceRequired: boolean): boolean {
  if (!evidenceRequired) return false;
  if (draft.savedBeforeEvidenceRule) return false;
  return draft.attachments.length === 0;
}

/** A apuração inteira está travada? · qualquer linha sem a evidência exigida. */
export function isAppraisalBlocked(
  drafts: AppraisalDraft[],
  evidenceRequired: boolean,
): boolean {
  return drafts.some((draft) => needsEvidence(draft, evidenceRequired));
}
