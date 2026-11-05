/**
 * Telemetria mock · DESCARTA no port (o produto troca pelo cliente de analytics).
 * Só guarda os eventos em memória, na ordem em que dispararam, com o horário de
 * registro carimbado aqui (o "quando" do log de pré-visualização).
 */
import type { SurveyEvent } from '../rules';

export type RecordedSurveyEvent = SurveyEvent & { recordedAt: string };

const recorded: RecordedSurveyEvent[] = [];

export function recordSurveyEvent(event: SurveyEvent): void {
  recorded.push({ ...event, recordedAt: new Date().toISOString() });
}

export function recordedSurveyEvents(): readonly RecordedSurveyEvent[] {
  return recorded;
}
