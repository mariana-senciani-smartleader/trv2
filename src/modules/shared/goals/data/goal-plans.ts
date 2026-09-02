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

/**
 * Monta os doze meses a partir de uma série de lançamentos.
 *
 * O acumulado é somado em ordem, como o servidor faz · sem isso a grade mostra
 * acumulado igual ao mês, que é o erro mais fácil de não notar.
 */
function monthsFromSeries(
  series: Array<[number, number, number]>,
  attachments: number,
): MonthlyAppraisal[] {
  const months = emptyMonths();
  let accPlanned = 0;
  let accActual = 0;
  const lastIndex = series.length ? series[series.length - 1][0] : -1;

  for (const [monthIndex, planned, actual] of series) {
    accPlanned += planned;
    accActual += actual;
    const isLast = monthIndex === lastIndex;
    months[monthIndex] = {
      monthIndex,
      planned,
      actual,
      statistics: {
        percentage: previewPercent(planned, actual),
        deviation: previewDeviation(planned, actual),
        accumulatedPlanned: accPlanned,
        accumulatedActual: accActual,
      },
      attachments:
        isLast && attachments
          ? Array.from({ length: attachments }, (_, i) => ({
              id: `att-${monthIndex}-${i}`,
              name: `evidencia-${i + 1}.pdf`,
              size: 245_760,
              type: 'application/pdf',
            }))
          : [],
      actionPlanCount: 0,
      noteCount: 0,
      /* Já existiam antes de qualquer ativação do switch · caso do cenário 5. */
      savedBeforeEvidenceRule: true,
    };
  }
  return months;
}

interface GoalSeed {
  code: string;
  title: string;
  weightPercent: number;
  unit?: string;
  /** Faixa aceita · default 100 a 300, como nos prints. */
  range?: [number, number];
  /** Série de apuração · `[mêsIndex, planejado, realizado]` por lançamento. */
  series?: Array<[number, number, number]>;
  /** Anexos no último mês da série · exercita a regra de evidência. */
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
    minPercent: seed.range?.[0] ?? 100,
    maxPercent: seed.range?.[1] ?? 300,
    dueDateLabel: '31/12/2025',
    annualResultPercent: 0,
    direction: 'up',
    months: seed.series ? monthsFromSeries(seed.series, seed.attachments ?? 0) : emptyMonths(),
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
      goal('aninha', {
        code: 'Meta 01',
        title: 'teste',
        weightPercent: 5,
        unit: 'UN',
        /* Série abaixo do mínimo o ano todo · farol vermelho em toda a linha. */
        series: [
          [0, 100, 70], [1, 100, 65], [2, 100, 80], [3, 100, 72],
          [4, 100, 68], [5, 100, 75], [6, 100, 60], [7, 100, 82],
        ],
      }),
      goal('aninha', {
        code: 'Meta 02',
        title: 'Alcançar Meta cron',
        weightPercent: 5,
        unit: 'UN',
        /* Atravessa a faixa: começa abaixo, entra no verde, estoura no fim. */
        series: [
          [0, 200, 140], [1, 200, 180], [2, 200, 210], [3, 200, 240],
          [4, 200, 260], [5, 200, 320], [6, 200, 640], [7, 200, 700],
        ],
      }),
      goal('aninha', { code: 'Meta 03', title: 'Revisar processo de admissão', weightPercent: 0 }),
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
        weightPercent: 60,
        unit: 'UN',
        /* Ano inteiro lançado · é a meta que mostra a grade cheia. */
        series: [
          [0, 1000, 900], [1, 1000, 1050], [2, 1000, 980], [3, 1000, 1120],
          [4, 1000, 1040], [5, 1000, 960], [6, 1000, 1180], [7, 1000, 1010],
          [8, 1000, 890], [9, 1000, 1240], [10, 1000, 1100], [11, 1000, 850],
        ],
        attachments: 2,
      }),
      goal('a-dell', {
        code: 'Meta 02',
        title: 'Reduzir custo de infraestrutura',
        weightPercent: 40,
        unit: 'R$',
        series: [
          [0, 5000, 5200], [1, 5000, 4800], [2, 5000, 5100],
          [3, 5000, 5400], [4, 5000, 4950],
        ],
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
        weightPercent: 40,
        unit: 'US$',
        series: [
          [0, 1000, 1000], [1, 1000, 1150], [2, 1000, 1080], [3, 1000, 990],
          [4, 1000, 1210], [5, 1000, 900],
        ],
      }),
      goal('user-metas', {
        code: 'Meta 02',
        title: 'Reach Teste',
        weightPercent: 35,
        unit: 'R$',
        series: [
          [0, 1000, 820], [1, 1000, 760], [2, 1000, 940], [3, 1000, 900],
        ],
      }),
      goal('user-metas', {
        code: 'Meta 03',
        title: 'Fechar contratos do trimestre',
        weightPercent: 25,
        unit: 'UN',
        series: [[6, 12, 14], [7, 12, 11], [8, 12, 13]],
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
        weightPercent: 50,
        unit: 'UN',
        series: [[0, 50, 48], [1, 50, 55], [2, 50, 51]],
      }),
      goal('jake-steel', {
        code: 'Meta 02',
        title: 'Digitalizar arquivo físico',
        weightPercent: 50,
        unit: 'UN',
        series: [[0, 300, 280], [1, 300, 310], [2, 300, 295], [3, 300, 340]],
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
        weightPercent: 70,
        unit: 'UN',
        series: [[0, 20, 22], [1, 20, 18], [2, 20, 25], [3, 20, 19], [4, 20, 21]],
      }),
      goal('george-steel', {
        code: 'Meta 02',
        title: 'Reduzir reincidência de chamados',
        weightPercent: 30,
        unit: '%',
        series: [[0, 15, 12], [1, 15, 11]],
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
        weightPercent: 40,
        unit: 'UN',
        series: [[0, 2, 2], [1, 2, 3], [2, 2, 1], [3, 2, 2]],
      }),
      goal('hermione-granger', {
        code: 'Meta 02',
        title: 'Treinar time de suporte',
        weightPercent: 35,
        unit: 'UN',
        series: [[0, 10, 9], [1, 10, 12], [2, 10, 10]],
      }),
      goal('hermione-granger', {
        code: 'Meta 03',
        title: 'Elevar NPS interno',
        weightPercent: 25,
        unit: '%',
        series: [[0, 60, 58], [1, 60, 63], [2, 60, 66], [3, 60, 61]],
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

/**
 * Cria meta no plano, consumindo o peso livre · cenário 4 do card 86ak6ehbg.
 *
 * O efeito colateral é a regra do cenário 7: existindo meta criada DEPOIS de um
 * encerramento, a reativação deixa de valer. A marca fica na meta nova
 * (`createdAfterClosure`), e não num contador do plano, porque é ela a prova de
 * que o peso já foi reaproveitado.
 */
export function createGoal(
  personId: string,
  input: { title: string; weightPercent: number; unit: string },
  role: GoalsRole,
): MutationResult {
  if (!mayCloseGoals(role)) return { ok: false, error: NO_PERMISSION };

  const person = findPerson(personId);
  if (!person) return { ok: false, error: 'Plano não encontrado.' };

  const hasClosedGoal = person.goals.some((g) => g.state === 'closed');
  const code = `Meta ${String(person.goals.length + 1).padStart(2, '0')}`;

  const created: PlanGoal = {
    ...goal(personId, {
      code,
      title: input.title,
      weightPercent: input.weightPercent,
      unit: input.unit,
    }),
    /* Só marca quando havia encerramento antes · meta criada num plano sem meta
       encerrada não bloqueia nada. */
    createdAfterClosure: hasClosedGoal,
  };

  replacePerson(personId, (p) => ({ ...p, goals: [...p.goals, created] }));
  return { ok: true };
}
