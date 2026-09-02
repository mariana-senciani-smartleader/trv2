import type { PlanGoal, PlanPerson, PlanStatus } from '../types';

/* Store de protótipo · módulo-level, igual ao resto do Nutshell. Sobrevive à
   navegação entre abas mas não ao reload · é o suficiente pra demonstrar
   encerramento e reativação sem inventar backend. */

export const PLAN_STATUS_LABEL: Record<PlanStatus, string> = {
  approved: 'Aprovado',
  'awaiting-validation': 'Aguardando validação',
  returned: 'Devolvido para adequação',
  started: 'Iniciado',
  'not-started': 'Não iniciado',
};

/* A legenda da visão geral conta planos, então vai no plural · o selo da linha
   qualifica UM plano e fica no singular. */
export const PLAN_STATUS_LABEL_PLURAL: Record<PlanStatus, string> = {
  approved: 'Aprovados',
  'awaiting-validation': 'Aguardando validação',
  returned: 'Devolvidos para adequação',
  started: 'Iniciados',
  'not-started': 'Não iniciados',
};

function goal(
  code: string,
  title: string,
  weightPercent: number,
  state: PlanGoal['state'] = 'active',
): PlanGoal {
  return { id: `${code.toLowerCase().replace(/\s+/g, '-')}`, code, title, weightPercent, state };
}

let people: PlanPerson[] = [
  {
    id: 'aninha',
    name: 'Aninha',
    role: 'Administrador',
    avatarUrl: '/assets/avatar-default.jpg',
    isNew: true,
    planStatus: 'returned',
    appraisalStatus: 'none',
    goals: [
      goal('Meta 01', 'teste', 5),
      goal('Meta 02', 'Alcançar Meta cron', 5),
      goal('Meta 03', '', 0),
      goal('Meta 04', '', 0),
    ],
  },
  {
    id: 'a-dell',
    name: 'A Dell',
    role: 'Administrador',
    isNew: true,
    avatarColor: 'var(--sl-gray-500)',
    planStatus: 'approved',
    appraisalStatus: 'approved',
    goals: [goal('Meta 01', 'Reduzir custo de infraestrutura', 100)],
  },
  {
    id: 'sandra-bullock',
    name: 'Sandra Bullock',
    role: 'Gerente de Negócios',
    isNew: true,
    avatarColor: 'var(--sl-brand-500)',
    planStatus: 'not-started',
    appraisalStatus: 'none',
    goals: [],
  },
  {
    id: 'user-metas',
    name: 'User Metas',
    role: 'Advogada',
    isNew: true,
    avatarColor: 'var(--sl-error-500)',
    planStatus: 'approved',
    appraisalStatus: 'approved',
    goals: [
      goal('Meta 01', 'Fechar contratos do trimestre', 60),
      goal('Meta 02', 'Revisar política de compliance', 40),
    ],
  },
  {
    id: 'jake-steel',
    name: 'jake steel',
    role: 'Analista Administrativo',
    isNew: true,
    avatarColor: 'var(--sl-success-500)',
    planStatus: 'approved',
    appraisalStatus: 'validate',
    goals: [goal('Meta 01', 'Digitalizar arquivo físico', 100)],
  },
  {
    id: 'george-steel',
    name: 'George steel',
    role: 'Agente de aplicação das leis mágicas flamejantes',
    isNew: true,
    avatarColor: 'var(--sl-warning-500)',
    planStatus: 'approved',
    appraisalStatus: 'pending',
    goals: [goal('Meta 01', 'Auditar licenças mágicas', 100)],
  },
  {
    id: 'hermione-granger',
    name: 'Hermione Granger',
    role: 'Analista de Pesquisa',
    isNew: true,
    avatarColor: 'var(--sl-brand-700)',
    planStatus: 'awaiting-validation',
    appraisalStatus: 'pending',
    goals: [
      goal('Meta 01', 'Publicar estudo de viabilidade', 50),
      goal('Meta 02', 'Treinar time de suporte', 50),
    ],
  },
];

export function listPeople(): PlanPerson[] {
  return people;
}

export function findPerson(personId: string | undefined): PlanPerson | undefined {
  return people.find((p) => p.id === personId);
}

/** Total de planos da visão geral · inclui os não iniciados que não estão na lista. */
export const TOTAL_PLANS = 131;

/** Contagem por estado da visão geral · fixa, é o retrato do print de referência. */
export const PLAN_STATUS_COUNTS: Record<PlanStatus, number> = {
  approved: 8,
  'awaiting-validation': 1,
  returned: 1,
  started: 1,
  'not-started': 120,
};

/* ---------- Mutações · encerrar e reativar ---------- */

function replacePerson(personId: string, update: (p: PlanPerson) => PlanPerson) {
  people = people.map((p) => (p.id === personId ? update(p) : p));
}

export function closeGoal(
  personId: string,
  goalId: string,
  input: { referenceMonth: string; reason: string; authorName: string },
) {
  replacePerson(personId, (person) => ({
    ...person,
    goals: person.goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            state: 'closed',
            closure: { ...input, closedAt: new Date().toISOString() },
          }
        : g,
    ),
  }));
}

export function reactivateGoal(personId: string, goalId: string) {
  replacePerson(personId, (person) => ({
    ...person,
    goals: person.goals.map((g) =>
      g.id === goalId ? { ...g, state: 'active', closure: undefined } : g,
    ),
  }));
}

/**
 * Reativar só vale enquanto nenhuma meta foi criada no plano DEPOIS do
 * encerramento (cenário 7 do card). A regra vive aqui, e não na view, porque
 * o card exige o mesmo bloqueio no backend · a UI só reflete a decisão.
 */
export function canReactivate(person: PlanPerson): boolean {
  return !person.goals.some((g) => g.createdAfterClosure);
}

/** Soma dos pesos do plano · pode passar de 100 quando há meta encerrada. */
export function totalWeight(person: PlanPerson): number {
  return person.goals.reduce((sum, g) => sum + g.weightPercent, 0);
}

/** Peso livre pra cadastro de meta nova · o que as metas encerradas liberaram. */
export function freeWeight(person: PlanPerson): number {
  return person.goals
    .filter((g) => g.state === 'closed')
    .reduce((sum, g) => sum + g.weightPercent, 0);
}
