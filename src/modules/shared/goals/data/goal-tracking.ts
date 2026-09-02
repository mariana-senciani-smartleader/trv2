import { needsEvidence, previewAccumulated, previewDeviation, previewPercent } from '../rules';
import type { MonthlyAppraisal, TrackedGoal } from '../types';

/* Store do acompanhamento de metas · DESCARTÁVEL.
 *
 * Só guarda e devolve dados; vira chamada de API na implementação real. Os
 * cálculos e as decisões vivem em `../rules`, que é a parte que se reaproveita.
 * Não voltar a pôr regra aqui. */

function emptyMonths(): MonthlyAppraisal[] {
  return Array.from({ length: 12 }, (_, monthIndex) => ({
    monthIndex,
    planned: null,
    actual: null,
    /* Sem apuração salva não há estatística do servidor · a tela usa `preview*`
       em vez de inventar um número e mostrá-lo como apurado. */
    statistics: null,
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
    /* Semeado como o servidor devolveria · acumulado é só dezembro porque os
       outros meses não têm lançamento. */
    statistics: {
      percentage: previewPercent(planned, actual),
      deviation: previewDeviation(planned, actual),
      accumulatedPlanned: planned,
      accumulatedActual: actual,
    },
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
 * `evidenceRequired` chega por parâmetro pra manter o store livre do módulo de
 * configuração.
 */
export function saveAppraisal(
  input: SaveAppraisalInput,
  evidenceRequired: boolean,
): SaveAppraisalResult {
  /* Mesma função que a tela usa para desabilitar o botão · a UI antecipa o
     bloqueio, este ponto é quem realmente rejeita (equivalente ao backend). */
  const blocked = needsEvidence(
    { attachments: input.attachments, savedBeforeEvidenceRule: false },
    evidenceRequired,
  );
  if (blocked) {
    return { ok: false, error: 'Anexe pelo menos um arquivo de evidência para salvar a apuração.' };
  }

  goals = goals.map((goal) => {
    if (goal.id !== input.goalId) return goal;

    const months = goal.months.map((m) =>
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
    );

    /* O servidor devolve as estatísticas recalculadas na resposta do save · aqui
       o store as monta para manter o contrato. Acumulado muda em cascata a
       partir do mês editado, então recalcula todos. */
    const withStats = months.map((m, index) => {
      if (m.planned === null && m.actual === null) return { ...m, statistics: null };
      const upTo = { ...goal, months };
      const acc = previewAccumulated(upTo, index, []);
      return {
        ...m,
        statistics: {
          percentage: previewPercent(m.planned, m.actual),
          deviation: previewDeviation(m.planned, m.actual),
          accumulatedPlanned: acc.planned,
          accumulatedActual: acc.actual,
        },
      };
    });

    return { ...goal, months: withStats };
  });

  return { ok: true };
}
