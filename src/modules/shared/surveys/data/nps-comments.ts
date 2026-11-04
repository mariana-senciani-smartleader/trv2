/**
 * "GET" do relatório "Resultados com comentários" · DESCARTA no port.
 * Sem acesso, devolve o motivo e NENHUMA linha · é a recusa que o backend faz.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import type { NpsCommentsReportResult } from '../types';
import { loadScopedSurvey } from './surveys';

export function getNpsCommentsReport(surveyId: string, profile: ProfileRole): NpsCommentsReportResult {
  const scoped = loadScopedSurvey(surveyId, profile);
  if (!scoped) return { status: 'not-found' };
  if (!scoped.access.granted) {
    return { status: 'denied', survey: scoped.survey, reason: scoped.access.reason };
  }
  return {
    status: 'ok',
    report: {
      survey: scoped.survey,
      questions: scoped.questions,
      pulses: scoped.pulses,
      answers: scoped.answers,
    },
  };
}
