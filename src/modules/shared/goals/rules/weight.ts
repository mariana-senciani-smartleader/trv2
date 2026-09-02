import type { PlanGoal, PlanPerson } from '../types';

/* Regras de peso e de encerramento de meta · card 86ak6ehbg.
 *
 * PORTÁVEL · zero React. Estavam misturadas com o store mock; separadas porque
 * o store é descartável (vira chamada de API) e estas regras não são. */

/** Soma dos pesos do plano. Pode passar de 100 quando há meta encerrada. */
export function totalWeight(person: PlanPerson): number {
  return person.goals.reduce((sum, goal) => sum + goal.weightPercent, 0);
}

/** Peso liberado pelas metas encerradas · disponível para meta nova. */
export function freeWeight(person: PlanPerson): number {
  return person.goals
    .filter((goal) => goal.state === 'closed')
    .reduce((sum, goal) => sum + goal.weightPercent, 0);
}

/**
 * Reativar só vale enquanto nenhuma meta foi criada no plano DEPOIS do
 * encerramento (cenário 7 do card). O backend aplica o mesmo bloqueio · a UI
 * apenas reflete a decisão, nunca a toma sozinha.
 */
export function canReactivate(person: PlanPerson): boolean {
  return !person.goals.some((goal) => goal.createdAfterClosure);
}

/**
 * Contribuição da meta no fechamento do ciclo: peso próprio dividido pela soma
 * total dos pesos do plano. É o que permite a soma passar de 100 sem distorcer
 * o resultado (cenário 5 do card).
 */
export function closingShare(goal: PlanGoal, person: PlanPerson): number {
  const total = totalWeight(person);
  if (total === 0) return 0;
  return goal.weightPercent / total;
}
