import { DEFAULT_EVALUATION_SETTINGS } from '../data/evaluationSettings';
import type { EvaluationSettings } from '../types';

const STORAGE_KEY = 'sl-evaluation-settings';

/**
 * Merge do que está salvo com os defaults · item novo na definição entra com o
 * default, item removido cai fora, valor corrompido no storage é descartado.
 *
 * É esse descarte que fez a saída das permissões pro Setup não exigir migração:
 * as chaves antigas simplesmente não estão mais nos defaults.
 */
function merge(raw: unknown): EvaluationSettings {
  const settings: EvaluationSettings = {
    toggles: { ...DEFAULT_EVALUATION_SETTINGS.toggles },
  };
  if (typeof raw !== 'object' || raw === null) return settings;

  const stored = raw as { toggles?: unknown };

  if (typeof stored.toggles === 'object' && stored.toggles !== null) {
    const toggles = stored.toggles as Record<string, unknown>;
    for (const key of Object.keys(settings.toggles)) {
      if (typeof toggles[key] === 'boolean') settings.toggles[key] = toggles[key];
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
