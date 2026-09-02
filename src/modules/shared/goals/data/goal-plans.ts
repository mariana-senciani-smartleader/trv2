import {
  mayCloseGoals,
  previewDeviation,
  previewPercent,
  type GoalsRole,
} from '../rules';
import type { MonthlyAppraisal, PlanGoal, PlanPerson, PlanStatus } from '../types';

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

/** Semeia só dezembro · é o retrato dos prints de referência. */
function decemberMonths(planned: number, actual: number, attachments: number): MonthlyAppraisal[] {
  const months = emptyMonths();
  months[11] = {
    monthIndex: 11,
    planned,
    actual,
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
    /* Já existiam antes de qualquer ativação do switch · caso do cenário 5. */
    savedBeforeEvidenceRule: true,
  };
  return months;
}

interface GoalSeed {
  code: string;
  title: string;
  weightPercent: number;
  unit?: string;
  /** Lançamento de dezembro · `[planejado, realizado]`. Omitir = sem apuração. */
  december?: [number, number];
  attachments?: number;
}

/* Uma meta com os DOIS lados preenchidos · plano e acompanhamento. Antes eram
   dois seeds separados em dois arquivos, e nada garantia que falavam da mesma
   meta. */
function goal(personId: string, seed: GoalSeed): PlanGoal {
  const slug = seed.code.toLowerCase().replace(/\s+/g, '-');
  return {
    id: `${personId}-${slug}`,
    code: seed.code,
    title: seed.title,
    weightPercent: seed.weightPercent,
    state: 'active',
    unit: seed.unit ?? 'UN',
    minPercent: 100,
    maxPercent: 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: seed.december
      ? decemberMonths(seed.december[0], seed.december[1], seed.attachments ?? 0)
      : emptyMonths(),
  };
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
      goal('aninha', { code: 'Meta 01', title: 'teste', weightPercent: 5 }),
      goal('aninha', { code: 'Meta 02', title: 'Alcançar Meta cron', weightPercent: 5 }),
      goal('aninha', { code: 'Meta 03', title: '', weightPercent: 0 }),
      goal('aninha', { code: 'Meta 04', title: '', weightPercent: 0 }),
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
    goals: [
      goal('a-dell', {
        code: 'Meta 01',
        title: 'Aumentar Teste',
        weightPercent: 100,
        unit: 'UN',
        december: [1000, 850],
        attachments: 2,
      }),
    ],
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
      goal('user-metas', {
        code: 'Meta 01',
        title: 'Reach Teste 2',
        weightPercent: 60,
        unit: 'US$',
        december: [1000, 900],
      }),
      goal('user-metas', {
        code: 'Meta 02',
        title: 'Reach Teste',
        weightPercent: 40,
        unit: 'R$',
        december: [1000, 900],
      }),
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
    goals: [
      goal('jake-steel', {
        code: 'Meta 01',
        title: 'Alcançar cesa',
        weightPercent: 100,
      }),
    ],
  },
  {
    id: 'george-steel',
    name: 'George steel',
    role: 'Agente de aplicação das leis mágicas flamejantes',
    isNew: true,
    avatarColor: 'var(--sl-warning-500)',
    planStatus: 'approved',
    appraisalStatus: 'pending',
    goals: [
      goal('george-steel', {
        code: 'Meta 01',
        title: 'Auditar licenças mágicas',
        weightPercent: 100,
      }),
    ],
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
      goal('hermione-granger', {
        code: 'Meta 01',
        title: 'Publicar estudo de viabilidade',
        weightPercent: 50,
      }),
      goal('hermione-granger', {
        code: 'Meta 02',
        title: 'Treinar time de suporte',
        weightPercent: 50,
      }),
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

/** Substitui UMA meta da pessoa · usado pela apuração, que edita `months`. */
export function replaceGoal(
  personId: string,
  goalId: string,
  update: (goal: PlanGoal) => PlanGoal,
) {
  replacePerson(personId, (person) => ({
    ...person,
    goals: person.goals.map((goal) => (goal.id === goalId ? update(goal) : goal)),
  }));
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
