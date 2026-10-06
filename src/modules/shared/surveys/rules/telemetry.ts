/**
 * Eventos de produto do relatório (DoD do card: acesso e exportação).
 *
 * O payload leva contagens e flags, nunca o termo buscado · o que o usuário
 * digita na busca pode ser trecho de comentário, e comentário não sai do relatório.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';

export const COMMENTS_REPORT_EVENTS = {
  viewed: 'surveys.enps_comments_report.viewed',
  exported: 'surveys.enps_comments_report.exported',
} as const;

export interface CommentsReportViewedEvent {
  name: typeof COMMENTS_REPORT_EVENTS.viewed;
  surveyId: string;
  profile: ProfileRole;
}

export interface CommentsReportExportedEvent {
  name: typeof COMMENTS_REPORT_EVENTS.exported;
  surveyId: string;
  profile: ProfileRole;
  rowCount: number;
  questionFilterCount: number;
  hasSearch: boolean;
}

export type CommentsReportEvent = CommentsReportViewedEvent | CommentsReportExportedEvent;
