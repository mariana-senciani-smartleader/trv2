import type { Farol, MonthlyAppraisal, TrackedGoal } from '../types';

/* Store do acompanhamento de metas · mesma natureza mock do resto do módulo. */

export const MONTH_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

function emptyMonths(): MonthlyAppraisal[] {
  return MONTH_SHORT.map((_, monthIndex) => ({
    monthIndex,
    planned: null,
    actual: null,
    attachments: [],
    actionPlanCount: 0,
    noteCount: 0,
  }));
}

/** Semeia só o mês de dezembro · é o retrato dos prints de referência. */
function withDecember(planned: number, actual: number, attachments = 0): MonthlyAppraisal[] {
  const months = emptyMonths();
  months[11] = {
    monthIndex: 11,
    planned,
    actual,
    attachments: Array.from({ length: attachments }, (_, i) => ({
      id: `att-${i}`,
      name: `evidencia-${i + 1}.pdf`,
      size: 245_760,
      type: 'application/pdf',
    })),
    actionPlanCount: 0,
    noteCount: 0,
    /* Já existiam antes de qualquer ativação do switch · é o caso do cenário 5. */
    savedBeforeEvidenceRule: true,
  };
  return months;
}

let goals: TrackedGoal[] = [
  {
    id: 'aumentar-teste',
    title: 'Aumentar Teste',
    ownerName: 'A Dell',
    unit: 'UN',
    weight: 100,
    planName: 'Nova configuração de plano de metas',
    minPercent: 100,
    maxPercent: 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: withDecember(1000, 850, 2),
  },
  {
    id: 'reach-teste-2',
    title: 'Reach Teste 2',
    ownerName: 'User Metas',
    unit: 'US$',
    weight: 50,
    planName: 'Nova configuração de plano de metas',
    minPercent: 100,
    maxPercent: 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: withDecember(1000, 900),
  },
  {
    id: 'reach-teste',
    title: 'Reach Teste',
    ownerName: 'User Metas',
    unit: 'R$',
    weight: 50,
    planName: 'Nova configuração de plano de metas',
    minPercent: 100,
    maxPercent: 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: withDecember(1000, 900),
  },
  {
    id: 'alcancar-cesa',
    title: 'Alcançar cesa',
    ownerName: 'A Dell',
    unit: 'UN',
    weight: 100,
    planName: 'Nova configuração de plano de metas',
    minPercent: 100,
    maxPercent: 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: emptyMonths(),
  },
];

export function listTrackedGoals(): TrackedGoal[] {
  return goals;
}

export function findTrackedGoal(goalId: string | undefined): TrackedGoal | undefined {
  return goals.find((g) => g.id === goalId);
}

/* ---------- Cálculos ---------- */

/** % do realizado sobre o planejado. `null` quando o mês não foi apurado. */
export function monthPercent(month: MonthlyAppraisal): number | null {
  if (month.planned === null || month.actual === null || month.planned === 0) return null;
  return (month.actual / month.planned) * 100;
}

export function monthFarol(month: MonthlyAppraisal, goal: TrackedGoal): Farol | null {
  const percent = monthPercent(month);
  if (percent === null) return null;
  if (percent < goal.minPercent) return 'below';
  if (percent > goal.maxPercent) return 'above';
  return 'within';
}

/** Desvio do mês · realizado menos planejado, na unidade da meta. */
export function monthDeviation(month: MonthlyAppraisal): number | null {
  if (month.planned === null || month.actual === null) return null;
  return month.actual - month.planned;
}

/** Acumulado até o mês (inclusive) · soma dos meses apurados. */
export function accumulated(goal: TrackedGoal, upToIndex: number) {
  let planned = 0;
  let actual = 0;
  for (const m of goal.months) {
    if (m.monthIndex > upToIndex) break;
    planned += m.planned ?? 0;
    actual += m.actual ?? 0;
  }
  return { planned, actual, deviation: actual - planned };
}

/* ---------- Resumo do topo ---------- */

/* Números do print · o protótipo não recalcula consolidado e estimado, que
   dependem de peso e de regra de fechamento que ainda não existem aqui. */
export const TRACKING_SUMMARY = {
  achievedGoals: 1,
  consolidatedResult: 10,
  consolidatedDifference: -90,
  estimatedResult: 55,
};

/* ---------- Mutação · salvar apuração ---------- */

export interface SaveAppraisalInput {
  goalId: string;
  monthIndex: number;
  planned: number | null;
  actual: number | null;
  attachments: MonthlyAppraisal['attachments'];
}

export type SaveAppraisalResult = { ok: true } | { ok: false; error: string };

/**
 * Salva a apuração de um mês.
 *
 * A validação de evidência mora AQUI, e não no componente, porque o card exige
 * que a mesma regra valha no backend · a UI só reflete a decisão. `evidenceRequired`
 * chega por parâmetro pra manter o store livre do módulo de configuração.
 */
export function saveAppraisal(
  input: SaveAppraisalInput,
  evidenceRequired: boolean,
): SaveAppraisalResult {
  if (evidenceRequired && input.attachments.length === 0) {
    return { ok: false, error: 'Anexe pelo menos um arquivo de evidência para salvar a apuração.' };
  }

  goals = goals.map((goal) =>
    goal.id !== input.goalId
      ? goal
      : {
          ...goal,
          months: goal.months.map((m) =>
            m.monthIndex !== input.monthIndex
              ? m
              : {
                  ...m,
                  planned: input.planned,
                  actual: input.actual,
                  attachments: input.attachments,
                  /* Deixa de ser "anterior à regra" assim que é salva de novo. */
                  savedBeforeEvidenceRule: false,
                },
          ),
        },
  );

  return { ok: true };
}
