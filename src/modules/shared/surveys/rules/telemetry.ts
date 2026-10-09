/**
 * Eventos de produto do módulo.
 *
 * Relatório (card 86ajjk90g, DoD: acesso e exportação) · o payload leva contagens
 * e flags, nunca o termo buscado · o que o usuário digita na busca pode ser trecho
 * de comentário, e comentário não sai do relatório.
 *
 * Pré-visualização (card 86ajbnkmd, DoD: "o evento de abertura da pré-visualização
 * é registrado em log · quem abriu, qual pesquisa e quando").
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';

export const COMMENTS_REPORT_EVENTS = {
  viewed: 'surveys.enps_comments_report.viewed',
  exported: 'surveys.enps_comments_report.exported',
} as const;

export const SURVEY_PREVIEW_EVENTS = {
  opened: 'surveys.preview.opened',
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

/** "Quando" é o horário de registro do log · quem grava carimba, a tela não manda. */
export interface SurveyPreviewOpenedEvent {
  name: typeof SURVEY_PREVIEW_EVENTS.opened;
  surveyId: string;
  profile: ProfileRole;
}

export type SurveyEvent = CommentsReportEvent | SurveyPreviewOpenedEvent;
