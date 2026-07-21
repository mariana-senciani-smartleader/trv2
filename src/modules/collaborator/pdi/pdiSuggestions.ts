import type { IconName } from '@smartleader/ui';
import type { PdiFormValues } from './components/PdiActionForm/PdiActionForm';
import { AI_SUGGESTIONS, COMBO_CLUSTERS, COMPETENCIES, DEFAULT_RESPONSIBLE } from './data/mock';
import type {
  AiActionSuggestion,
  ComboCompetency,
  PdiAction,
  PdiCombo,
  PdiTask,
  SuggestedTask,
} from './data/types';

/** Cor de acento por tom (mesma linguagem visual dos indicadores). */
export const ACCENT_VAR: Record<string, string> = {
  blue: 'var(--sl-sia-tone-blue)',
  green: 'var(--sl-sia-tone-green)',
  orange: 'var(--sl-sia-tone-orange)',
  violet: 'var(--sl-sia-tone-violet)',
  gray: 'var(--sl-sia-tone-gray)',
};

/** Acento (cor) + ícone da categoria de uma sugestão. */
export function suggestionVisual(suggestion: AiActionSuggestion): { accent: string; icon: IconName } {
  const competency = COMPETENCIES.find((c) => c.id === suggestion.competencyId);
  const accentKey = competency?.indicators[0]?.accent ?? 'gray';
  return {
    accent: ACCENT_VAR[accentKey] ?? ACCENT_VAR.gray,
    icon: competency?.icon ?? 'stars-02',
  };
}

/* ── Combos de PDI ────────────────────────────────────────────────────────
   A SIA sintetiza as competências a desenvolver em frentes (combos), agrupando
   competências próximas. A quantidade de combos escala com quantas competências
   há a desenvolver: até 2 → 1 combo · 3-4 → 2 combos · 5+ → 3 combos. */

/** Quantos combos sugerir para um dado número de competências a desenvolver. */
export function comboCountForScale(competencyCount: number): number {
  if (competencyCount <= 2) return 1;
  if (competencyCount <= 4) return 2;
  return 3;
}

/** Atividades foco do grupo · em largura (uma por competência-base) até o teto.
   `shift` rotaciona o ponto de partida de cada pool (varia a cada regeração). */
function pickActivities(baseSuggestions: AiActionSuggestion[], max = 3, shift = 0): SuggestedTask[] {
  const pools = baseSuggestions.map((s) => {
    const tasks = s.tasks ?? [];
    return tasks.length ? tasks.map((_, i) => tasks[(i + shift) % tasks.length]) : tasks;
  });
  const activities: SuggestedTask[] = [];
  for (let round = 0; activities.length < max && pools.some((p) => p.length > round); round += 1) {
    for (const pool of pools) {
      if (activities.length >= max) break;
      const task = pool[round];
      if (task) activities.push(task);
    }
  }
  return activities;
}

/**
 * Sintetiza as competências a desenvolver (score < meta) em combos de PDI.
 * Agrupa por cluster de afinidade e respeita o teto da escala · se houver mais
 * clusters ativos que o teto, funde os excedentes na última frente.
 *
 * `variant` (0 = geração inicial) troca o ângulo da solução (título/porquê) e
 * rotaciona as atividades · usado ao regerar. `prompt` (texto livre do usuário)
 * ajusta o foco da justificativa. Cada variação > 0 recebe id próprio, então as
 * novas sugestões reaparecem mesmo que as anteriores tenham sido aceitas/removidas.
 */
export function buildCombos(variant = 0, prompt = ''): PdiCombo[] {
  const gaps = COMPETENCIES.filter((c) => c.score < c.target);
  const gapIds = new Set(gaps.map((c) => c.id));
  const maxCombos = comboCountForScale(gaps.length);

  const active = COMBO_CLUSTERS.map((cluster) => ({
    cluster,
    ids: cluster.competencyIds.filter((id) => gapIds.has(id)),
  })).filter((entry) => entry.ids.length > 0);

  const kept = active.slice(0, maxCombos);
  for (const overflow of active.slice(maxCombos)) {
    kept[kept.length - 1].ids.push(...overflow.ids);
  }

  const promptNote = prompt.trim() ? ` Ajustei o foco ao seu pedido: "${prompt.trim()}".` : '';

  return kept.map(({ cluster, ids }) => {
    /* Competências agrupadas, com a nota da avaliação · maior gap (mais peso) primeiro. */
    const competencies: ComboCompetency[] = ids
      .map((id) => COMPETENCIES.find((c) => c.id === id))
      .filter((c): c is (typeof COMPETENCIES)[number] => Boolean(c))
      .map((c) => ({ name: c.name, score: c.score, target: c.target }))
      .sort((a, b) => b.target - b.score - (a.target - a.score));
    const baseSuggestions = ids
      .map((id) => AI_SUGGESTIONS.find((s) => s.competencyId === id))
      .filter((s): s is AiActionSuggestion => Boolean(s));
    const activities = pickActivities(baseSuggestions, 3, variant);
    const deadlineOffsetDays = baseSuggestions.reduce((max, s) => Math.max(max, s.deadlineOffsetDays), 0) || 90;

    /* Ângulo da solução · base na geração inicial, alterna nos alternates ao regerar. */
    const angle =
      variant > 0 && cluster.alternates.length
        ? cluster.alternates[(variant - 1) % cluster.alternates.length]
        : { title: cluster.title, why: cluster.why };

    return {
      id: variant > 0 ? `${cluster.id}-v${variant}` : cluster.id,
      name: cluster.name,
      icon: cluster.icon,
      accent: cluster.accent,
      competencies,
      title: angle.title,
      why: `${angle.why}${promptNote}`,
      activities,
      training: baseSuggestions.find((s) => s.training)?.training,
      recommendedContent: baseSuggestions.find((s) => s.recommendedContent)?.recommendedContent,
      deadlineOffsetDays,
    };
  });
}

function addDaysBr(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('pt-BR');
}

/** Converte um combo aceito numa ação de PDI pronta pro plano. */
export function comboToAction(combo: PdiCombo, responsible: string, id: string): PdiAction {
  const tasks: PdiTask[] = combo.activities.map((task, i) => ({
    id: `t-${combo.id}-${i}`,
    title: task.title,
    methodology: task.methodology,
    date: addDaysBr(task.offsetDays),
    done: false,
  }));
  const comboNames = combo.competencies.map((c) => c.name);
  const competencyIds = COMPETENCIES.filter((c) => comboNames.includes(c.name)).map((c) => c.id);

  return {
    id,
    visibleToCollaborator: true,
    visibleToLeader: true,
    category: 'comportamental',
    action: combo.title,
    develop: combo.why,
    why: combo.why,
    deadline: addDaysBr(combo.deadlineOffsetDays),
    training: combo.training ?? '',
    recommendedContentTitle: combo.recommendedContent?.title ?? '',
    recommendedContentMeta: combo.recommendedContent?.meta ?? '',
    competencies: competencyIds,
    mainCompetency: comboNames[0] ?? '',
    tasks,
    responsible,
    notes: '',
  };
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
