import { pathForModule } from '../../../config/navigation/routes';

/**
 * Rotas internas do módulo · o prefixo vem do registry (`pesquisas` → `/surveys`).
 * Aba e sub-aba moram na URL (invariante 16), então todo link passa por aqui.
 */

/** Abas de primeiro nível da pesquisa (faixa de pílulas). */
export type SurveySection = 'results' | 'questions' | 'participants' | 'settings';

/** Sub-abas de Resultados (abas de pasta). */
export type ResultsTab = 'overview' | 'general-comments' | 'answers' | 'reports' | 'action-plan';

export const SURVEY_SECTIONS: readonly SurveySection[] = ['results', 'questions', 'participants', 'settings'];

export const RESULTS_TABS: readonly ResultsTab[] = [
  'overview',
  'general-comments',
  'answers',
  'reports',
  'action-plan',
];

export const SURVEY_SECTION_LABELS: Record<SurveySection, string> = {
  results: 'Resultados',
  questions: 'Questões',
  participants: 'Participantes',
  settings: 'Configurações',
};

export const RESULTS_TAB_LABELS: Record<ResultsTab, string> = {
  overview: 'Overview',
  'general-comments': 'Comentários gerais',
  answers: 'Respostas',
  reports: 'Relatórios',
  'action-plan': 'Plano de ação',
};

/** Relatórios com tela no Nutshell · abrem dentro da aba Relatórios, como no legado. */
export type ReportId = 'enps-comments';

export const REPORT_IDS: readonly ReportId[] = ['enps-comments'];

export function parseReportId(value: string | undefined): ReportId | undefined {
  return REPORT_IDS.find((id) => id === value);
}

export function parseSurveySection(value: string | undefined): SurveySection | undefined {
  return SURVEY_SECTIONS.find((section) => section === value);
}

export function parseResultsTab(value: string | undefined): ResultsTab | undefined {
  return RESULTS_TABS.find((tab) => tab === value);
}

export function surveysRootPath(): string {
  return pathForModule('pesquisas');
}

export function surveySectionPath(surveyId: string, section: SurveySection): string {
  return `${surveysRootPath()}/${surveyId}/${section}`;
}

export function surveyResultsPath(surveyId: string, tab: ResultsTab): string {
  return `${surveySectionPath(surveyId, 'results')}/${tab}`;
}

export function surveyReportPath(surveyId: string, reportId: ReportId): string {
  return `${surveyResultsPath(surveyId, 'reports')}/${reportId}`;
}
