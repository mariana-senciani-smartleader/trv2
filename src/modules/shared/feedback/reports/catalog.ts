import type { IconName } from '@smartleader/ui';
import type { ProfileRole } from '../../../../contexts/ProfileContext';

/** Relatórios do Feedback · o id é o pedaço da URL (`/feedback/reports/<id>`). */
export type FeedbackReportId = 'by-emblem' | 'by-employee' | 'pending-signatures' | 'audit-logs';

export interface FeedbackReport {
  id: FeedbackReportId;
  title: string;
  icon: IconName;
  /** Perfis que veem o relatório na lista e podem abrir o endereço dele. */
  profiles: readonly ProfileRole[];
}

/**
 * Lista na ordem do Smartleader atual (`ng-app` · `feedback/reports/Reports.vue`,
 * a tela do admin). "Feedbacks pendentes de assinatura" (card 86ak7u735) entra
 * antes de Logs de Auditoria. Relatório novo entra aqui e ganha a tela em
 * `REPORT_SCREENS` (`ReportsPanel.tsx`); sem tela, a linha fica "Em breve".
 */
export const FEEDBACK_REPORTS: readonly FeedbackReport[] = [
  { id: 'by-emblem', title: 'Feedbacks por emblema', icon: 'target-04', profiles: ['admin'] },
  { id: 'by-employee', title: 'Feedbacks por colaborador', icon: 'target-04', profiles: ['admin'] },
  { id: 'pending-signatures', title: 'Feedbacks pendentes de assinatura', icon: 'target-04', profiles: ['admin'] },
  /* No legado, só aparece com as metas de feedback ligadas (`feedbackGoalsEnabled`). */
  { id: 'audit-logs', title: 'Logs de Auditoria', icon: 'target-04', profiles: ['admin'] },
];

export function reportsForProfile(profile: ProfileRole): FeedbackReport[] {
  return FEEDBACK_REPORTS.filter((report) => report.profiles.includes(profile));
}
