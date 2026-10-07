/**
 * Telemetria mock · DESCARTA no port (o produto troca pelo cliente de analytics).
 * Só guarda os eventos em memória, na ordem em que dispararam.
 */
import type { CommentsReportEvent } from '../rules';

const recorded: CommentsReportEvent[] = [];

export function recordReportEvent(event: CommentsReportEvent): void {
  recorded.push(event);
}

export function recordedReportEvents(): readonly CommentsReportEvent[] {
  return recorded;
}
