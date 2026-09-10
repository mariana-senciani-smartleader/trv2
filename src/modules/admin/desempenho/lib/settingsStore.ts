import { DEFAULT_EVALUATION_SETTINGS } from '../data/evaluationSettings';
import type { EvaluationSettings, PermissionLevel } from '../types';

const STORAGE_KEY = 'sl-evaluation-settings';

const LEVELS: PermissionLevel[] = ['allowed', 'own-only', 'denied'];

function isLevel(value: unknown): value is PermissionLevel {
  return typeof value === 'string' && LEVELS.includes(value as PermissionLevel);
}

/**
 * Merge do que está salvo com os defaults · item novo na definição entra com o
 * default, item removido cai fora, valor corrompido no storage é descartado.
 */
function merge(raw: unknown): EvaluationSettings {
  const settings: EvaluationSettings = {
    toggles: { ...DEFAULT_EVALUATION_SETTINGS.toggles },
    levels: { ...DEFAULT_EVALUATION_SETTINGS.levels },
  };
  if (typeof raw !== 'object' || raw === null) return settings;

  const stored = raw as { toggles?: unknown; levels?: unknown };

  if (typeof stored.toggles === 'object' && stored.toggles !== null) {
    const toggles = stored.toggles as Record<string, unknown>;
    for (const key of Object.keys(settings.toggles)) {
      if (typeof toggles[key] === 'boolean') settings.toggles[key] = toggles[key];
    }
  }

  if (typeof stored.levels === 'object' && stored.levels !== null) {
    const levels = stored.levels as Record<string, unknown>;
    for (const key of Object.keys(settings.levels)) {
      if (isLevel(levels[key])) settings.levels[key] = levels[key];
    }
  }

  return settings;
}

export function readEvaluationSettings(): EvaluationSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return merge(JSON.parse(stored));
  } catch {
    /* storage indisponível ou JSON inválido · cai nos defaults */
  }
  return merge(null);
}

export function writeEvaluationSettings(settings: EvaluationSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage indisponível · o estado em memória segue valendo pra sessão */
  }
}
