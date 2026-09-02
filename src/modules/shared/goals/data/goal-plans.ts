import {
  mayCloseGoals,
  previewDeviation,
  previewPercent,
  type GoalsRole,
} from '../rules';
import type { GoalLogEntry, MonthlyAppraisal, PlanGoal, PlanPerson, PlanStatus } from '../types';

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
 * Monta os doze meses.
 *
 * O PLANEJADO é preenchido em todo mês do período, porque vem da criação da
 * meta · só o realizado depende de lançamento. Era o erro da versão anterior,
 * que só criava o mês onde havia apuração e deixava o planejado vazio no resto.
 *
 * O acumulado é somado em ordem, como o servidor faz · sem isso a grade mostra
 * acumulado igual ao mês, que é o erro mais fácil de não notar.
 */
function buildMonths(seed: GoalSeed): MonthlyAppraisal[] {
  const months = emptyMonths();
  const target = seed.monthlyTarget ?? null;
  const lastMonth = seed.lastMonth ?? 11;
  const launched = new Map(seed.launched ?? []);
  const lastLaunched = seed.launched?.length ? seed.launched[seed.launched.length - 1][0] : -1;

  let accPlanned = 0;
  let accActual = 0;

  for (let monthIndex = 0; monthIndex <= lastMonth; monthIndex += 1) {
    const planned = target;
    const actual = launched.has(monthIndex) ? launched.get(monthIndex)! : null;
    if (planned === null && actual === null) continue;

    accPlanned += planned ?? 0;
    accActual += actual ?? 0;

    const attachments =
      monthIndex === lastLaunched && seed.attachments
        ? Array.from({ length: seed.attachments }, (_, i) => ({
            id: `att-${monthIndex}-${i}`,
            name: `evidencia-${i + 1}.pdf`,
            size: 245_760,
            type: 'application/pdf',
          }))
        : [];

    months[monthIndex] = {
      monthIndex,
      planned,
      actual,
      /* Sem realizado não há apuração · a estatística fica nula e a tela mostra
         vazio, em vez de um número inventado. */
      statistics:
        actual === null
          ? null
          : {
              percentage: previewPercent(planned, actual),
              deviation: previewDeviation(planned, actual),
              accumulatedPlanned: accPlanned,
              accumulatedActual: accActual,
            },
      attachments,
      actionPlanCount: 0,
      noteCount: 0,
      /* Já existiam antes de qualquer ativação do switch · caso do cenário 5. */
      savedBeforeEvidenceRule: actual !== null,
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
  /** Soma ou média dos meses · escolhido na criação da meta. */
  calcMonthType?: 'sum' | 'average';
  /**
   * Planejado de CADA mês do período · vem da criação da meta, não da apuração.
   * Por isso existe em todo mês, mesmo nos ainda não lançados.
   */
  monthlyTarget?: number;
  /** Último mês do período (0-11) · default dezembro. */
  lastMonth?: number;
  /** Realizado lançado · `[mêsIndex, realizado]`. O resto fica em aberto. */
  launched?: Array<[number, number]>;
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
    /* Percentual acumula por média; volume e valor, por soma. É o default mais
       provável, mas quem decide é quem cria a meta. */
    calcMonthType: seed.calcMonthType ?? (seed.unit === '%' ? 'average' : 'sum'),
    months: buildMonths(seed),
    log: [],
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
        monthlyTarget: 100,
        /* Abaixo do mínimo o ano todo · farol vermelho na linha inteira. */
        launched: [[0, 70], [1, 65], [2, 80], [3, 72], [4, 68], [5, 75], [6, 60], [7, 82]],
      }),
      goal('aninha', {
        code: 'Meta 02',
        title: 'Alcançar Meta cron',
        weightPercent: 5,
        unit: 'UN',
        monthlyTarget: 200,
        /* Atravessa a faixa: começa abaixo, entra no verde, estoura no fim. */
        launched: [[0, 140], [1, 180], [2, 210], [3, 240], [4, 260], [5, 320], [6, 640], [7, 700]],
      }),
      goal('aninha', {
        code: 'Meta 03',
        title: 'Revisar processo de admissão',
        weightPercent: 0,
        monthlyTarget: 4,
      }),
      goal('aninha', { code: 'Meta 04', title: '', weightPercent: 0, monthlyTarget: 1 }),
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
        monthlyTarget: 1000,
        /* Ano inteiro lançado · é a meta que mostra a grade cheia. */
        launched: [
          [0, 900], [1, 1050], [2, 980], [3, 1120], [4, 1040], [5, 960],
          [6, 1180], [7, 1010], [8, 890], [9, 1240], [10, 1100], [11, 850],
        ],
        attachments: 2,
      }),
      goal('a-dell', {
        code: 'Meta 02',
        title: 'Reduzir custo de infraestrutura',
        weightPercent: 40,
        unit: 'R$',
        monthlyTarget: 5000,
        launched: [[0, 5200], [1, 4800], [2, 5100], [3, 5400], [4, 4950]],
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
        monthlyTarget: 1000,
        launched: [[0, 1000], [1, 1150], [2, 1080], [3, 990], [4, 1210], [5, 900]],
      }),
      goal('user-metas', {
        code: 'Meta 02',
        title: 'Reach Teste',
        weightPercent: 35,
        unit: 'R$',
        monthlyTarget: 1000,
        launched: [[0, 820], [1, 760], [2, 940], [3, 900]],
      }),
      goal('user-metas', {
        code: 'Meta 03',
        title: 'Fechar contratos do trimestre',
        weightPercent: 25,
        unit: 'UN',
        monthlyTarget: 12,
        /* Período curto · a meta termina em setembro. */
        lastMonth: 8,
        launched: [[6, 14], [7, 11], [8, 13]],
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
        monthlyTarget: 50,
        launched: [[0, 48], [1, 55], [2, 51]],
      }),
      goal('jake-steel', {
        code: 'Meta 02',
        title: 'Digitalizar arquivo físico',
        weightPercent: 50,
        unit: 'UN',
        monthlyTarget: 300,
        launched: [[0, 280], [1, 310], [2, 295], [3, 340]],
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
        monthlyTarget: 20,
        launched: [[0, 22], [1, 18], [2, 25], [3, 19], [4, 21]],
      }),
      goal('george-steel', {
        code: 'Meta 02',
        title: 'Reduzir reincidência de chamados',
        weightPercent: 30,
        unit: '%',
        monthlyTarget: 15,
        launched: [[0, 12], [1, 11]],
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
        monthlyTarget: 2,
        launched: [[0, 2], [1, 3], [2, 1], [3, 2]],
      }),
      goal('hermione-granger', {
        code: 'Meta 02',
        title: 'Treinar time de suporte',
        weightPercent: 35,
        unit: 'UN',
        monthlyTarget: 10,
        launched: [[0, 9], [1, 12], [2, 10]],
      }),
      goal('hermione-granger', {
        code: 'Meta 03',
        title: 'Elevar NPS interno',
        weightPercent: 25,
        unit: '%',
        monthlyTarget: 60,
        launched: [[0, 58], [1, 63], [2, 66], [3, 61]],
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

/** Acrescenta evento ao histórico da meta · mais recente primeiro. */
export function appendLog(
  personId: string,
  goalId: string,
  entry: Omit<GoalLogEntry, 'id' | 'at'>,
) {
  replaceGoal(personId, goalId, (goal) => ({
    ...goal,
    log: [
      { ...entry, id: `${goalId}-${goal.log.length}`, at: new Date().toISOString() },
      ...goal.log,
    ],
  }));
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

  appendLog(personId, goalId, {
    author: input.authorName,
    action: 'closed',
    detail: `Meta encerrada com referência em ${input.referenceMonth}. Justificativa: ${input.reason}`,
  });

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

  appendLog(personId, goalId, {
    author: 'Você',
    action: 'reactivated',
    detail: 'Meta reativada · volta a apurar a partir deste mês.',
  });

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
  appendLog(personId, created.id, {
    author: 'Você',
    action: 'created',
    detail: `Meta criada no plano com peso ${input.weightPercent}%.`,
  });
  return { ok: true };
}
