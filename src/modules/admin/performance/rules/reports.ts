/**
 * Regras da Central de Relatórios da Avaliação Formal (Resultados > Relatórios) ·
 * TypeScript puro. Catálogo, acesso por perfil, escala, recortes e ordenações do
 * `ReportsCatalog.vue` e dos relatórios do ng-app.
 */
import type { CompetencyResult, EvaluationRow, EvaluationStatus, ReportPerson } from '../data/reports';
import type { DashboardProfile } from './dashboard-visibility';

export type ReportId = 'evaluations' | 'progress' | 'grouping-results' | 'competencies' | 'signatures' | 'audit';

export const REPORT_IDS: readonly ReportId[] = [
  'evaluations',
  'progress',
  'grouping-results',
  'competencies',
  'signatures',
  'audit',
];

export function parseReportId(value: string | undefined): ReportId | undefined {
  return REPORT_IDS.find((id) => id === value);
}

export type ReportAudience = 'master' | 'common' | 'leader';

export const AUDIENCE_LABELS: Record<ReportAudience, string> = {
  master: 'Admin Master',
  common: 'Admin Comum',
  leader: 'Líder',
};

/** Quem acessa cada relatório · mesma matriz do catálogo e da tag dentro do relatório. */
export const REPORT_ACCESS: Record<ReportId, readonly ReportAudience[]> = {
  evaluations: ['master', 'common', 'leader'],
  progress: ['master', 'common', 'leader'],
  'grouping-results': ['master', 'common'],
  competencies: ['master', 'common', 'leader'],
  signatures: ['master', 'common', 'leader'],
  audit: ['master'],
};

export interface ReportAccessContext {
  viewer: DashboardProfile;
  /** `leader_can_see_competencies` do ciclo · o líder só vê competências com a flag. */
  leaderCanSeeCompetencies: boolean;
}

/**
 * Relatórios no catálogo do perfil. O admin do protótipo é o Admin Master (vê a
 * Auditoria e a tag "Quem acessa"); o líder perde Agrupamento e Auditoria e só
 * vê Competências com a flag do ciclo; o colaborador não tem relatórios.
 */
export function reportsFor({ viewer, leaderCanSeeCompetencies }: ReportAccessContext): ReportId[] {
  if (viewer === 'admin') return [...REPORT_IDS];
  if (viewer === 'collaborator') return [];
  return REPORT_IDS.filter(
    (id) => REPORT_ACCESS[id].includes('leader') && (id !== 'competencies' || leaderCanSeeCompetencies),
  );
}

/** A tag "Quem acessa" só aparece para o Admin Master. */
export function showsAccessTag(viewer: DashboardProfile): boolean {
  return viewer === 'admin';
}

export const STATUS_LABELS: Record<EvaluationStatus, string> = {
  not_started: 'Não iniciada',
  in_progress: 'Em progresso',
  finished: 'Finalizada',
};

export const STATUSES: readonly EvaluationStatus[] = ['not_started', 'in_progress', 'finished'];

/** Escala do cliente · faixa pelo percentual. */
export const SCALE_BANDS: readonly { label: string; min: number }[] = [
  { label: 'Insatisfatório', min: 0 },
  { label: 'Regular', min: 40 },
  { label: 'Bom', min: 60 },
  { label: 'Ótimo', min: 80 },
];

export const SCALE_TOP = 5;

export function percentOf(note: number): number {
  return (note / SCALE_TOP) * 100;
}

/** Nota de uma competência dentro de uma avaliação · o mock desloca a nota da avaliação. */
export function competencyNoteOf(evaluationNote: number, competencyIndex: number): number {
  const shift = [-0.4, 0.2, -0.1, 0.3, -0.6, 0.1][competencyIndex % 6];
  return Math.min(SCALE_TOP, Math.max(1, evaluationNote + shift));
}

export function scaleOf(percent: number | null): string | null {
  if (percent === null) return null;
  let label = SCALE_BANDS[0].label;
  for (const band of SCALE_BANDS) if (percent >= band.min) label = band.label;
  return label;
}

export function formatNumber(value: number | null): string {
  return value === null ? '—' : value.toFixed(2).replace('.', ',');
}

export function formatPercent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(2).replace('.', ',')}%`;
}

/** `2026-10-14 17:05` → `14/10/2026 17:05`. */
export function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const [date, time = ''] = value.split(' ');
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}${time ? ` ${time}` : ''}`;
}

export function average(values: readonly number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function matchesText(text: string, query: string): boolean {
  const term = query.trim().toLocaleLowerCase('pt-BR');
  return term === '' || text.toLocaleLowerCase('pt-BR').includes(term);
}

export const PAGE_SIZE = 10;

export function paginate<T>(rows: readonly T[], page: number, size = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), totalPages);
  return { rows: rows.slice((current - 1) * size, current * size), page: current, totalPages };
}

/** "1-10 de 42" · mesmo rótulo das listas do Nutshell. */
export function resultsLabel(total: number, page: number, size = PAGE_SIZE): string {
  if (total === 0) return '0 de 0';
  return `${(page - 1) * size + 1}-${Math.min(page * size, total)} de ${total}`;
}

/** Recorte do líder: ele vê as avaliações dos liderados (diretos e indiretos). */
export function inLeaderScope(person: ReportPerson, leaderId: string, people: readonly ReportPerson[]): boolean {
  let managerId = person.managerId;
  const seen = new Set<string>();
  while (managerId && !seen.has(managerId)) {
    if (managerId === leaderId) return true;
    seen.add(managerId);
    managerId = people.find((item) => item.id === managerId)?.managerId ?? null;
  }
  return false;
}

/* ---------- Progresso por etapa ---------- */

export type ProgressGrouping = 'none' | 'step' | 'relation' | 'status';

export const PROGRESS_GROUPING_LABELS: Record<ProgressGrouping, string> = {
  none: 'Nenhum',
  step: 'Etapa',
  relation: 'Relação do avaliador',
  status: 'Status',
};

export interface ProgressGroup {
  key: string;
  label: string;
  rows: EvaluationRow[];
  total: number;
  notStarted: number;
  inProgress: number;
  finished: number;
  /** Etapa · quem chegou na etapa (esperado) e quem a concluiu. */
  expected: number;
  completed: number;
  pending: number;
  percent: number;
}

/** Percentual honesto: 100% só se completo e nunca 0% se houve ocorrência. */
export function honestPercent(part: number, total: number): number {
  if (total === 0) return 0;
  const value = (part / total) * 100;
  if (part === total) return 100;
  if (part > 0 && value < 1) return 1;
  return Math.min(99, Math.floor(value));
}

export function progressGroups(
  rows: readonly EvaluationRow[],
  by: Exclude<ProgressGrouping, 'none'>,
  stepOrder: readonly { id: string; name: string }[],
): ProgressGroup[] {
  const keyOf = (row: EvaluationRow) => (by === 'step' ? row.step.id : by === 'relation' ? row.relation : row.status);
  const labelOf = (key: string) =>
    by === 'step'
      ? (stepOrder.find((step) => step.id === key)?.name ?? key)
      : by === 'status'
        ? STATUS_LABELS[key as EvaluationStatus]
        : key;
  const order =
    by === 'step' ? stepOrder.map((step) => step.id) : by === 'status' ? [...STATUSES] : [...new Set(rows.map(keyOf))];
  return order
    .map((key) => {
      const groupRows = rows.filter((row) => keyOf(row) === key);
      const finished = groupRows.filter((row) => row.status === 'finished').length;
      return {
        key,
        label: labelOf(key),
        rows: groupRows,
        total: groupRows.length,
        notStarted: groupRows.filter((row) => row.status === 'not_started').length,
        inProgress: groupRows.filter((row) => row.status === 'in_progress').length,
        finished,
        expected: groupRows.length,
        completed: finished,
        pending: groupRows.length - finished,
        percent:
          by === 'step'
            ? honestPercent(finished, groupRows.length)
            : (groupRows.length / Math.max(1, rows.length)) * 100,
      };
    })
    .filter((group) => group.total > 0);
}

/* ---------- Resultados por agrupamento ---------- */

export type GroupingDimension = 'unit' | 'area' | 'jobRole' | 'jobLevel' | 'board' | 'region';

/** Unidade, Área, Cargo, Nível de cargo, Diretoria e Regional · Célula e Turno não existem no mock. */
export const GROUPING_LABELS: Record<GroupingDimension, string> = {
  unit: 'Unidade',
  area: 'Área',
  jobRole: 'Cargo',
  jobLevel: 'Nível de cargo',
  board: 'Diretoria',
  region: 'Regional',
};

export interface GroupResult {
  id: string;
  name: string;
  people: ReportPerson[];
  withResult: number;
  note: number | null;
  percent: number | null;
  scale: string | null;
  engagement: number | null;
}

export function groupResults(rows: readonly EvaluationRow[], dimension: GroupingDimension): GroupResult[] {
  const names = [...new Set(rows.map((row) => row.evaluated[dimension]))];
  return names.map((name) => {
    const groupRows = rows.filter((row) => row.evaluated[dimension] === name);
    const people = [...new Map(groupRows.map((row) => [row.evaluated.id, row.evaluated])).values()];
    const finals = people
      .map((person) => groupRows.find((row) => row.evaluated.id === person.id)?.finalNote ?? null)
      .filter((note): note is number => note !== null);
    const note = average(finals);
    const percent = note === null ? null : percentOf(note);
    return {
      id: name,
      name,
      people,
      withResult: finals.length,
      note,
      percent,
      scale: scaleOf(percent),
      engagement: (groupRows.filter((row) => row.status === 'finished').length / groupRows.length) * 100,
    };
  });
}

/* ---------- Resultados por competência ---------- */

export type CompetencyOrder = 'lowest' | 'highest' | 'deviation' | 'name';

export const COMPETENCY_ORDER_LABELS: Record<CompetencyOrder, string> = {
  lowest: 'Menor percentual',
  highest: 'Maior percentual',
  deviation: 'Maior desvio',
  name: 'Nome (A-Z)',
};

export interface CompetencySummary {
  id: string;
  name: string;
  note: number;
  percent: number;
  scale: string;
  deviation: number;
  people: number;
  distribution: { label: string; count: number; percent: number }[];
  source: CompetencyResult;
}

export function competencySummaries(competencies: readonly CompetencyResult[]): {
  rows: CompetencySummary[];
  cycleAverage: number;
} {
  const base = competencies.map((competency) => {
    const note = average(competency.notes) ?? 0;
    return { competency, note, percent: percentOf(note) };
  });
  const cycleAverage = average(base.map((item) => item.percent)) ?? 0;
  const rows = base.map(({ competency, note, percent }) => {
    const counts = SCALE_BANDS.map((band, index) => {
      const next = SCALE_BANDS[index + 1]?.min ?? Infinity;
      return competency.notes.filter((value) => percentOf(value) >= band.min && percentOf(value) < next).length;
    });
    return {
      id: competency.id,
      name: competency.name,
      note,
      percent,
      scale: scaleOf(percent) ?? '',
      deviation: percent - cycleAverage,
      people: competency.notes.length,
      distribution: SCALE_BANDS.map((band, index) => ({
        label: band.label,
        count: counts[index],
        percent: (counts[index] / Math.max(1, competency.notes.length)) * 100,
      })),
      source: competency,
    };
  });
  return { rows, cycleAverage };
}

export function sortCompetencies(rows: readonly CompetencySummary[], order: CompetencyOrder): CompetencySummary[] {
  const sorted = [...rows];
  if (order === 'lowest') sorted.sort((a, b) => a.percent - b.percent);
  if (order === 'highest') sorted.sort((a, b) => b.percent - a.percent);
  if (order === 'deviation') sorted.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation));
  if (order === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  return sorted;
}

export function formatDeviation(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(1).replace('.', ',')}pp`;
}
