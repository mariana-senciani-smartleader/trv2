/**
 * Log mock dos aceites com avaliação cruzada · DESCARTA no port (vira o
 * registro de auditoria da API). Guarda os eventos em memória, na ordem em que
 * dispararam.
 */
import type { CrossAcceptedEvent } from '../rules/crossEvaluation';

const recorded: CrossAcceptedEvent[] = [];

export function recordCrossAcceptedEvents(events: readonly CrossAcceptedEvent[]): void {
  recorded.push(...events);
}

export function recordedCrossAcceptedEvents(): readonly CrossAcceptedEvent[] {
  return recorded;
}
