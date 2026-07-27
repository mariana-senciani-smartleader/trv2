import type { Cycle, KeyResult, OKR } from '../types';
import { calculateOKRProgress, getKRUpdateStatus } from './progress';
import { daysSince } from './format';
import { getTeamLabel } from './teams';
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

export interface BurnUpData {
  xLabels: string[];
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
): BurnUpData {
  const start = new Date(cycle.startDate);
  const end = new Date(cycle.endDate);
  const totalWeeks = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / WEEK_MS));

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
      ? Math.ceil((simulatedTodayMs - start.getTime()) / WEEK_MS)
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
  const reference = [
    0,
    ...Array.from({ length: axisWeeks }, (_, i) =>
      Math.round(((i + 1) / totalWeeks) * 100),
    ),
  ];

  return { xLabels, reference, realized, totalWeeks };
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
export function computeTeamStatsV7(cycleOkrs: OKR[], parentKrs: KeyResult[]): TeamStat[] {
  const groups = new Map<string, { okrIds: Set<string>; isTeam: boolean }>();
  cycleOkrs.forEach(okr => {
    const isTeam = okr.ownerType === 'team';
    // "Squad" vira "Squad 1/2/..." (enumerado por criação) · squads separados no gráfico.
    const key = isTeam ? (getTeamLabel(okr, cycleOkrs) ?? okr.owner) : 'Organização';
    const group = groups.get(key) ?? { okrIds: new Set<string>(), isTeam };
    group.okrIds.add(okr.id);
    groups.set(key, group);
  });

  return [...groups.entries()].map(([team, { okrIds, isTeam }]) => {
    const teamKrs = parentKrs.filter(kr => okrIds.has(kr.okrId));
    const updated = teamKrs.filter(kr => getKRUpdateStatus(kr) === 'updated').length;
    const total = teamKrs.length;
    const percent = total > 0 ? Math.round((updated / total) * 100) : 0;
    const tone: TeamStatusTone =
      percent >= TEAM_STATUS_OK_THRESHOLD
        ? 'ok'
        : percent >= TEAM_STATUS_WARN_THRESHOLD
          ? 'warn'
          : 'late';
    return { team, percent, tone, updated, total, isTeam };
  });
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
  key: string;
  name: string;
  /** Owner do OKR · mantido pra compat (chave de agrupamento e filtro do modal). */
  team: string;
  /** Rótulo do chip de time · setor (Marketing/Suporte/Squad N) ou "Organização". */
  teamLabel: string;
  /** true = OKR de time (chip roxo) · false = Organização (chip brand). */
  isTeam: boolean;
  /** Gestor do responsável (avatar secundário com tooltip). */
  manager?: string;
  days: number;
  count: number;
}

export function computeResponsibleMap(
  pendingKrs: KeyResult[],
  cycleOkrs: OKR[],
  cycleKrs: KeyResult[],
  now: Date = new Date(),
): ResponsibleEntry[] {
  const map = new Map<string, ResponsibleEntry>();

  pendingKrs.forEach(kr => {
    const okr = cycleOkrs.find(o => o.id === kr.okrId);
    const team = okr?.owner ?? '';
    const key = `${kr.responsible}__${team}`;
    const sinceCheckin = daysSince(kr.lastCheckinDate, now);
    const sinceCreated = daysSince(kr.createdAt, now);
    const days = Number.isFinite(sinceCheckin) ? sinceCheckin : sinceCreated;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.days = Math.max(existing.days, days);
    } else {
      const isTeam = okr?.ownerType === 'team';
      const teamLabel = okr
        ? isTeam
          ? getTeamLabel(okr, cycleOkrs) ?? 'Time'
          : 'Organização'
        : '';
      const manager = getManagerForKr(kr, cycleOkrs, cycleKrs);
      map.set(key, {
        key,
        name: kr.responsible,
        team,
        teamLabel,
        isTeam: Boolean(isTeam),
        manager,
        days,
        count: 1,
      });
    }
  });

  return [...map.values()].sort((a, b) => b.count - a.count || b.days - a.days);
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
