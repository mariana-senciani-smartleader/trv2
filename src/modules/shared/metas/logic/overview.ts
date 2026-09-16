import type { CheckIn, Cycle, KeyResult, OKR } from '../types';
import { calculateOKRProgress, getKRUpdateStatus } from './progress';
import { daysSince } from './format';
import { getTeamLabel, ORG_GROUP_LABEL } from './teams';
import { getManagerForKr } from './managers';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const TEAM_STATUS_OK_THRESHOLD = 70;
const TEAM_STATUS_WARN_THRESHOLD = 40;

export type TeamStatusTone = 'ok' | 'warn' | 'late';

export interface TeamStat {
  team: string;
  percent: number;
  tone: TeamStatusTone;
  /** KRs atualizados na última semana · numerador da fração do tooltip. */
  updated: number;
  /** Total de KRs do time no ciclo · denominador da fração do tooltip. */
  total: number;
  /** V7 · true quando o grupo é um time/área (sector) · false p/ "Organização". */
  isTeam?: boolean;
}

/**
 * Mock estático de progresso semanal · ver Migration Map §12.1 (D1 sugestão A).
 * Substituir por derivação real de check-ins em fase futura.
 */
const MOCK_WEEKLY_PROGRESS: Record<number, number> = {
  1: 20,
  2: 25,
  3: 26,
  4: 29,
  5: 33,
  6: 40,
  7: 55,
};

/**
 * Configuração de semana · vem de Configurações do módulo (Admin).
 *
 * A semana do burn-up era um bloco fixo de 7 dias contado do início do ciclo, então um
 * ciclo que começava numa quarta tinha "semanas" de quarta a terça · o eixo dizia S3 e a
 * pessoa lia um período que não é semana em lugar nenhum da empresa. Aqui a semana é de
 * CALENDÁRIO, e quem manda é a configuração.
 */
export interface WeekConfig {
  /**
   * Dia que ABRE a semana · 0 = domingo ... 6 = sábado.
   *
   * É o único parâmetro: a semana tem SEMPRE os sete dias. Houve uma versão com
   * sábado e domingo desligáveis (19/08 a 15/09/2026) · saiu porque semana de cinco
   * dias fazia o eixo do burn-up e o denominador da Referência medirem coisas
   * diferentes do calendário que a empresa usa, e o ganho não pagava a confusão.
   *
   * Este dia é também o **dia de referência da notificação de check-in** · é a partir
   * dele que a cadência de cada perfil é contada (ver `logic/settings.ts`). Houve uma
   * versão (15/09/2026) em que os dois foram separados em controles diferentes · voltou
   * a ser um só por decisão do PO: duas perguntas parecidas na mesma tela custavam mais
   * do que a flexibilidade que davam.
   */
  startsOn: number;
}

/** Semana de SEGUNDA a domingo · o padrão do ritual de trabalho, não o do calendário.
 *  A semana do ciclo é também o dia em que a cobrança de check-in sai, e cobrar no
 *  domingo não faz sentido nenhum · é isso que decide o default, não o calendário. */
export const DEFAULT_WEEK_CONFIG: WeekConfig = {
  startsOn: 1,
};

/** Domingo a sábado, na ordem de `Date.getDay()` · rótulo do seletor e da prévia. */
export const WEEKDAY_LABELS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
] as const;

/**
 * "De quando a quando vai a semana", já resolvido · é o que a tela de Configurações
 * mostra de volta pra pessoa.
 *
 * Com a semana sempre cheia, a conta é só `startsOn` e o dia anterior a ele. Continua
 * como função (e não como interpolação na tela) porque a prévia, o eixo do gráfico e a
 * cadência da notificação têm que falar do mesmo intervalo · duas derivações divergiriam
 * na primeira mudança de regra.
 */
export function describeWeekConfig(config: WeekConfig): {
  fromLabel: string;
  toLabel: string;
  countedDays: number;
} {
  return {
    fromLabel: WEEKDAY_LABELS[config.startsOn],
    toLabel: WEEKDAY_LABELS[(config.startsOn + 6) % 7],
    countedDays: 7,
  };
}

export interface CycleWeek {
  /** 1-based · o "S3" do eixo. */
  index: number;
  /** Dias CONTADOS da semana, já recortados pelo ciclo · de 1 a 7. */
  days: Date[];
}

export interface CycleWeekGrid {
  weeks: CycleWeek[];
  /** Total de dias CONTADOS do ciclo · é o denominador da Referência. */
  totalDays: number;
  /** Dias contados acumulados até o FIM de cada semana · alinhado a `weeks`. */
  cumulativeDays: number[];
}

export interface BurnUpData {
  xLabels: string[];
  /**
   * Posição de cada ponto no eixo X, de 0 a 1 · **é o que mantém o dia com tamanho
   * constante na escala.**
   *
   * Espaçar as semanas por igual parecia natural e produzia quina: S1 tem 4 dias (recorte
   * do início do ciclo) e as do meio têm 7, então o mesmo espaço horizontal valia avanço
   * diferente e a Referência mudava de inclinação nas duas pontas. Posicionando por DIA
   * ACUMULADO, cada dia contado ocupa a mesma largura e vale o mesmo avanço · a
   * Referência vira a diagonal exata do plot. O preço é rótulo de semana em espaçamento
   * irregular, que é honesto: a semana curta é mais estreita porque tem menos dia.
   */
  positions: number[];
  reference: number[];
  realized: number[];
  /** Total de semanas do ciclo inteiro · pode diferir das xLabels (que truncam). */
  totalWeeks: number;
}

/**
 * Burn-up · monta as séries até a última semana com dado mock.
 *
 * Truncar (em vez de preencher faltantes com null/NaN) é necessário porque
 * o `LineChart` do `@smartleader/ui` espera `data: number[]` e calcula o
 * domínio Y via `Math.max(0, ...flatten(data))` · qualquer NaN/undefined
 * propaga para todos os ticks (vira `NaN%`). Visualmente comunica "evolução
 * até a semana atual", próximo ao que o V4 fazia com `connectNulls={false}`.
 */
export function computeBurnUpData(
  cycle: Cycle,
  isV7 = false,
  currentProgress?: number,
  simulatedTodayMs?: number,
  weekConfig?: WeekConfig,
): BurnUpData {
  const start = new Date(cycle.startDate);
  const end = new Date(cycle.endDate);
  /* V7 · semanas de CALENDÁRIO, na configuração do módulo. As versões antigas ficam no
     bloco fixo de 7 dias contado do início do ciclo · elas são referência congelada do
     teste A/B, e mudar o eixo delas apagaria o que se está comparando. */
  const grid = isV7 ? buildCycleWeekGrid(cycle, weekConfig ?? DEFAULT_WEEK_CONFIG) : null;
  const totalWeeks = grid
    ? grid.weeks.length
    : Math.max(1, Math.ceil((end.getTime() - start.getTime()) / WEEK_MS));

  const mockWeeks = Object.keys(MOCK_WEEKLY_PROGRESS)
    .map(k => Number(k))
    .filter(n => Number.isFinite(n) && n >= 1 && n <= totalWeeks);
  const lastDefinedWeek = mockWeeks.length > 0 ? Math.max(...mockWeeks) : 0;
  /* Semana atual · o mock de progresso para na semana 7, mas o ciclo é um trimestre de
     calendário (~13 semanas), então no início do trimestre a semana 7 ainda está no
     futuro. Cortar pelas semanas decorridas mantém a linha Realizado (e o marcador
     "Hoje" do V7, que sai de onde ela termina) em cima do presente. Sem
     `simulatedTodayMs` o comportamento antigo é preservado. */
  const elapsedWeeks =
    simulatedTodayMs != null
      ? grid
        ? elapsedCalendarWeeks(grid.weeks, simulatedTodayMs)
        : Math.ceil((simulatedTodayMs - start.getTime()) / WEEK_MS)
      : lastDefinedWeek;
  const currentWeek = Math.max(1, Math.min(lastDefinedWeek, elapsedWeeks));

  // Realizado · vai só até a semana atual (último dado mock). Idêntico nas duas
  // variantes · é a linha verde que comunica "estamos na semana N".
  const realized: number[] = [0];
  let lastRealized = 0;
  for (let i = 1; i <= currentWeek; i++) {
    const value = MOCK_WEEKLY_PROGRESS[i];
    if (typeof value === 'number') lastRealized = value;
    realized.push(lastRealized);
  }

  // Último ponto Realizado = progresso REAL do ciclo (quando fornecido), pra a
  // "Saúde do Ciclo" bater com o anel da tela OKR. Sem isso, terminava no mock.
  if (currentProgress != null && realized.length > 0) {
    realized[realized.length - 1] = Math.round(currentProgress);
  }

  // V7 · eixo cobre o ciclo inteiro (S0..S{totalWeeks}) e a Referência sobe de
  // 0 a 100% ao longo de todo o ciclo (referência até o atingimento total). O
  // Realizado (array mais curto) para na semana atual · o LineChart plota cada
  // série pelo próprio índice (x = i * passo, passo derivado das xLabels), então
  // a linha verde termina em S{currentWeek} mesmo com o eixo indo até S{totalWeeks}.
  // Outras versões · trunca o eixo na semana atual (comportamento original).
  const axisWeeks = isV7 ? totalWeeks : currentWeek;

  const xLabels = ['S0', ...Array.from({ length: axisWeeks }, (_, i) => `S${i + 1}`)];
  /* Posição X por DIA ACUMULADO · ver a nota em `BurnUpData.positions`. */
  const positions = grid
    ? [0, ...grid.cumulativeDays.slice(0, axisWeeks).map(days => days / grid.totalDays)]
    : Array.from({ length: axisWeeks + 1 }, (_, i) => (axisWeeks > 0 ? i / axisWeeks : 0));

  /* A Referência É a posição · sendo `p * 100`, ela é por construção a diagonal do plot
     (X e Y saem do mesmo número), e nenhum arredondamento ou contagem de semana pode
     torcê-la. O valor de UM dia é dinâmico: 100 ÷ dias contados, então desligar sábado e
     domingo faz cada dia restante valer mais, sem mudar a inclinação da reta. */
  const reference = positions.map(p => Math.min(100, p * 100));

  return { xLabels, positions, reference, realized, totalWeeks };
}

/** Sem caixa e sem acento · "responsavel" acha "Responsável". */
function normalizeSearch(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}

/**
 * Busca livre da Overview · devolve `null` quando não há query (o caller trata como
 * "sem filtro", em vez de cada lista repetir o `trim().length === 0`).
 */
export function createOverviewMatcher(
  query: string,
): ((...fields: (string | undefined)[]) => boolean) | null {
  const q = normalizeSearch(query.trim());
  if (q.length === 0) return null;
  return (...fields) => fields.some(field => !!field && normalizeSearch(field).includes(q));
}

export interface DailyBurnUpData {
  /** Rótulos curtos dos dias ("Seg 12") · eixo X do zoom. */
  xLabels: string[];
  /** Rótulo longo por dia ("segunda-feira, 12 de maio") · título do tooltip. */
  longLabels: string[];
  /** Posição 0..1 de cada dia · uniforme aqui, porque no zoom todo ponto é um dia contado. */
  positions: number[];
  reference: number[];
  realized: number[];
  /** "S5" · o mesmo rótulo que aparece no eixo do gráfico do ciclo. */
  weekLabel: string;
  /** "12 a 18 de maio" · período coberto pela semana. */
  rangeLabel: string;
  /** Índice do dia de "hoje" dentro da semana · -1 quando hoje está fora dela. */
  todayIndex: number;
  /** true se ALGUM check-in caiu nesta semana · sem eles a subida é distribuída
   *  em partes iguais e o gráfico não sabe dizer em que dia o avanço aconteceu. */
  hasCheckIns: boolean;
}

/** Meia-noite local · comparar dias sem que a hora do check-in interfira. */
function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** "Seg 12" · dia da semana abreviado (sem ponto) + dia do mês. */
function shortDayLabel(date: Date): string {
  const weekday = date
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '');
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${date.getDate()}`;
}

function longDayLabel(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/**
 * Semanas de CALENDÁRIO do ciclo, recortadas nas duas pontas.
 *
 * A primeira semana começa no primeiro dia do ciclo, seja ele que dia da semana for, e
 * termina no dia que FECHA a semana de calendário (sábado, no padrão). Da segunda em
 * diante são semanas cheias, e a última termina no último dia do ciclo. É por isso que
 * `days` tem de 1 a 7 posições e não 7 sempre: semana recortada é semana curta, não
 * semana que invade o mês vizinho.
 *
 * Todos os sete dias entram · a semana não tem mais dias desligáveis (ver `WeekConfig`).
 */
export function buildCycleWeekGrid(
  cycle: Cycle,
  config: WeekConfig = DEFAULT_WEEK_CONFIG,
): CycleWeekGrid {
  const start = startOfDay(new Date(cycle.startDate));
  const end = startOfDay(new Date(cycle.endDate));
  const weeks: CycleWeek[] = [];
  const cumulativeDays: number[] = [];
  let cumulative = 0;

  for (let cursor = start; cursor.getTime() <= end.getTime(); ) {
    /* Distância até o dia que fecha a semana de calendário do cursor · com
       `startsOn` = 0 (domingo) o fechamento é sábado, e `(0 + 6 - dia + 7) % 7`
       devolve 0 quando o cursor já É o sábado. */
    const toWeekEnd = (config.startsOn + 6 - cursor.getDay() + 7) % 7;
    const weekEnd = addDays(cursor, toWeekEnd);
    const last = weekEnd.getTime() < end.getTime() ? weekEnd : end;

    const days: Date[] = [];
    for (let day = cursor; day.getTime() <= last.getTime(); day = addDays(day, 1)) {
      days.push(day);
    }
    /* Semana que ficou sem nenhum dia contado não vira ponto no eixo · acontece quando o
       recorte pega só o fim de semana e ele está desligado. Sem isto o eixo teria um S
       vazio, e clicar nele abriria um zoom de zero dias. */
    if (days.length > 0) {
      cumulative += days.length;
      weeks.push({ index: weeks.length + 1, days });
      cumulativeDays.push(cumulative);
    }
    cursor = addDays(last, 1);
  }

  /* Ciclo inteiro em dia não contado (só faz sentido num ciclo de 1 ou 2 dias caindo no
     fim de semana desligado) · conta tudo, porque um gráfico vazio esconde o ciclo em
     vez de explicar a configuração. */
  if (weeks.length === 0) return buildCycleWeekGrid(cycle, DEFAULT_WEEK_CONFIG);

  return { weeks, totalDays: cumulative, cumulativeDays };
}

/**
 * Referência · a reta contínua 0→100% do ciclo, avaliada no N-ésimo dia contado.
 *
 * **Sem arredondar**, e é o ponto todo desta função. Arredondando por dia, um ciclo de 91
 * dias dava passos desiguais (o dia 15 caía em 16,48% → 16 e o 16 em 17,58% → 18), então
 * o primeiro passo valia 2 pontos e os seguintes 1 · a "reta" ganhava um joelho visível
 * no segundo dia. Quem arredonda é a EXIBIÇÃO (tooltip e ticks), não a série.
 */
function referenceAt(dayNumber: number, totalDays: number): number {
  return Math.min(100, (dayNumber / Math.max(1, totalDays)) * 100);
}

/** Quantas semanas já COMEÇARAM até a data · 0 antes do ciclo. */
function elapsedCalendarWeeks(weeks: CycleWeek[], todayMs: number): number {
  const today = startOfDay(new Date(todayMs)).getTime();
  let elapsed = 0;
  for (const week of weeks) {
    if (week.days[0].getTime() <= today) elapsed = week.index;
  }
  return elapsed;
}

/** "12 a 18 de maio" · sem repetir o mês quando os dois extremos são do mesmo. */
function rangeLabelFor(from: Date, to: Date): string {
  const month = (d: Date) => d.toLocaleDateString('pt-BR', { month: 'long' });
  return from.getMonth() === to.getMonth()
    ? `${from.getDate()} a ${to.getDate()} de ${month(to)}`
    : `${from.getDate()} de ${month(from)} a ${to.getDate()} de ${month(to)}`;
}

/**
 * Zoom do burn-up · abre UMA semana (`weekIndex`, 1-based, o "S5" do eixo) em
 * seus 7 dias.
 *
 * Duas séries, duas origens diferentes de propósito:
 *
 * - **Referência** é EXATA · a reta 0→100% do ciclo avaliada por dia. Não depende
 *   de mock nenhum, é só aritmética das datas do ciclo.
 * - **Realizado** é ANCORADO na curva semanal: começa no valor do fim da semana
 *   anterior e termina exatamente no valor daquela semana no gráfico do ciclo. O
 *   avanço no meio é distribuído pelos dias em que houve check-in de verdade
 *   (peso = quantos check-ins caíram no dia) · semana sem check-in cai em
 *   distribuição igual. Ancorar nos extremos é o que impede o zoom de contradizer
 *   o gráfico de cima: enquanto o semanal for mock (ver `MOCK_WEEKLY_PROGRESS` e
 *   pendência "Burn-up real"), derivar o diário só dos check-ins mostraria outro
 *   número no mesmo ponto. Quando o semanal virar real, esta função continua
 *   válida sem mudança · ela lê o semanal, não o mock.
 *
 * A linha Realizado é truncada em "hoje" (mesma regra do gráfico do ciclo · o
 * `LineChart` plota por índice, então a série mais curta simplesmente termina no
 * presente).
 */
export function computeWeekDailyBurnUp(
  cycle: Cycle,
  weekIndex: number,
  checkIns: CheckIn[],
  currentProgress?: number,
  simulatedTodayMs?: number,
  weekConfig?: WeekConfig,
): DailyBurnUpData {
  const weekly = computeBurnUpData(cycle, true, currentProgress, simulatedTodayMs, weekConfig);
  const grid = buildCycleWeekGrid(cycle, weekConfig ?? DEFAULT_WEEK_CONFIG);
  /* Clamp em vez de confiar no caller · o índice vem de clique no eixo, mas trocar a
     configuração de semana muda quantas semanas existem, e um zoom aberto na S14 de uma
     grade que agora tem 13 quebraria em `days[0]`. */
  const week = grid.weeks[Math.min(Math.max(1, weekIndex), grid.weeks.length) - 1];
  const days = week.days;
  /* Dias contados antes desta semana · é o deslocamento da Referência na reta do ciclo. */
  const daysBefore = week.index > 1 ? grid.cumulativeDays[week.index - 2] : 0;

  const baseline = weekly.realized[weekIndex - 1] ?? 0;
  const target = weekly.realized[weekIndex] ?? baseline;
  const delta = target - baseline;

  // Peso por dia · quantos check-ins caíram naquele dia do calendário.
  const perDay = days.map(
    day =>
      checkIns.filter(
        ci => startOfDay(new Date(ci.createdAt)).getTime() === day.getTime(),
      ).length,
  );
  const totalWeight = perDay.reduce((acc, n) => acc + n, 0);
  const hasCheckIns = totalWeight > 0;

  let cumulative = 0;
  const realizedFull = days.map((_, i) => {
    /* Sem check-in a subida é distribuída em partes iguais entre os dias DESTA semana ·
       dividir por 7 fixo deixaria a semana curta (recortada, ou sem fim de semana)
       terminar antes do valor da semana no gráfico de cima. */
    cumulative += hasCheckIns ? perDay[i] / totalWeight : 1 / days.length;
    return Math.round(baseline + delta * Math.min(1, cumulative));
  });

  const today = startOfDay(
    simulatedTodayMs != null ? new Date(simulatedTodayMs) : new Date(),
  );
  const todayIndex = days.findIndex(day => day.getTime() === today.getTime());
  // Semana no futuro (nem começou) devolve série vazia · semana corrente para em hoje.
  const lastPlotted =
    todayIndex >= 0
      ? todayIndex
      : today.getTime() > days[days.length - 1].getTime()
        ? days.length - 1
        : -1;

  const reference = days.map((_, i) => referenceAt(daysBefore + i + 1, grid.totalDays));
  /* Uniforme · todo ponto do zoom é um dia contado, então largura igual já é dia de
     tamanho igual. O passo entre dois dias é sempre `100 / totalDays`, o mesmo do eixo do
     ciclo · é isso que faz o zoom não contradizer o gráfico de cima. */
  const positions = days.map((_, i) => (days.length > 1 ? i / (days.length - 1) : 0));

  return {
    xLabels: days.map(shortDayLabel),
    longLabels: days.map(longDayLabel),
    positions,
    reference,
    realized: realizedFull.slice(0, lastPlotted + 1),
    weekLabel: `S${week.index}`,
    rangeLabel: rangeLabelFor(days[0], days[days.length - 1]),
    todayIndex,
    hasCheckIns,
  };
}

export interface WeekUpdate {
  krId: string;
  /** ÚLTIMO check-in do KR na semana · é o valor com que ele terminou a semana. */
  checkIn: CheckIn;
  /** Quantos check-ins o KR recebeu na semana · o card só diz quando é mais de um. */
  count: number;
}

export interface WeekUpdatesData {
  /** "12 a 18 de julho" · o mesmo rótulo do cabeçalho do zoom. */
  rangeLabel: string;
  /**
   * Dia recortado ("quarta-feira, 15 de julho") · `null` quando a lista é da semana
   * inteira. Vem daqui, e não do parent, porque quem sabe QUAIS dias a semana tem é a
   * grade (o fim de semana é desligável) · o parent só guarda o índice.
   */
  dayLabel: string | null;
  /** Um item por KR, mais recente primeiro. */
  updates: WeekUpdate[];
}

/**
 * KRs que ANDARAM na semana aberta no burn-up.
 *
 * É a contrapartida da lista de pendências: fora do zoom a Overview cobra quem não
 * atualizou, e dentro dele responde "o que produziu esta subida?". As duas perguntas não
 * cabem na mesma lista · a de pendências é sobre ausência, esta é sobre movimento.
 *
 * **Um item por KR, não por check-in.** Um KR com três check-ins na semana apareceria três
 * vezes, e a lista deixaria de ser "quais KRs andaram" pra ser um extrato · o valor que
 * interessa é o com que ele TERMINOU a semana. A contagem fica no item, pra não perder que
 * houve mais de um toque.
 */
export function computeWeekUpdates(
  cycle: Cycle,
  weekIndex: number,
  checkIns: CheckIn[],
  weekConfig?: WeekConfig,
  /**
   * Terceiro nível do drill-down · índice do dia DENTRO da semana (o mesmo índice do eixo
   * X do zoom). `null`/`undefined` mantém a lista na semana inteira.
   */
  dayIndex?: number | null,
): WeekUpdatesData {
  const grid = buildCycleWeekGrid(cycle, weekConfig ?? DEFAULT_WEEK_CONFIG);
  const week = grid.weeks[Math.min(Math.max(1, weekIndex), grid.weeks.length) - 1];
  const days = week.days;
  /* Fora da grade o recorte de dia é IGNORADO (volta pra semana inteira) e não clampado
     como o índice da semana: desligar o fim de semana encurta a semana de 7 pra 5 dias, e
     clampar mostraria o dado de uma sexta sob o rótulo de um sábado que já não conta ·
     mentir sobre QUAL dia é pior que perder um nível do drill-down. */
  const scopedDay = dayIndex != null ? days[dayIndex] : undefined;
  /* Conjunto de dias CONTADOS · check-in que caiu em dia desligado (sábado, com o fim de
     semana fora) não entra, pela mesma razão que ele não entra no denominador da
     Referência: a semana configurada é o recorte, e a lista tem que concordar com o eixo.
     Com um dia aberto o conjunto tem UM elemento · o resto da função não muda, então
     `count` passa a contar os check-ins daquele dia sem nenhum `if` a mais. */
  const dayKeys = new Set((scopedDay ? [scopedDay] : days).map(day => day.getTime()));

  const latest = new Map<string, WeekUpdate>();
  for (const checkIn of checkIns) {
    const at = new Date(checkIn.createdAt);
    if (!dayKeys.has(startOfDay(at).getTime())) continue;
    const current = latest.get(checkIn.krId);
    if (!current) {
      latest.set(checkIn.krId, { krId: checkIn.krId, checkIn, count: 1 });
      continue;
    }
    const isNewer = at.getTime() > new Date(current.checkIn.createdAt).getTime();
    latest.set(checkIn.krId, {
      krId: checkIn.krId,
      checkIn: isNewer ? checkIn : current.checkIn,
      count: current.count + 1,
    });
  }

  const updates = [...latest.values()].sort(
    (a, b) =>
      new Date(b.checkIn.createdAt).getTime() - new Date(a.checkIn.createdAt).getTime(),
  );

  return {
    rangeLabel: rangeLabelFor(days[0], days[days.length - 1]),
    dayLabel: scopedDay ? longDayLabel(scopedDay) : null,
    updates,
  };
}

export function computeTeamStats(cycleOkrs: OKR[], parentKrs: KeyResult[]): TeamStat[] {
  const teams = [...new Set(cycleOkrs.map(o => o.owner))];
  return teams.map(team => {
    const teamOkrs = cycleOkrs.filter(o => o.owner === team);
    const teamKrs = parentKrs.filter(kr => teamOkrs.some(o => o.id === kr.okrId));
    const updated = teamKrs.filter(kr => getKRUpdateStatus(kr) === 'updated').length;
    const total = teamKrs.length;
    const percent = total > 0 ? Math.round((updated / total) * 100) : 0;
    const tone: TeamStatusTone =
      percent >= TEAM_STATUS_OK_THRESHOLD
        ? 'ok'
        : percent >= TEAM_STATUS_WARN_THRESHOLD
          ? 'warn'
          : 'late';
    return { team, percent, tone, updated, total };
  });
}

/**
 * V7 · agrupa por time/área (o `sector` do OKR de Time · OKRs de Organização
 * caem em "Organização"), refletindo o chip de time da tela de OKRs · em vez de
 * agrupar por owner-pessoa como o computeTeamStats original.
 */
/**
 * Grupo a que o OKR pertence no gráfico "Status de KRs atualizados por time".
 *
 * Existe como função porque o gráfico virou FILTRO (clicar num setor recorta a Overview):
 * a barra e o recorte têm que concordar sobre o que é "Marketing", e duas cópias da regra
 * divergiriam no primeiro squad renomeado. `cycleOkrs` precisa ser a lista INTEIRA mesmo
 * quando já se está filtrando · é ela que enumera "Squad 1/2/...".
 */
export function teamGroupKey(okr: OKR, cycleOkrs: OKR[]): string {
  return okr.ownerType === 'team'
    ? (getTeamLabel(okr, cycleOkrs) ?? okr.owner)
    : ORG_GROUP_LABEL;
}

/**
 * Sobe cada id de KR até o KR RAIZ dele.
 *
 * O status por time conta KRs raiz (`filterParentKrs`), mas o check-in acontece na FOLHA:
 * sem subir, um sub-KR atualizado não marcaria time nenhum. É a mesma consolidação que o
 * Provider faz no `lastCheckinDate` do KR de origem · aqui ela é refeita por id porque o
 * recorte é de período, e o campo do KR só guarda o último check-in.
 */
export function rootKrIdsOf(krIds: Iterable<string>, cycleKrs: KeyResult[]): Set<string> {
  const byId = new Map(cycleKrs.map(kr => [kr.id, kr]));
  const roots = new Set<string>();
  for (const id of krIds) {
    let current = byId.get(id);
    /* Teto de profundidade · a árvore de KR é rasa (KR de origem + sub-KR), e um
       `parentKrId` circular (dado inconsistente) travaria a Overview inteira num loop. */
    let guard = 0;
    while (current?.parentKrId && guard < 10) {
      const parent = byId.get(current.parentKrId);
      if (!parent) break;
      current = parent;
      guard += 1;
    }
    if (current) roots.add(current.id);
  }
  return roots;
}

export function computeTeamStatsV7(
  cycleOkrs: OKR[],
  parentKrs: KeyResult[],
  /**
   * Recorte de PERÍODO (drill-down do burn-up) · ids de KR raiz com check-in no período.
   *
   * Presente: `updated` conta só esses, e grupo SEM nenhum sai da lista · dentro do zoom a
   * pergunta virou "quem se moveu nesta semana", e time parado não é linha com 0%, é linha
   * que não existe naquele recorte. Ausente: métrica do ciclo ("atualizado" pelo
   * `getKRUpdateStatus`, relativo a hoje) e todos os grupos aparecem.
   */
  periodUpdatedRootKrIds?: Set<string>,
): TeamStat[] {
  const groups = new Map<string, { okrIds: Set<string>; isTeam: boolean }>();
  cycleOkrs.forEach(okr => {
    const isTeam = okr.ownerType === 'team';
    // "Squad" vira "Squad 1/2/..." (enumerado por criação) · squads separados no gráfico.
    const key = teamGroupKey(okr, cycleOkrs);
    const group = groups.get(key) ?? { okrIds: new Set<string>(), isTeam };
    group.okrIds.add(okr.id);
    groups.set(key, group);
  });

  return [...groups.entries()]
    .map(([team, { okrIds, isTeam }]) => {
    const teamKrs = parentKrs.filter(kr => okrIds.has(kr.okrId));
    const updated = periodUpdatedRootKrIds
      ? teamKrs.filter(kr => periodUpdatedRootKrIds.has(kr.id)).length
      : teamKrs.filter(kr => getKRUpdateStatus(kr) === 'updated').length;
    const total = teamKrs.length;
    const percent = total > 0 ? Math.round((updated / total) * 100) : 0;
    const tone: TeamStatusTone =
      percent >= TEAM_STATUS_OK_THRESHOLD
        ? 'ok'
        : percent >= TEAM_STATUS_WARN_THRESHOLD
          ? 'warn'
          : 'late';
    return { team, percent, tone, updated, total, isTeam };
    })
    .filter(stat => !periodUpdatedRootKrIds || stat.updated > 0);
}

/** Dias desde o último check-in (ou criação, se nunca atualizou). */
function krStaleDays(kr: KeyResult, now: Date): number {
  const sinceCheckin = daysSince(kr.lastCheckinDate, now);
  return Number.isFinite(sinceCheckin) ? sinceCheckin : daysSince(kr.createdAt, now);
}

/** KRs sem atualização, ordenados do mais atrasado pro menos. */
export function computePendingKrs(parentKrs: KeyResult[], now: Date = new Date()): KeyResult[] {
  return parentKrs
    // "Bloquear check-in" ativo · check-in restrito ao Admin · não faz sentido cobrar
    // o responsável (que não pode registrar), então o KR não gera notificação de
    // atualização (check-in). Um KR de origem já não faz check-in (não é folha, nem
    // entra aqui); seus sub-KRs são folhas próprias e seguem notificando atraso quando
    // não estão bloqueados. "Bloquear edição" NÃO afeta notificação.
    .filter(kr => !kr.checkInLocked)
    .filter(kr => getKRUpdateStatus(kr, now) !== 'updated')
    .sort((a, b) => krStaleDays(b, now) - krStaleDays(a, now));
}

export interface ResponsibleEntry {
  /** = `name` · a entrada é CONSOLIDADA por colaborador (ver `computeResponsibleMap`). */
  key: string;
  name: string;
  /**
   * Times DISTINTOS dos KRs pendentes da pessoa, **mais atrasado primeiro** · a mesma
   * pessoa pode ter KR em mais de um time (emprestada a um squad, por exemplo). A ordem é
   * por atraso porque o card existe pra cobrar: o time onde ela está mais parada é o que
   * tem que aparecer entre os 3 primeiros badges.
   */
  teams: string[];
  /**
   * Gestores DISTINTOS · KRs de OKRs diferentes têm gestores diferentes. Com mais de um o
   * card SUPRIME o nome (não existe "o gestor" dessa pessoa nesse recorte) e mostra só os
   * times · ver `ResponsiblePendingCard`.
   */
  managers: string[];
  days: number;
  count: number;
  /**
   * KRs que ESTA entrada contou · o modal de detalhe filtra por eles.
   *
   * Existe pra não haver duas versões da regra de agrupamento: `count` do card e a lista
   * do modal saem da mesma contagem, não de duas condições parecidas escritas em lugares
   * diferentes.
   */
  krIds: string[];
}

/**
 * Uma linha por COLABORADOR · consolidado, não por colaborador + time.
 *
 * Era por `responsável + time`, e a mesma pessoa com KR pendente em dois times rendia duas
 * linhas: a Overview cobrava a mesma pessoa em dois lugares, com contagens parciais ("1 KR"
 * e "1 KR" em vez de "2 KRs"), e nenhuma das duas respondia "quanto o Diego está devendo".
 * O recorte de time continua legível pelos badges da linha.
 *
 * `days` é o MAIOR atraso da pessoa (o pior caso é o que cobra), `count` é o total de KRs
 * pendentes dela, e `teams`/`managers` são os conjuntos distintos.
 */
export function computeResponsibleMap(
  pendingKrs: KeyResult[],
  cycleOkrs: OKR[],
  cycleKrs: KeyResult[],
  now: Date = new Date(),
): ResponsibleEntry[] {
  /* Acumulador com o atraso POR TIME · a ordem dos badges é por atraso, e isso não sai de
     um `string[]` simples. O `Map` também garante distinção sem perder a ordem de chegada
     (usada como último critério de desempate). */
  interface Acc {
    name: string;
    days: number;
    count: number;
    krIds: string[];
    teams: Map<string, { days: number; count: number }>;
    managers: Set<string>;
  }
  const map = new Map<string, Acc>();

  pendingKrs.forEach(kr => {
    const okr = cycleOkrs.find(o => o.id === kr.okrId);
    const isTeam = okr?.ownerType === 'team';
    const teamLabel = okr
      ? isTeam
        ? (getTeamLabel(okr, cycleOkrs) ?? 'Time')
        : ORG_GROUP_LABEL
      : '';
    const sinceCheckin = daysSince(kr.lastCheckinDate, now);
    const sinceCreated = daysSince(kr.createdAt, now);
    const days = Number.isFinite(sinceCheckin) ? sinceCheckin : sinceCreated;
    const manager = getManagerForKr(kr, cycleOkrs, cycleKrs);

    const acc =
      map.get(kr.responsible) ??
      {
        name: kr.responsible,
        days: 0,
        count: 0,
        krIds: [],
        teams: new Map<string, { days: number; count: number }>(),
        managers: new Set<string>(),
      };
    acc.days = Math.max(acc.days, days);
    acc.count += 1;
    acc.krIds.push(kr.id);
    if (teamLabel) {
      const team = acc.teams.get(teamLabel) ?? { days: 0, count: 0 };
      team.days = Math.max(team.days, days);
      team.count += 1;
      acc.teams.set(teamLabel, team);
    }
    /* Gestor igual à própria pessoa não entra · ela não se cobra, e contá-lo faria um
       "mais de um gestor" falso (suprimindo o nome do gestor de verdade). */
    if (manager && manager !== kr.responsible) acc.managers.add(manager);
    map.set(kr.responsible, acc);
  });

  return [...map.values()]
    .map(acc => ({
      key: acc.name,
      name: acc.name,
      teams: [...acc.teams.entries()]
        .sort(([, a], [, b]) => b.days - a.days || b.count - a.count)
        .map(([label]) => label),
      managers: [...acc.managers],
      days: acc.days,
      count: acc.count,
      krIds: acc.krIds,
    }))
    .sort((a, b) => b.count - a.count || b.days - a.days);
}

/**
 * Apenas KRs raiz, do ciclo, ativos. Pra alimentar Overview helpers.
 */
export function filterParentKrs(cycleKrs: KeyResult[]): KeyResult[] {
  return cycleKrs.filter(kr => kr.active && !kr.parentKrId);
}

/**
 * KRs folha (ativos, sem sub-KRs ativos) · os únicos que recebem check-in. O KR
 * de origem com desdobramentos NÃO faz check-in (resultado/status vêm dos sub-KRs), por
 * isso só as folhas entram nas listas de pendência da Overview (KRs sem
 * atualização · Responsáveis por KRs sem atualização). Inclui KR raiz sem sub-KRs
 * e sub-KRs · exclui o KR de origem que tem sub-KRs.
 */
export function filterLeafKrs(cycleKrs: KeyResult[]): KeyResult[] {
  const parentsWithChildren = new Set(
    cycleKrs
      .filter(kr => kr.active && kr.parentKrId)
      .map(kr => kr.parentKrId as string),
  );
  return cycleKrs.filter(kr => kr.active && !parentsWithChildren.has(kr.id));
}

/**
 * true se o KR tem ao menos um sub-KR ativo · logo é KR de origem (com desdobramentos) e
 * NÃO faz check-in (o check-in é feito nos sub-KRs). Usado pra esconder o CTA de
 * Check-in do KR de origem no detalhe e na árvore.
 */
export function krHasChildren(krId: string, cycleKrs: KeyResult[]): boolean {
  // Sub-KRs não-excluídos contam (ativos e encerrados) · enquanto houver algum, a origem
  // segue decomposta (check-in nos sub-KRs, não direto). Só o excluído (soft-delete) sai.
  return cycleKrs.some(kr => !kr.deleted && kr.parentKrId === krId);
}

/**
 * Progresso consolidado do ciclo · média do progresso de TODOS os OKRs do ciclo
 * (org + time). Fonte única usada pelo anel da tela OKR e pela linha "Realizado"
 * da Saúde do Ciclo no Overview · garante que os dois mostrem o mesmo número.
 */
export function computeCycleProgress(cycleOkrs: OKR[], cycleKrs: KeyResult[]): number {
  if (cycleOkrs.length === 0) return 0;
  const sum = cycleOkrs.reduce((acc, o) => acc + calculateOKRProgress(o.id, cycleKrs), 0);
  return Math.round(sum / cycleOkrs.length);
}

export function computeAverageOrgProgress(orgOkrs: OKR[], cycleKrs: KeyResult[]): number {
  if (orgOkrs.length === 0) return 0;
  const sum = orgOkrs.reduce(
    (acc, okr) => acc + calculateOKRProgress(okr.id, cycleKrs),
    0,
  );
  return Math.round(sum / orgOkrs.length);
}
