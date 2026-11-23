/**
 * Regras da dashboard da avaliação (Resultados > Overview) · TypeScript puro,
 * zero React (invariante 17). Cálculos portados de `DashboardTab.vue` e
 * `utils/development/percent.js` do ng-app.
 */
import type { DashboardProfile } from './dashboard-visibility';

/**
 * Percentual "honesto" do legado: inteiro, 100 só quando está completo de fato e
 * 0 só quando não há nada · o resto fica entre 1 e 99. Evita "100%" com
 * pendência e "0%" com avaliação concluída por causa do arredondamento.
 */
export function honestPercent(part: number, total: number): number {
  if (total <= 0 || part <= 0) return 0;
  if (part >= total) return 100;
  return Math.min(99, Math.max(1, Math.round((part / total) * 100)));
}

/** Número em pt-BR com casas fixas · `78.456, 2` → `78,46` (vírgula, nunca ponto). */
export function formatDecimal(value: number, digits: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** `78.456` → `78,46%` · formato do card Percentual médio (2 casas, vírgula). */
export function formatAveragePercent(value: number | null): string {
  return value === null ? 'Sem resultado' : `${formatDecimal(value, 2)}%`;
}

/** `2026-10-07` → `07/10/2026`. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

function toUtcDay(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
}

const DAY_MS = 86_400_000;

/** Data de hoje em ISO (`AAAA-MM-DD`), no fuso local. */
export function todayIso(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export type PaceStatus = 'not-started' | 'in-progress' | 'closed';

export interface CyclePace {
  status: PaceStatus;
  /** Dias até o prazo, contando hoje e o próprio dia · `null` sem data de término. */
  daysRemaining: number | null;
  /** Prazo decorrido, em percentual · `null` sem data de término. */
  elapsedPercent: number | null;
}

/** Ritmo do ciclo · prazo decorrido e dias restantes (inclusivo, como no legado). */
export function cyclePace(startDate: string, endDate: string | null, today: string): CyclePace {
  const start = toUtcDay(startDate);
  const now = toUtcDay(today);
  const end = endDate ? toUtcDay(endDate) : null;
  if (now < start) {
    return {
      status: 'not-started',
      daysRemaining: end === null ? null : (end - now) / DAY_MS + 1,
      elapsedPercent: end === null ? null : 0,
    };
  }
  if (end === null) return { status: 'in-progress', daysRemaining: null, elapsedPercent: null };
  if (now > end) return { status: 'closed', daysRemaining: 0, elapsedPercent: 100 };
  const totalDays = (end - start) / DAY_MS + 1;
  const elapsedDays = (now - start) / DAY_MS + 1;
  return {
    status: 'in-progress',
    daysRemaining: (end - now) / DAY_MS + 1,
    elapsedPercent: honestPercent(elapsedDays, totalDays),
  };
}

/** Valor do card Dias restantes. */
export function daysRemainingLabel(pace: CyclePace): string {
  if (pace.status === 'closed') return 'Encerrado';
  if (pace.daysRemaining === null) return 'Sem prazo';
  return String(pace.daysRemaining);
}

/** Linha de apoio do card Dias restantes · janela completa do ciclo. */
export function cyclePeriodLabel(startDate: string, endDate: string | null): string {
  return endDate ? `${formatDate(startDate)} a ${formatDate(endDate)}` : `Desde ${formatDate(startDate)}`;
}

/** Linha de apoio do Ritmo do ciclo. */
export function paceMetaLabel(pace: CyclePace, startDate: string, endDate: string | null): string {
  if (!endDate) return `Ciclo aberto desde ${formatDate(startDate)}`;
  if (pace.status === 'closed') return `Encerrado em ${formatDate(endDate)}`;
  if (pace.status === 'not-started') return `Começa em ${formatDate(startDate)}`;
  if (pace.daysRemaining === 1) return `Último dia · termina hoje (${formatDate(endDate)})`;
  return `Faltam ${pace.daysRemaining} dias · termina em ${formatDate(endDate)}`;
}

export const PACE_STATUS_LABELS: Record<PaceStatus, string> = {
  'not-started': 'Não iniciado',
  'in-progress': 'Em andamento',
  closed: 'Prazo encerrado',
};

/** Contagem de avaliações por status · base do donut e dos cards. */
export interface StatusCounts {
  finished: number;
  inProgress: number;
  notStarted: number;
  total: number;
}

export function statusCounts(rows: readonly { assigned: number; finished: number; inProgress: number }[]): StatusCounts {
  const total = rows.reduce((sum, row) => sum + row.assigned, 0);
  const finished = rows.reduce((sum, row) => sum + row.finished, 0);
  const inProgress = rows.reduce((sum, row) => sum + row.inProgress, 0);
  return { finished, inProgress, notStarted: Math.max(total - finished - inProgress, 0), total };
}

/** Status do avaliador no Progresso detalhado · nenhuma finalizada / parcial / tudo. */
export type ProgressStatus = 'not-started' | 'in-progress' | 'done';

export function progressStatus(finished: number, assigned: number): ProgressStatus {
  if (finished <= 0) return 'not-started';
  return finished >= assigned ? 'done' : 'in-progress';
}

/** Mapa de notas · avaliador acima/abaixo da média do ciclo por mais de 10pp. */
export type CalibrationBand = 'above' | 'within' | 'below';

export const CALIBRATION_THRESHOLD_PP = 10;

export function calibrationBand(givenAverage: number, cycleAverage: number): CalibrationBand {
  const delta = givenAverage - cycleAverage;
  if (delta > CALIBRATION_THRESHOLD_PP) return 'above';
  if (delta < -CALIBRATION_THRESHOLD_PP) return 'below';
  return 'within';
}

/** `3.24` → `+3,2pp` · desvio do avaliador em relação à média do ciclo. */
export function formatDelta(delta: number): string {
  const sign = delta > 0 ? '+' : delta < 0 ? '-' : '';
  return `${sign}${formatDecimal(Math.abs(delta), 1)}pp`;
}

/**
 * Variação vs ciclo anterior (US-03), em pontos percentuais com 1 casa · `null`
 * quando um dos dois lados não tem valor (sem ciclo anterior ou sem resultado).
 */
export function cycleVariation(current: number | null, previous: number | null | undefined): number | null {
  if (current === null || previous === null || previous === undefined) return null;
  return Math.round((current - previous) * 10) / 10;
}

/** Ids de quem vê a dashboard como gestor e como colaborador (mock de sessão). */
export interface ViewerIds {
  leader: string;
  collaborator: string;
}

/**
 * Seletor do topo da dashboard do gestor (legado: `kpiScope`) · recorta a página
 * inteira. "Minhas" = avaliações que ele faz; "Minha equipe" = as que a equipe
 * direta faz; "Todos" = as duas.
 */
export type PanelScope = 'all' | 'mine' | 'team';

/** Recorte local de Pendências e Progresso detalhado quando o topo está em "Todos". */
export type LocalScope = Exclude<PanelScope, 'all'>;

export const PANEL_SCOPE_LABELS: Record<PanelScope, string> = {
  all: 'Todos',
  mine: 'Minhas',
  team: 'Minha equipe',
};

/**
 * Recorte de cada perfil: admin vê o ciclo inteiro, gestor vê ele mesmo e/ou a
 * equipe direta (conforme o seletor), colaborador vê só a própria linha.
 */
export function evaluatorsInScope<T extends { id: string; managerId: string | null }>(
  rows: readonly T[],
  viewer: DashboardProfile,
  viewerIds: ViewerIds,
  panelScope: PanelScope = 'all',
): T[] {
  if (viewer === 'admin') return [...rows];
  if (viewer === 'collaborator') return rows.filter((row) => row.id === viewerIds.collaborator);
  const own = (row: T) => row.id === viewerIds.leader;
  const team = (row: T) => row.managerId === viewerIds.leader;
  if (panelScope === 'mine') return rows.filter(own);
  if (panelScope === 'team') return rows.filter(team);
  return rows.filter((row) => own(row) || team(row));
}

/** Agrupamentos do Progresso detalhado (só o admin troca · o gestor fica em Avaliador). */
export type ProgressGrouping = 'evaluator' | 'leader' | 'jobRole' | 'area' | 'unit' | 'region' | 'board' | 'jobLevel';

export const PROGRESS_GROUPING_LABELS: Record<ProgressGrouping, string> = {
  evaluator: 'Avaliador',
  leader: 'Líder',
  jobRole: 'Cargo',
  area: 'Área',
  unit: 'Unidade',
  region: 'Regional',
  board: 'Diretoria',
  jobLevel: 'Nível de cargo',
};

export function parseProgressGrouping(value: string): ProgressGrouping | undefined {
  return (Object.keys(PROGRESS_GROUPING_LABELS) as ProgressGrouping[]).find((grouping) => grouping === value);
}

export interface GroupProgress {
  name: string;
  people: number;
  assigned: number;
  finished: number;
}

type GroupedRow = Record<Exclude<ProgressGrouping, 'evaluator' | 'leader'>, string> & {
  id: string;
  name: string;
  managerId: string | null;
  managerName?: string;
  assigned: number;
  finished: number;
};

const NO_LEADER = 'Sem líder';

function leaderOf(row: GroupedRow, names: ReadonlyMap<string, string>): string {
  if (row.managerId === null) return NO_LEADER;
  return row.managerName ?? names.get(row.managerId) ?? NO_LEADER;
}

/** Soma das avaliações por grupo, do maior para o menor. */
export function groupProgress(rows: readonly GroupedRow[], grouping: Exclude<ProgressGrouping, 'evaluator'>): GroupProgress[] {
  const groups = new Map<string, GroupProgress>();
  const names = new Map(rows.map((row) => [row.id, row.name]));
  for (const row of rows) {
    /* Líder agrupa pelo gestor direto · quem não tem gestor no recorte fica em "Sem líder". */
    const name = grouping === 'leader' ? leaderOf(row, names) : row[grouping];
    const group = groups.get(name) ?? { name, people: 0, assigned: 0, finished: 0 };
    groups.set(name, {
      ...group,
      people: group.people + 1,
      assigned: group.assigned + row.assigned,
      finished: group.finished + row.finished,
    });
  }
  return [...groups.values()].sort((a, b) => b.assigned - a.assigned || a.name.localeCompare(b.name, 'pt-BR'));
}
