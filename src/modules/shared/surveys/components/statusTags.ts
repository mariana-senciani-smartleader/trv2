import type { SurveyStatus } from '../types';

/* `TagColor` existe no pacote mas o barrel não exporta · subconjunto redeclarado. */
type StatusTone = 'success' | 'warning' | 'gray';

/** Cor do `Tag` de status · o texto vem de `SURVEY_STATUS_LABELS`. */
export const STATUS_TAGS: Record<SurveyStatus, { color: StatusTone; dot: boolean }> = {
  draft: { color: 'gray', dot: true },
  active: { color: 'success', dot: true },
  paused: { color: 'warning', dot: false },
  finished: { color: 'gray', dot: false },
};
