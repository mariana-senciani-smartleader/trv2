/**
 * Regras do catálogo de relatórios da Avaliação Formal (Resultados > Relatórios) ·
 * TypeScript puro. Quais relatórios cada perfil vê e quem acessa cada um, como
 * no `ReportsCatalog.vue` do ng-app. Os relatórios em si não estão mockados aqui
 * (o mock vai até o catálogo); a réplica completa fica na branch
 * `feat/performance-reports-builder`.
 */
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
