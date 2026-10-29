import { pathForSub } from '../../../config/navigation/routes';
import { indicationsValidationPath } from '../../shared/indications/paths';

/**
 * Rotas internas do Desempenho (admin) · o prefixo vem do registry
 * (`desempenho` → `/performance`). Aba e sub-aba moram na URL (invariante 16).
 */

/** Abas do cabeçalho do módulo, na ordem do Smartleader atual. */
export type PerformanceTab = 'forms' | 'evaluations' | 'mass-evaluation' | 'express-evaluations' | 'pdi';

export const PERFORMANCE_TABS: readonly PerformanceTab[] = [
  'forms',
  'evaluations',
  'mass-evaluation',
  'express-evaluations',
  'pdi',
];

export const PERFORMANCE_TAB_LABELS: Record<PerformanceTab, string> = {
  forms: 'Formulários',
  evaluations: 'Avaliações',
  'mass-evaluation': 'Avaliação em Massa',
  'express-evaluations': 'Avaliações Expressas',
  pdi: 'PDI',
};

/** Folha do menu que cada aba abre · Avaliações Expressas é grupo, cai no primeiro filho. */
const TAB_LEAF: Record<PerformanceTab, string> = {
  forms: 'formularios',
  evaluations: 'avaliacoes',
  'mass-evaluation': 'avaliacao-massa',
  'express-evaluations': 'ae-dashboard',
  pdi: 'pdi',
};

/** Folha ativa do menu → aba do cabeçalho (as folhas `ae-*` são da aba Expressas). */
export function tabForLeaf(leafId: string | null): PerformanceTab | undefined {
  if (!leafId) return undefined;
  if (leafId === 'avaliacoes-expressas' || leafId.startsWith('ae-')) return 'express-evaluations';
  return PERFORMANCE_TABS.find((tab) => TAB_LEAF[tab] === leafId);
}

export function performanceTabPath(tab: PerformanceTab): string {
  return pathForSub('desempenho', TAB_LEAF[tab]);
}

/** Sub-abas de Avaliações (abas de pasta). `cycle` é a raiz da aba, sem segmento extra. */
export type EvaluationsTab = 'cycle' | 'reports';

export const EVALUATIONS_TABS: readonly EvaluationsTab[] = ['cycle', 'reports'];

export const EVALUATIONS_TAB_LABELS: Record<EvaluationsTab, string> = {
  cycle: 'Ciclo avaliativo',
  reports: 'Relatórios',
};

export function evaluationsTabPath(tab: EvaluationsTab): string {
  const root = performanceTabPath('evaluations');
  return tab === 'cycle' ? root : `${root}/${tab}`;
}

/** Página da avaliação ("Relatórios: {nome}") · menu de primeiro nível do legado. */
export type EvaluationSection = 'results' | 'evaluated' | 'evaluator';

export const EVALUATION_SECTIONS: readonly EvaluationSection[] = ['results', 'evaluated', 'evaluator'];

export const EVALUATION_SECTION_LABELS: Record<EvaluationSection, string> = {
  results: 'Resultados',
  evaluated: 'Avaliado',
  evaluator: 'Avaliador',
};

/** Abas de Resultados · a dashboard é o Overview. */
export type ResultsTab = 'overview' | 'reports';

export const RESULTS_TABS: readonly ResultsTab[] = ['overview', 'reports'];

export const RESULTS_TAB_LABELS: Record<ResultsTab, string> = {
  overview: 'Overview',
  reports: 'Relatórios',
};

export function parseEvaluationSection(value: string | undefined): EvaluationSection | undefined {
  return EVALUATION_SECTIONS.find((section) => section === value);
}

export function parseResultsTab(value: string | undefined): ResultsTab | undefined {
  return RESULTS_TABS.find((tab) => tab === value);
}

export function evaluationSectionPath(evaluationId: string, section: EvaluationSection): string {
  return `${performanceTabPath('evaluations')}/${evaluationId}/${section}`;
}

/** Dashboard da avaliação = Resultados > Overview. */
export function evaluationResultsPath(evaluationId: string, tab: ResultsTab = 'overview'): string {
  return `${evaluationSectionPath(evaluationId, 'results')}/${tab}`;
}

/** Relatório aberto da Central (Resultados > Relatórios > {relatório}). */
export function evaluationReportPath(evaluationId: string, report: string): string {
  return `${evaluationResultsPath(evaluationId, 'reports')}/${report}`;
}

/** Validação das indicações da avaliação · drawer de 100% na produção, página aqui. */
export const evaluationIndicationsPath = indicationsValidationPath;
