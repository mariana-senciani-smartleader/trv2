import { needsEvidence, previewAccumulated, previewDeviation, previewPercent } from '../rules';
import type { MonthlyAppraisal, TrackedGoal } from '../types';
import { appendLog, listPeople, replaceGoal } from './goal-plans';

/* Acompanhamento de metas · DERIVAÇÃO, não store.
 *
 * As metas vivem em `goal-plans.ts`, uma por pessoa. Esta tela é a mesma lista
 * vista de outro ângulo: todas as metas do plano, com o dono ao lado. Antes
 * havia um segundo array aqui, com as mesmas metas em outros objetos · encerrar
 * no plano não tinha efeito nenhum na apuração, que é exatamente o que o DoD
 * proíbe. */

const PLAN_NAME = 'Nova configuração de plano de metas';

export function listTrackedGoals(): TrackedGoal[] {
  return listPeople().flatMap((person) =>
    person.goals.map((goal) => ({
      ...goal,
      ownerId: person.id,
      ownerName: person.name,
      planName: PLAN_NAME,
    })),
  );
}

export function findTrackedGoal(goalId: string | undefined): TrackedGoal | undefined {
  return listTrackedGoals().find((goal) => goal.id === goalId);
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
  const goal = findTrackedGoal(input.goalId);
  if (!goal) return { ok: false, error: 'Meta não encontrada.' };

  /* Meta encerrada não recebe lançamento nos meses seguintes ao de referência ·
     é o DoD do card 86ak6ehbg, e o motivo de os dois modelos terem sido unidos:
     antes esta checagem era impossível, porque a apuração não sabia do
     encerramento. */
  if (goal.state === 'closed' && goal.closure) {
    const closedAt = Number(goal.closure.referenceMonth.split('-')[1]) - 1;
    if (input.monthIndex > closedAt) {
      return {
        ok: false,
        error: 'Meta encerrada · os meses posteriores ao de referência não recebem apuração.',
      };
    }
  }

  /* Mesma função que a tela usa para desabilitar o botão · a UI antecipa o
     bloqueio, este ponto é quem realmente rejeita (equivalente ao backend). */
  const blocked = needsEvidence(
    { attachments: input.attachments, savedBeforeEvidenceRule: false },
    evidenceRequired,
  );
  if (blocked) {
    return { ok: false, error: 'Anexe pelo menos um arquivo de evidência para salvar a apuração.' };
  }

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
     o store as monta para manter o contrato. Acumulado muda em cascata a partir
     do mês editado, então recalcula todos. */
  const withStats = months.map((m, index) => {
    if (m.planned === null && m.actual === null) return { ...m, statistics: null };
    const acc = previewAccumulated({ ...goal, months }, index, []);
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

  replaceGoal(goal.ownerId, goal.id, (current) => ({ ...current, months: withStats }));

  appendLog(goal.ownerId, goal.id, {
    author: 'Você',
    action: 'appraised',
    monthIndex: input.monthIndex,
    detail:
      input.actual === null
        ? 'Apuração limpa.'
        : `Realizado lançado: ${input.actual}${input.attachments.length ? ` · ${input.attachments.length} anexo(s)` : ''}`,
  });

  return { ok: true };
}
