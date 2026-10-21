import type { NavigationConfig } from '../../../config/navigation';
import { pathForSub } from '../../../config/navigation/routes';
import type { FeedbackReportId } from './reports/catalog';

/**
 * Rotas internas do Feedback · o prefixo vem do registry (`feedback` →
 * `/feedback`). Aba do cabeçalho, aba de pasta e relatório aberto moram na URL
 * (invariante 16).
 */

/** Folhas do Feedback em algum perfil · ids do menu (`SUB_SLUGS.feedback`). */
export type FeedbackLeaf =
  | 'fb-overview'
  | 'fb-engajamento'
  | 'fb-relatorios'
  | 'fb-oferecidos'
  | 'fb-solicitados'
  | 'fb-empresa'
  | 'fb-recebidos'
  | 'fb-respondidos'
  | 'assinaturas';

const FEEDBACK_LEAVES: readonly FeedbackLeaf[] = [
  'fb-overview',
  'fb-engajamento',
  'fb-relatorios',
  'fb-oferecidos',
  'fb-solicitados',
  'fb-empresa',
  'fb-recebidos',
  'fb-respondidos',
  'assinaturas',
];

export function parseFeedbackLeaf(value: string | null | undefined): FeedbackLeaf | undefined {
  return FEEDBACK_LEAVES.find((leaf) => leaf === value);
}

export interface FeedbackSectionLeaf {
  id: string;
  label: string;
}

/**
 * Aba do cabeçalho · um item do menu de Feedback do perfil. Um grupo (Resultados,
 * Feedbacks) tem as folhas como abas de pasta; uma folha solta (Assinaturas, no
 * líder e no colaborador) abre direto, sem abas de pasta.
 */
export interface FeedbackSection {
  id: string;
  label: string;
  /** Folhas da seção · na folha solta, só ela mesma. */
  leaves: readonly FeedbackSectionLeaf[];
  standalone: boolean;
}

/** Seções na ordem do menu do perfil · o menu é a fonte, a tela só o espelha. */
export function feedbackSections(nav: NavigationConfig): FeedbackSection[] {
  const feedbackItem = nav.mainNavItems.find((item) => item.id === 'feedback');
  return (feedbackItem?.subMenu ?? []).map((item) => {
    const children = item.children ?? [];
    if (children.length === 0) {
      return { id: item.id, label: item.label, leaves: [{ id: item.id, label: item.label }], standalone: true };
    }
    return {
      id: item.id,
      label: item.label,
      leaves: children.map((child) => ({ id: child.id, label: child.label })),
      standalone: false,
    };
  });
}

export function sectionForLeaf(sections: readonly FeedbackSection[], leafId: string | null): FeedbackSection | undefined {
  return sections.find((section) => section.leaves.some((leaf) => leaf.id === leafId));
}

export function feedbackLeafPath(leafId: string): string {
  return pathForSub('feedback', leafId);
}

/** Relatório aberto · segundo nível da folha Relatórios (`/feedback/reports/:reportId`). */
export function feedbackReportPath(reportId: FeedbackReportId): string {
  return `${feedbackLeafPath('fb-relatorios')}/${reportId}`;
}
