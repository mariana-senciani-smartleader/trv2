import { mayCloseGoals, type GoalsRole } from '../rules';
import type { PlanGoal, PlanPerson, PlanStatus } from '../types';

/* Store de protótipo · DESCARTÁVEL. Sobrevive à navegação entre abas mas não ao
   reload · é o suficiente pra demonstrar encerramento e reativação sem inventar
   backend. As regras de peso e de reativação vivem em `../rules/weight.ts`. */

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

/** Resultado das mutações · espelha o que o backend responderia. */
export type MutationResult = { ok: true } | { ok: false; error: string };

const NO_PERMISSION = 'Seu perfil não tem permissão para encerrar ou reativar metas.';

export function closeGoal(
  personId: string,
  goalId: string,
  input: { referenceMonth: string; reason: string; authorName: string },
  role: GoalsRole,
): MutationResult {
  /* O card exige o bloqueio no backend, não só na interface · esconder o botão
     não basta (cenários 8 e 10). Este ponto é o equivalente ao servidor. */
  if (!mayCloseGoals(role)) return { ok: false, error: NO_PERMISSION };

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

  return { ok: true };
}

export function reactivateGoal(
  personId: string,
  goalId: string,
  role: GoalsRole,
): MutationResult {
  if (!mayCloseGoals(role)) return { ok: false, error: NO_PERMISSION };

  replacePerson(personId, (person) => ({
    ...person,
    goals: person.goals.map((g) =>
      g.id === goalId ? { ...g, state: 'active', closure: undefined } : g,
    ),
  }));

  return { ok: true };
}
