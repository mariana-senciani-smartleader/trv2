import type { IconName } from '@smartleader/ui';
import type { PdiFormValues } from './components/PdiActionForm/PdiActionForm';
import { AI_SUGGESTIONS, COMPETENCIES, DEFAULT_RESPONSIBLE, type DeadlinePreset } from './data/mock';
import type { AiActionSuggestion } from './data/types';

/** Cor de acento por tom (mesma linguagem visual dos indicadores). */
export const ACCENT_VAR: Record<string, string> = {
  blue: 'var(--sl-sia-tone-blue)',
  green: 'var(--sl-sia-tone-green)',
  orange: 'var(--sl-sia-tone-orange)',
  violet: 'var(--sl-sia-tone-violet)',
  gray: 'var(--sl-sia-tone-gray)',
};

export interface SuggestionGroup {
  id: string;
  name: string;
  accent: string;
  icon: IconName;
  items: AiActionSuggestion[];
}

/** Acento (cor) + ícone da categoria de uma sugestão. */
export function suggestionVisual(suggestion: AiActionSuggestion): { accent: string; icon: IconName } {
  const competency = COMPETENCIES.find((c) => c.id === suggestion.competencyId);
  const accentKey = competency?.indicators[0]?.accent ?? 'gray';
  return {
    accent: ACCENT_VAR[accentKey] ?? ACCENT_VAR.gray,
    icon: competency?.icon ?? 'stars-02',
  };
}

/** Agrupa as sugestões por competência, preservando a ordem. Máx. 5 (DoD). */
export function groupSuggestions(): SuggestionGroup[] {
  const map = new Map<string, SuggestionGroup>();
  for (const suggestion of AI_SUGGESTIONS.slice(0, 5)) {
    const competency = COMPETENCIES.find((c) => c.id === suggestion.competencyId);
    const accent = competency?.indicators[0]?.accent ?? 'gray';
    if (!map.has(suggestion.competencyId)) {
      map.set(suggestion.competencyId, {
        id: suggestion.competencyId,
        name: suggestion.competencyName,
        accent: ACCENT_VAR[accent] ?? ACCENT_VAR.gray,
        icon: competency?.icon ?? 'stars-02',
        items: [],
      });
    }
    map.get(suggestion.competencyId)?.items.push(suggestion);
  }
  return Array.from(map.values());
}

export function offsetToPreset(days: number): DeadlinePreset {
  if (days === 30) return '30';
  if (days === 60) return '60';
  if (days === 90) return '90';
  return 'custom';
}

/** Preset de prazo do plano (30/90/180) mais próximo do offset da sugestão. */
function offsetToPlanPreset(days: number): '30' | '90' | '180' | 'custom' {
  if (days <= 45) return '30';
  if (days <= 135) return '90';
  return '180';
}

function addDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

/** Converte uma sugestão da SIA nos valores iniciais do formulário de plano. */
export function suggestionToValues(suggestion: AiActionSuggestion): Partial<PdiFormValues> {
  const preset = offsetToPlanPreset(suggestion.deadlineOffsetDays);
  const competencyIds = COMPETENCIES.filter((c) => suggestion.competencies.includes(c.name)).map((c) => c.id);
  const why = suggestion.why ?? suggestion.develop;

  const tasks = (suggestion.tasks ?? []).map((t, i) => ({
    id: `t-${suggestion.id}-${i}`,
    title: t.title,
    methodology: t.methodology,
    date: addDays(t.offsetDays),
    done: false,
  }));

  return {
    action: suggestion.title,
    why,
    develop: why,
    tasks,
    mainCompetency: suggestion.mainCompetency ?? suggestion.competencyName,
    competencies: competencyIds,
    deadlinePreset: preset,
    deadline: addDays(suggestion.deadlineOffsetDays),
    training: suggestion.training ?? '',
    recommendedContentTitle: suggestion.recommendedContent?.title ?? '',
    recommendedContentMeta: suggestion.recommendedContent?.meta ?? '',
    responsible: DEFAULT_RESPONSIBLE,
    category: 'comportamental',
  };
}
