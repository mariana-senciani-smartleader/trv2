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

/**
 * Abas do construtor de uma pesquisa em construção, na ordem do Smartleader atual.
 * Mesmos slugs das abas da pesquisa ativa · o construtor só não tem Resultados.
 */
export type BuilderSection = Exclude<SurveySection, 'results'>;

export const BUILDER_SECTIONS: readonly BuilderSection[] = ['settings', 'questions', 'participants'];

/** "Questão" no singular, com o total no contador, como no Smartleader atual. */
export const BUILDER_SECTION_LABELS: Record<BuilderSection, string> = {
  settings: 'Configurações',
  questions: 'Questão',
  participants: 'Participantes',
};

export function parseBuilderSection(value: string | undefined): BuilderSection | undefined {
  return BUILDER_SECTIONS.find((section) => section === value);
}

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

/**
 * Plano de ação aberto · o modal do plano vive na URL pra que o link do e-mail e da
 * pendência abra o plano direto (card 86ajjn4zq).
 */
export function surveyActionPlanPath(surveyId: string, planId?: string): string {
  const base = surveyResultsPath(surveyId, 'action-plan');
  return planId ? `${base}/${planId}` : base;
}

/** Segmento de "Meus planos de ação" · fica antes do `:surveyId` nas rotas do módulo. */
export const MY_ACTION_PLANS_SEGMENT = 'my-action-plans';

/** "Meus planos de ação" · os planos de que a pessoa é responsável, de todas as pesquisas. */
export function myActionPlansPath(planId?: string): string {
  const base = `${surveysRootPath()}/${MY_ACTION_PLANS_SEGMENT}`;
  return planId ? `${base}/${planId}` : base;
}
