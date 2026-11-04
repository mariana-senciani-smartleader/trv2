/**
 * Mock das respostas do Turnover · DESCARTADO no port (ver PORT.md §1).
 *
 * Imita os endpoints do legado (`turnover/total-counting-graph`,
 * `turnover/comparition-graph`, `turnover/reasons-graph`,
 * `users/setup/inactive-users-smartfilter` e `turnover/list-actives`). Os
 * números batem com os prints do card 86afa8v7n: em 2026, 30 entradas, 21
 * saídas e 178 ativos (taxa 14,33%), 20 saídas "Sem motivo" e 1 por acordo,
 * 336 inativações no histórico.
 */
import {
  MONTH_SHORT_NAMES,
  hasPeriodStarted,
  hasYearStarted,
  periodMonths,
  turnoverRate,
  yearsInRange,
} from '../rules';
import type {
  ComparisonGrouping,
  EmployeeListType,
  InactivationsByReason,
  PeriodGranularity,
  StatusComparison,
  TotalCounting,
  TurnoverEmployee,
  TurnoverPeriod,
  TurnoverReasonId,
} from '../types';

/* ---------------------------------------------------------------------------
 * Histórico mensal · entradas e saídas por mês, de 2021 a 2026.
 * ------------------------------------------------------------------------- */

interface MonthlyHistory {
  entries: number[];
  exits: number[];
}

const HISTORY: Record<number, MonthlyHistory> = {
  2021: { entries: [1, 0, 2, 0, 0, 1, 0, 0, 1, 0, 1, 0], exits: [3, 2, 4, 150, 12, 6, 5, 4, 8, 5, 4, 3] },
  2022: { entries: [2, 3, 2, 4, 1, 3, 2, 3, 2, 3, 2, 1], exits: [4, 6, 3, 5, 4, 7, 5, 4, 6, 4, 3, 4] },
  2023: { entries: [1, 2, 1, 1, 0, 2, 1, 2, 1, 1, 1, 1], exits: [2, 1, 3, 2, 1, 2, 2, 1, 3, 2, 1, 1] },
  2024: { entries: [0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1], exits: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0] },
  2025: { entries: [3, 2, 4, 2, 3, 1, 2, 3, 2, 3, 2, 1], exits: [2, 3, 2, 1, 3, 2, 2, 3, 2, 2, 3, 1] },
  2026: { entries: [0, 2, 0, 8, 5, 2, 7, 1, 5, 0, 0, 0], exits: [2, 4, 2, 2, 1, 1, 4, 1, 3, 1, 0, 0] },
};

const FIRST_YEAR = 2021;
/** Quadro no início de 2021 · com o histórico acima, fecha outubro de 2026 em 178. */
const HEADCOUNT_AT_START = 401;

function monthValue(year: number, month: number, key: keyof MonthlyHistory): number | null {
  return HISTORY[year]?.[key][month - 1] ?? null;
}

/** Quadro no fim do mês · início do histórico + entradas - saídas acumuladas. */
function headcountAt(year: number, month: number): number {
  let headcount = HEADCOUNT_AT_START;
  for (let y = FIRST_YEAR; y <= year; y++) {
    const lastMonth = y === year ? month : 12;
    for (let m = 1; m <= lastMonth; m++) {
      headcount += (monthValue(y, m, 'entries') ?? 0) - (monthValue(y, m, 'exits') ?? 0);
    }
  }
  return headcount;
}

/** Meses do filtro que já começaram e têm histórico. */
function countedMonths(period: TurnoverPeriod, today: Date): number[] {
  return periodMonths(period).filter(
    (m) => hasPeriodStarted(period.year, m, today) && HISTORY[period.year] !== undefined,
  );
}

function sumMonths(year: number, months: number[], key: keyof MonthlyHistory): number {
  return months.reduce((sum, m) => sum + (monthValue(year, m, key) ?? 0), 0);
}

/** Divide um total por pesos sem perder unidade (maior resto). */
function distribute(total: number, weights: readonly number[]): number[] {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  if (weightSum === 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / weightSum);
  const result = raw.map(Math.floor);
  let rest = total - result.reduce((a, b) => a + b, 0);
  const byRemainder = raw
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder) {
    if (rest <= 0) break;
    result[index] += 1;
    rest -= 1;
  }
  return result;
}

/* ---------------------------------------------------------------------------
 * Contagem total no período
 * ------------------------------------------------------------------------- */

export function fetchTotalCounting(period: TurnoverPeriod, today: Date): TotalCounting {
  const months = countedMonths(period, today);
  const entries = sumMonths(period.year, months, 'entries');
  const exits = sumMonths(period.year, months, 'exits');
  const lastMonth = months.length > 0 ? months[months.length - 1] : period.startMonth - 1;
  const active =
    period.year < FIRST_YEAR
      ? HEADCOUNT_AT_START
      : lastMonth > 0
        ? headcountAt(period.year, lastMonth)
        : headcountAt(period.year - 1, 12);
  return { active, entries, exits, turnoverRate: turnoverRate(active, entries, exits) };
}

/* ---------------------------------------------------------------------------
 * Comparativo de status dos colaboradores no período
 * ------------------------------------------------------------------------- */

const TENURE_BUCKETS = {
  labels: ['Até 3 meses', '3 a 6 meses', '6 meses a 1 ano', '1 a 2 anos', '2 a 5 anos', 'Mais de 5 anos'],
  active: [12, 9, 18, 34, 61, 44],
  entries: [14, 9, 7, 0, 0, 0],
  exits: [3, 4, 5, 4, 3, 2],
};

const AGE_BUCKETS = {
  labels: ['Até 20 anos', '21 a 30 anos', '31 a 40 anos', '41 a 50 anos', '51 a 60 anos', 'Mais de 60 anos'],
  active: [6, 58, 62, 31, 16, 5],
  entries: [3, 15, 8, 3, 1, 0],
  exits: [1, 9, 6, 3, 2, 0],
};

export interface StatusComparisonParams {
  period: TurnoverPeriod;
  grouping: ComparisonGrouping;
  granularity: PeriodGranularity;
  startYear: number;
}

export function fetchStatusComparison(
  { period, grouping, granularity, startYear }: StatusComparisonParams,
  today: Date,
): StatusComparison {
  if (grouping === 'period' && granularity === 'month') {
    const months = periodMonths(period);
    const valueOf = (m: number, key: keyof MonthlyHistory) =>
      hasPeriodStarted(period.year, m, today) ? monthValue(period.year, m, key) : null;
    return {
      labels: months.map((m) => MONTH_SHORT_NAMES[m - 1]),
      entries: months.map((m) => valueOf(m, 'entries')),
      exits: months.map((m) => valueOf(m, 'exits')),
    };
  }

  if (grouping === 'period') {
    const years = yearsInRange(startYear, period.year);
    const valueOf = (year: number, key: keyof MonthlyHistory) => {
      if (!hasYearStarted(year, today) || HISTORY[year] === undefined) return null;
      const months = countedMonths({ ...period, year }, today);
      return sumMonths(year, months, key);
    };
    return {
      labels: years.map(String),
      entries: years.map((y) => valueOf(y, 'entries')),
      exits: years.map((y) => valueOf(y, 'exits')),
    };
  }

  const buckets = grouping === 'tenure' ? TENURE_BUCKETS : AGE_BUCKETS;
  const totals = fetchTotalCounting(period, today);
  const hasData = countedMonths(period, today).length > 0;
  const split = (total: number, weights: number[]) =>
    hasData ? distribute(total, weights) : weights.map(() => null);
  return {
    labels: buckets.labels,
    active: split(totals.active, buckets.active),
    entries: split(totals.entries, buckets.entries),
    exits: split(totals.exits, buckets.exits),
  };
}

/* ---------------------------------------------------------------------------
 * Inativações por tipo
 * ------------------------------------------------------------------------- */

/** Peso de cada motivo nas saídas · a conta dos prints, quase tudo "Sem motivo". */
const REASON_WEIGHTS: ReadonlyArray<{ reasonId: TurnoverReasonId; weight: number }> = [
  { reasonId: 1, weight: 20 },
  { reasonId: 5, weight: 1 },
];

function reasonCounts(exits: number) {
  const counts = distribute(exits, REASON_WEIGHTS.map((r) => r.weight));
  return REASON_WEIGHTS.map((r, i) => ({ reasonId: r.reasonId, count: counts[i] }));
}

export function fetchInactivationsByReason(
  period: TurnoverPeriod,
  today: Date,
): InactivationsByReason {
  const { exits } = fetchTotalCounting(period, today);
  let companyWide = 0;
  for (const year of Object.keys(HISTORY).map(Number)) {
    for (let m = 1; m <= 12; m++) {
      if (hasPeriodStarted(year, m, today)) companyWide += monthValue(year, m, 'exits') ?? 0;
    }
  }
  return {
    reasons: reasonCounts(exits),
    totalInactivePeriod: exits,
    totalInactiveCompanyWide: companyWide,
  };
}

/* ---------------------------------------------------------------------------
 * Tabela de usuários
 * ------------------------------------------------------------------------- */

const FIRST_NAMES = [
  'Ana', 'Bruno', 'Camila', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Henrique', 'Isabela', 'João',
  'Larissa', 'Marcos', 'Natália', 'Otávio', 'Paula', 'Rafael', 'Sabrina', 'Thiago', 'Vanessa', 'Wesley',
  'Aline', 'Beatriz', 'Caio', 'Daniela', 'Enzo', 'Fernanda', 'Gustavo', 'Helena', 'Igor', 'Juliana',
];

const LAST_NAMES = [
  'Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Carvalho', 'Ribeiro', 'Almeida', 'Gomes',
  'Martins', 'Araújo', 'Barbosa', 'Rocha', 'Costa', 'Teixeira', 'Moreira', 'Cardoso', 'Nunes', 'Mendes',
];

const JOB_ROLES = [
  'Analista de RH', 'Assistente Administrativo', 'Atendente', 'Coordenadora de Vendas', 'Desenvolvedor',
  'Analista Financeiro', 'Supervisora de Atendimento', 'Gerente de Loja', 'Auxiliar de Logística', 'Designer',
];

const DEPARTMENTS = [
  'Administrativo', 'Central de Atendimento', 'Customer Success', 'Recursos Humanos', 'TI', 'Financeiro',
  'Logística', 'Comercial',
];

const SUBSIDIARIES = ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba'];
const BOARDS = ['Operações', 'Pessoas', 'Tecnologia'];
const SECTIONALS = ['Sudeste', 'Sul'];
const CELLS = ['Célula A', 'Célula B'];

const AVATARS = [
  'amelie-laurent', 'ammar-foley', 'andi-lane', 'anita-cruz', 'archie-young', 'ava-wright', 'aysha-becker',
  'brianna-ware', 'courtney-turner', 'elijah-johnson', 'fleur-cook', 'katherine-moss', 'mia-ward',
  'nikolas-gibbons', 'phoenix', 'rene-wells', 'sienna-hewitt',
];

/** Gerador determinístico · a mesma semente dá sempre a mesma pessoa. */
function seeded(seed: number) {
  let state = (seed * 2654435761) % 4294967296;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length)];
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function slug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Uma pessoa estável por semente · lotação parcial, como na base real ("-" na tabela). */
function personFor(seed: number, entryYearMax: number): Omit<TurnoverEmployee, 'id' | 'exitDate' | 'reasonId'> {
  const random = seeded(seed);
  const first = pick(FIRST_NAMES, random);
  const last = pick(LAST_NAMES, random);
  const name = `${first} ${last}`;
  const entryYear = Math.max(2015, entryYearMax - Math.floor(random() * 6));
  const hasSubsidiary = random() < 0.4;
  const hasBoard = random() < 0.25;
  return {
    name,
    jobRole: pick(JOB_ROLES, random),
    email: `${slug(first)}.${slug(last)}${seed % 97}@empresa.com.br`,
    document: String(10000000000 + Math.floor(random() * 89999999999)),
    avatarUrl: random() < 0.35 ? `/assets/avatars/${pick(AVATARS, random)}.jpg` : undefined,
    entryDate: `${entryYear}-${pad(1 + Math.floor(random() * 12))}-${pad(1 + Math.floor(random() * 28))}`,
    department: random() < 0.9 ? pick(DEPARTMENTS, random) : undefined,
    subsidiary: hasSubsidiary ? pick(SUBSIDIARIES, random) : undefined,
    board: hasBoard ? pick(BOARDS, random) : undefined,
    sectional: hasBoard ? pick(SECTIONALS, random) : undefined,
    cell: hasBoard && random() < 0.5 ? pick(CELLS, random) : undefined,
  };
}

function inactiveEmployees(period: TurnoverPeriod, today: Date): TurnoverEmployee[] {
  const months = countedMonths(period, today);
  const people: TurnoverEmployee[] = [];
  for (const month of months) {
    const exits = monthValue(period.year, month, 'exits') ?? 0;
    for (let i = 0; i < exits; i++) {
      const seed = period.year * 1000 + month * 50 + i;
      const person = personFor(seed, period.year);
      const random = seeded(seed + 7);
      /* No mês corrente a saída não passa de hoje. */
      const isCurrentMonth = period.year === today.getFullYear() && month === today.getMonth() + 1;
      const lastDay = isCurrentMonth ? today.getDate() : 28;
      const exitDay = 1 + Math.floor(random() * lastDay);
      const exitDate = `${period.year}-${pad(month)}-${pad(exitDay)}`;
      people.push({
        ...person,
        id: `inactive-${seed}`,
        entryDate: person.entryDate < exitDate ? person.entryDate : `${period.year}-${pad(month)}-01`,
        exitDate,
        reasonId: 1,
      });
    }
  }
  /* Motivos na mesma conta do gráfico "Inativações por tipo" · os raros vão
     para as saídas mais recentes. */
  people.sort((a, b) => (b.exitDate ?? '').localeCompare(a.exitDate ?? ''));
  const counts = reasonCounts(people.length);
  let cursor = 0;
  for (const { reasonId, count } of [...counts].reverse()) {
    for (let i = 0; i < count && cursor < people.length; i++) people[cursor++].reasonId = reasonId;
  }
  return people;
}

function activeEmployees(period: TurnoverPeriod, today: Date): TurnoverEmployee[] {
  const { active } = fetchTotalCounting(period, today);
  return Array.from({ length: active }, (_, i) => {
    const seed = 500000 + i;
    return { ...personFor(seed, period.year), id: `active-${seed}` };
  });
}

export function fetchEmployees(
  type: EmployeeListType,
  period: TurnoverPeriod,
  today: Date,
): TurnoverEmployee[] {
  return type === 'inactive' ? inactiveEmployees(period, today) : activeEmployees(period, today);
}

/* ---------------------------------------------------------------------------
 * Configuração da conta
 * ------------------------------------------------------------------------- */

/** Flags da conta que o Turnover lê · `leader_can_view_turnover` no legado. */
export const ACCOUNT_FLAGS = {
  leaderCanViewTurnover: true,
} as const;
