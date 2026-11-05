import type { BadgeColor } from '@smartleader/ui';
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

/**
 * Cor do `Badge` de status na TABELA de pesquisas · pílula colorida do DS
 * (`pill-color`), não o `Tag`: o `Tag` cinza é o chip branco com borda e não lê
 * como status. "Em construção" em cinza (pedido do Victor em 13/10/2026).
 */
export const STATUS_BADGES: Record<SurveyStatus, BadgeColor> = {
  draft: 'gray',
  active: 'success',
  paused: 'warning',
  finished: 'blue-gray',
};
