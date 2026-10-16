import { pathForSub } from '../../../config/navigation/routes';

/**
 * Rotas internas do Feedback (admin) · o prefixo vem do registry (`feedback` →
 * `/feedback`). Grupo, aba e relatório aberto moram na URL (invariante 16).
 */

/** Abas do cabeçalho do módulo · os grupos do menu. */
export type FeedbackGroup = 'results' | 'feedbacks';

export const FEEDBACK_GROUPS: readonly FeedbackGroup[] = ['results', 'feedbacks'];

export const FEEDBACK_GROUP_LABELS: Record<FeedbackGroup, string> = {
  results: 'Resultados',
  feedbacks: 'Feedbacks',
};

/** Folhas do menu · cada uma é uma aba de pasta dentro do grupo. */
export type FeedbackLeaf =
  | 'fb-overview'
  | 'fb-engajamento'
  | 'fb-relatorios'
  | 'fb-oferecidos'
  | 'fb-solicitados'
  | 'fb-empresa';

export const GROUP_LEAVES: Record<FeedbackGroup, readonly FeedbackLeaf[]> = {
  results: ['fb-overview', 'fb-engajamento', 'fb-relatorios'],
  feedbacks: ['fb-oferecidos', 'fb-solicitados', 'fb-empresa'],
};

export const FEEDBACK_LEAF_LABELS: Record<FeedbackLeaf, string> = {
  'fb-overview': 'Overview',
  'fb-engajamento': 'Engajamento',
  'fb-relatorios': 'Relatórios',
  'fb-oferecidos': 'Oferecidos',
  'fb-solicitados': 'Solicitados',
  'fb-empresa': 'Da empresa',
};

export function parseFeedbackLeaf(value: string | null): FeedbackLeaf | undefined {
  return FEEDBACK_GROUPS.flatMap((group) => GROUP_LEAVES[group]).find((leaf) => leaf === value);
}

export function groupForLeaf(leaf: FeedbackLeaf): FeedbackGroup {
  return FEEDBACK_GROUPS.find((group) => GROUP_LEAVES[group].includes(leaf)) ?? 'results';
}

export function feedbackLeafPath(leaf: FeedbackLeaf): string {
  return pathForSub('feedback', leaf);
}

/** Relatórios com tela no Nutshell · os demais da lista ainda não foram migrados. */
export type FeedbackReportId = 'pending-signatures';

const REPORT_IDS: readonly FeedbackReportId[] = ['pending-signatures'];

export function parseFeedbackReportId(value: string | undefined): FeedbackReportId | undefined {
  return REPORT_IDS.find((id) => id === value);
}

/** Relatório aberto · segundo nível da folha Relatórios (`/feedback/reports/:reportId`). */
export function feedbackReportPath(reportId: FeedbackReportId): string {
  return `${feedbackLeafPath('fb-relatorios')}/${reportId}`;
}
