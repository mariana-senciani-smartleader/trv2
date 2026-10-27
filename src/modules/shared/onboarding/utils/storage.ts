import type {
  OnboardingProgress,
  OnboardingOverrides,
  OnboardingStepDef,
  OnboardingItem,
  OnboardingProcess,
  ItemGroup,
  ItemConfig,
  SmartboardingState,
  AdmitteesState,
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
  'personal-fields': 'admissao-digital',
  'profile-complement': 'admissao-digital',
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
  'personal-fields': 'Campos pessoais',
  'profile-complement': 'Sobre você · complemento',
  'personality-snapshot': 'Personalidade · Big Five',
  'communication-style': 'Estilo de comunicação',
  'psychosocial-pulse': 'Pulso psicossocial · NR-1',
  'access-instructions': 'Instruções de acesso',
  'wrap-up': 'Fechamento',
};

/* Oficial novo → item depois do qual ele entra nos processos já salvos. */
const AUTO_PLACE_AFTER: Record<string, string> = {
  'profile-complement': 'personal-fields',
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
  if (existing && existing.items.length > 0) {
    /* Reconciliação · backfill de officials novos que entraram no
       CANONICAL_STEPS depois que o state já estava persistido. Sem isso,
       items oficiais novos (ex: personal-fields adicionado em 2026-05-28)
       só apareceriam pra usuários com state vazio. Não toca em processes
       · admin precisa adicionar o item novo aos processos manualmente. */
    const existingIds = new Set(existing.items.map((i) => i.id));
    const missing = canonicalSteps.filter((s) => !existingIds.has(s.id));

    /* Normaliza grupo dos officials existentes · trata drift quando o
       OFFICIAL_ITEM_GROUPS muda no código (ex: 'personal-fields' moveu de
       'onboarding' pra 'admissao-digital'). Custom items não são tocados. */
    let groupDrift = false;
    const normalizedItems: OnboardingItem[] = existing.items.map((item) => {
      if (!item.isOfficial) return item;
      const canonicalGroup = OFFICIAL_ITEM_GROUPS[item.id];
      if (canonicalGroup && canonicalGroup !== item.group) {
        groupDrift = true;
        return { ...item, group: canonicalGroup };
      }
      return item;
    });

    if (missing.length === 0 && !groupDrift) return existing;

    const now = new Date().toISOString();
    const backfilled: OnboardingItem[] = missing.map((step) => ({
      id: step.id,
      kind: step.kind,
      group: OFFICIAL_ITEM_GROUPS[step.id] ?? 'onboarding',
      name: OFFICIAL_ITEM_NAMES[step.id] ?? step.id,
      title: step.defaultContent.title,
      body: step.defaultContent.body,
      mediaUrl: step.defaultContent.media,
      isOfficial: true,
      createdAt: now,
      updatedAt: now,
    }));
    /* Oficiais que entram também nos processos na primeira vez em que aparecem
       (só no backfill · se o admin tirar depois, não voltam). O complemento de
       "Sobre você" vai logo depois dele, onde ele estiver. */
    const processes = existing.processes.map((process) => {
      let itemIds = process.itemIds;
      missing.forEach((step) => {
        const after = AUTO_PLACE_AFTER[step.id];
        if (!after || itemIds.includes(step.id)) return;
        const anchor = itemIds.indexOf(after);
        if (anchor === -1) return;
        itemIds = [...itemIds.slice(0, anchor + 1), step.id, ...itemIds.slice(anchor + 1)];
      });
      return itemIds === process.itemIds ? process : { ...process, itemIds };
    });
    return { ...existing, items: [...normalizedItems, ...backfilled], processes };
  }
  const legacy = loadOverrides();
  return migrateLegacyToSmartboarding(canonicalSteps, legacy);
}

/* ──────────────────────────────────────────────────────────────────────────
 * Admissões (F1) · persistência separada do catálogo. CRUD imediato · sem
 * draft/dirty (convidar alguém é ação, não rascunho).
 * ────────────────────────────────────────────────────────────────────────── */

export const ADMITTEES_KEY = 'sl-smartboarding-admittees-v1';
export const ADMITTEES_CHANGED_EVENT = 'sl-smartboarding-admittees-changed';

export function loadAdmittees(): AdmitteesState {
  try {
    const raw = localStorage.getItem(ADMITTEES_KEY);
    if (!raw) return { admittees: [] };
    return JSON.parse(raw) as AdmitteesState;
  } catch {
    return { admittees: [] };
  }
}

export function saveAdmittees(state: AdmitteesState): void {
  try {
    localStorage.setItem(ADMITTEES_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(ADMITTEES_CHANGED_EVENT));
  } catch {
    /* ignore · localStorage full or unavailable */
  }
}

export function clearAdmittees(): void {
  try {
    localStorage.removeItem(ADMITTEES_KEY);
    window.dispatchEvent(new CustomEvent(ADMITTEES_CHANGED_EVENT));
  } catch {
    /* ignore */
  }
}

/* Token opaco do convite · 16 bytes aleatórios em hex (32 chars). Web Crypto
   garante aleatoriedade criptográfica · síncrono, sem precisar de await.
   O hash vai no link /onboarding?invite=<hash> (email e link compartilham). */
export function generateInviteHash(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
