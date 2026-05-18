import type {
  OnboardingProgress,
  OnboardingOverrides,
  OnboardingStepDef,
  OnboardingItem,
  OnboardingProcess,
  ItemGroup,
  ItemConfig,
  SmartboardingState,
} from '../types';

const PROGRESS_KEY = 'sl-onboarding-v1';
const OVERRIDES_KEY = 'sl-onboarding-overrides-v1';

export function loadProgress(profileKey: string): OnboardingProgress | null {
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY}:${profileKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as OnboardingProgress;
  } catch {
    return null;
  }
}

export function saveProgress(profileKey: string, progress: OnboardingProgress): void {
  try {
    localStorage.setItem(`${PROGRESS_KEY}:${profileKey}`, JSON.stringify(progress));
  } catch {
    /* ignore · localStorage full or unavailable */
  }
}

export function clearProgress(profileKey: string): void {
  try {
    localStorage.removeItem(`${PROGRESS_KEY}:${profileKey}`);
  } catch {
    /* ignore */
  }
}

export function loadOverrides(): OnboardingOverrides {
  try {
    const raw = localStorage.getItem(OVERRIDES_KEY);
    if (!raw) return { byStepId: {} };
    return JSON.parse(raw) as OnboardingOverrides;
  } catch {
    return { byStepId: {} };
  }
}

/* CustomEvent disparado quando overrides mudam (mesma aba) ·
   OnboardingProvider escuta pra re-ler o storage e re-resolver o flow.
   Cross-tab usa o `storage` event nativo do localStorage. */
export const OVERRIDES_CHANGED_EVENT = 'sl-onboarding-overrides-changed';

export function saveOverrides(overrides: OnboardingOverrides): void {
  try {
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent(OVERRIDES_CHANGED_EVENT));
  } catch {
    /* ignore · localStorage full or unavailable */
  }
}

export function clearOverrides(): void {
  try {
    localStorage.removeItem(OVERRIDES_KEY);
    window.dispatchEvent(new CustomEvent(OVERRIDES_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
}

/* ──────────────────────────────────────────────────────────────────────────
 * Smartboarding (Fase 2.5) · novo state com catálogo de items + processos.
 * Convive com legacy overrides durante a migração transparente.
 * ────────────────────────────────────────────────────────────────────────── */

export const SMARTBOARDING_KEY = 'sl-smartboarding-v1';
export const SMARTBOARDING_CHANGED_EVENT = 'sl-smartboarding-changed';

/* Mapeamento canonical → grupo do catálogo · documentos/foto/assinatura/termos
   vão pra admissão digital · resto pra onboarding cultural/assessment/acessos. */
const OFFICIAL_ITEM_GROUPS: Record<string, ItemGroup> = {
  welcome: 'onboarding',
  'your-photo': 'admissao-digital',
  'mission-vision-values': 'onboarding',
  'meet-the-ceo': 'onboarding',
  'meet-the-team': 'onboarding',
  documents: 'admissao-digital',
  'digital-signature': 'admissao-digital',
  'terms-of-acceptance': 'admissao-digital',
  'personality-snapshot': 'onboarding',
  'communication-style': 'onboarding',
  'psychosocial-pulse': 'onboarding',
  'access-instructions': 'onboarding',
  'wrap-up': 'onboarding',
};

const OFFICIAL_ITEM_NAMES: Record<string, string> = {
  welcome: 'Boas-vindas',
  'your-photo': 'Sua foto',
  'mission-vision-values': 'Missão, Visão e Valores',
  'meet-the-ceo': 'Palavra do CEO',
  'meet-the-team': 'Conheça o time',
  documents: 'Documentos da admissão',
  'digital-signature': 'Assinatura digital',
  'terms-of-acceptance': 'Termos de aceite',
  'personality-snapshot': 'Personalidade · Big Five',
  'communication-style': 'Estilo de comunicação',
  'psychosocial-pulse': 'Pulso psicossocial · NR-1',
  'access-instructions': 'Instruções de acesso',
  'wrap-up': 'Fechamento',
};

export function loadSmartboarding(): SmartboardingState | null {
  try {
    const raw = localStorage.getItem(SMARTBOARDING_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SmartboardingState;
  } catch {
    return null;
  }
}

export function saveSmartboarding(state: SmartboardingState): void {
  try {
    localStorage.setItem(SMARTBOARDING_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(SMARTBOARDING_CHANGED_EVENT));
  } catch {
    /* ignore · localStorage full or unavailable */
  }
}

export function clearSmartboarding(): void {
  try {
    localStorage.removeItem(SMARTBOARDING_KEY);
    window.dispatchEvent(new CustomEvent(SMARTBOARDING_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
}

/* Seed dos 13 items oficiais a partir do CANONICAL_STEPS. Usado pra migração
   e pra inicialização fresh (quando nada existe no localStorage). */
export function seedOfficialItems(
  canonicalSteps: OnboardingStepDef[],
  legacyOverrides?: OnboardingOverrides,
): OnboardingItem[] {
  const now = new Date().toISOString();
  return canonicalSteps.map((step) => {
    const ov = legacyOverrides?.byStepId[step.id];
    const item: OnboardingItem = {
      id: step.id,
      kind: step.kind,
      group: OFFICIAL_ITEM_GROUPS[step.id] ?? 'onboarding',
      name: OFFICIAL_ITEM_NAMES[step.id] ?? step.id,
      title: ov?.title ?? step.defaultContent.title,
      body: ov?.body ?? step.defaultContent.body,
      mediaUrl: ov?.mediaUrl ?? step.defaultContent.media,
      isOfficial: true,
      createdAt: now,
      updatedAt: now,
    };
    return item;
  });
}

/* Migrador · converte legacy OnboardingOverrides em SmartboardingState.
   - Items oficiais herdam overrides de texto/mídia
   - Custom steps (checklist/training) viram items custom no grupo "onboarding"
   - Cria processo "Padrão" com assignedRoles ['*'] e itemIds na ordem legacy */
export function migrateLegacyToSmartboarding(
  canonicalSteps: OnboardingStepDef[],
  legacy: OnboardingOverrides,
): SmartboardingState {
  const now = new Date().toISOString();
  const officialItems = seedOfficialItems(canonicalSteps, legacy);

  const customItems: OnboardingItem[] = (legacy.customSteps ?? []).map(
    (custom) => {
      let config: ItemConfig;
      if (custom.kind === 'checklist') {
        config = { kind: 'checklist', items: custom.items };
      } else {
        config = { kind: 'training', trainings: custom.items };
      }
      const item: OnboardingItem = {
        id: custom.id,
        kind: custom.kind,
        group: 'onboarding',
        name: custom.title.replace(/\*/g, ''),
        title: custom.title,
        body: custom.body,
        config,
        isOfficial: false,
        createdAt: now,
        updatedAt: now,
      };
      return item;
    },
  );

  const allItems = [...officialItems, ...customItems];

  /* Ordem do processo "Padrão" · respeita o `order` do legacy se existe;
     senão usa a ordem natural dos canônicos. Custom steps entram na posição
     deles (interleaved como o buildFlow legacy faz). */
  const canonicalOrder = legacy.order
    ? legacy.order.filter((id) => canonicalSteps.some((s) => s.id === id))
    : canonicalSteps.map((s) => s.id);

  /* Filtra canonical steps desabilitados explicitamente. */
  const enabledCanonical = canonicalOrder.filter((id) => {
    const step = canonicalSteps.find((s) => s.id === id);
    if (!step) return false;
    if (step.category === 'canonical-required') return true;
    const ov = legacy.byStepId[id];
    return ov?.enabled !== false;
  });

  /* Interleave dos customs nas posições · igual buildFlow legacy. */
  const customSorted = [...(legacy.customSteps ?? [])]
    .filter((c) => c.enabled)
    .sort((a, b) => a.position - b.position);

  const itemIds: string[] = [];
  let customCursor = 0;
  enabledCanonical.forEach((canonicalId, idx) => {
    while (
      customCursor < customSorted.length &&
      customSorted[customCursor].position <= idx
    ) {
      itemIds.push(customSorted[customCursor].id);
      customCursor += 1;
    }
    itemIds.push(canonicalId);
  });
  while (customCursor < customSorted.length) {
    itemIds.push(customSorted[customCursor].id);
    customCursor += 1;
  }

  const defaultProcess: OnboardingProcess = {
    id: 'default',
    name: 'Padrão',
    description: 'Processo aplicado a todos os colaboradores · base de admissão e onboarding',
    assignedRoles: ['*'],
    itemIds,
    enabled: true,
    createdAt: now,
    updatedAt: now,
  };

  return {
    items: allItems,
    processes: [defaultProcess],
  };
}

/* Load + migrate · primeiro tenta carregar o state novo. Se ausente, migra
   do legacy (com ou sem overrides). Se ambos vazios, cria fresh com 13
   oficiais e processo "Padrão" universal. */
export function loadOrInitSmartboarding(
  canonicalSteps: OnboardingStepDef[],
): SmartboardingState {
  const existing = loadSmartboarding();
  if (existing && existing.items.length > 0) return existing;
  const legacy = loadOverrides();
  return migrateLegacyToSmartboarding(canonicalSteps, legacy);
}
