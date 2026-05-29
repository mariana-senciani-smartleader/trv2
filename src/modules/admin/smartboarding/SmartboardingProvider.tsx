import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import {
  SmartboardingContext,
  type ItemDraft,
  type ProcessDraft,
  type SmartboardingTab,
} from './SmartboardingContext';
import { CANONICAL_STEPS } from '../../shared/onboarding/registry';
import {
  loadOrInitSmartboarding,
  saveSmartboarding,
  clearSmartboarding,
  seedOfficialItems,
} from '../../shared/onboarding/utils/storage';
import type {
  OnboardingItem,
  OnboardingProcess,
  SmartboardingState,
} from '../../shared/onboarding/types';

function cloneState(s: SmartboardingState): SmartboardingState {
  return {
    items: s.items.map((i) => ({ ...i })),
    processes: s.processes.map((p) => ({
      ...p,
      assignedRoles: [...p.assignedRoles],
      itemIds: [...p.itemIds],
    })),
  };
}

function statesEqual(a: SmartboardingState, b: SmartboardingState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function SmartboardingProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(
    () => cloneState(loadOrInitSmartboarding(CANONICAL_STEPS)),
    [],
  );
  const [saved, setSaved] = useState<SmartboardingState>(initial);
  const [draft, setDraft] = useState<SmartboardingState>(initial);
  const [activeTab, setActiveTab] = useState<SmartboardingTab>('admittees');

  const isDirty = !statesEqual(draft, saved);

  /* Avisa o admin se ele tentar sair com alterações não salvas. */
  useEffect(() => {
    if (!isDirty) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  /* Item CRUD */

  const createItem = useCallback((itemDraft: ItemDraft): string => {
    const id = genId('item');
    const now = new Date().toISOString();
    const item: OnboardingItem = {
      id,
      kind: itemDraft.kind,
      group: itemDraft.group,
      name: itemDraft.name,
      title: itemDraft.title,
      body: itemDraft.body,
      mediaUrl: itemDraft.mediaUrl,
      config: itemDraft.config,
      isOfficial: false,
      createdAt: now,
      updatedAt: now,
    };
    setDraft((prev) => ({ ...prev, items: [...prev.items, item] }));
    return id;
  }, []);

  const updateItem = useCallback(
    (id: string, partial: Partial<ItemDraft>) => {
      setDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            ...partial,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [],
  );

  const deleteItem = useCallback((id: string) => {
    setDraft((prev) => {
      const target = prev.items.find((i) => i.id === id);
      if (!target || target.isOfficial) return prev;
      /* Cascade · remove o id de itemIds de processos que o referenciavam. */
      const processes = prev.processes.map((p) => ({
        ...p,
        itemIds: p.itemIds.filter((iid) => iid !== id),
      }));
      return {
        items: prev.items.filter((i) => i.id !== id),
        processes,
      };
    });
  }, []);

  /* Restaura item oficial ao default · re-seed do CANONICAL_STEPS. */
  const resetOfficialItem = useCallback((id: string) => {
    setDraft((prev) => {
      const seeds = seedOfficialItems(CANONICAL_STEPS);
      const seed = seeds.find((s) => s.id === id);
      if (!seed) return prev;
      return {
        ...prev,
        items: prev.items.map((item) => (item.id === id ? seed : item)),
      };
    });
  }, []);

  /* Process CRUD */

  const createProcess = useCallback((p: ProcessDraft): string => {
    const id = genId('process');
    const now = new Date().toISOString();
    const process: OnboardingProcess = {
      id,
      name: p.name,
      description: p.description,
      assignedRoles: [...p.assignedRoles],
      assignedContractTypes: p.assignedContractTypes
        ? [...p.assignedContractTypes]
        : undefined,
      itemIds: [...p.itemIds],
      itemConfigs: p.itemConfigs ? { ...p.itemConfigs } : undefined,
      enabled: p.enabled,
      createdAt: now,
      updatedAt: now,
    };
    setDraft((prev) => ({ ...prev, processes: [...prev.processes, process] }));
    return id;
  }, []);

  const updateProcess = useCallback(
    (id: string, partial: Partial<ProcessDraft>) => {
      setDraft((prev) => ({
        ...prev,
        processes: prev.processes.map((process) => {
          if (process.id !== id) return process;
          return {
            ...process,
            ...partial,
            assignedRoles: partial.assignedRoles
              ? [...partial.assignedRoles]
              : process.assignedRoles,
            assignedContractTypes:
              partial.assignedContractTypes !== undefined
                ? [...partial.assignedContractTypes]
                : process.assignedContractTypes,
            itemIds: partial.itemIds ? [...partial.itemIds] : process.itemIds,
            itemConfigs:
              partial.itemConfigs !== undefined
                ? { ...partial.itemConfigs }
                : process.itemConfigs,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [],
  );

  const deleteProcess = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      processes: prev.processes.filter((p) => p.id !== id),
    }));
  }, []);

  /* Persistência */

  const save = useCallback(() => {
    saveSmartboarding(draft);
    setSaved(cloneState(draft));
  }, [draft]);

  const discard = useCallback(() => {
    setDraft(cloneState(saved));
  }, [saved]);

  const reset = useCallback(() => {
    clearSmartboarding();
    const fresh = cloneState(loadOrInitSmartboarding(CANONICAL_STEPS));
    setSaved(fresh);
    setDraft(fresh);
  }, []);

  /* Lookups · operam sobre draft (admin vê o estado em edição). */
  const getItem = useCallback(
    (id: string) => draft.items.find((i) => i.id === id),
    [draft],
  );
  const getProcess = useCallback(
    (id: string) => draft.processes.find((p) => p.id === id),
    [draft],
  );

  const value = useMemo(
    () => ({
      saved,
      draft,
      isDirty,
      activeTab,
      setActiveTab,
      createItem,
      updateItem,
      deleteItem,
      resetOfficialItem,
      createProcess,
      updateProcess,
      deleteProcess,
      save,
      discard,
      reset,
      getItem,
      getProcess,
    }),
    [
      saved,
      draft,
      isDirty,
      activeTab,
      createItem,
      updateItem,
      deleteItem,
      resetOfficialItem,
      createProcess,
      updateProcess,
      deleteProcess,
      save,
      discard,
      reset,
      getItem,
      getProcess,
    ],
  );

  return (
    <SmartboardingContext.Provider value={value}>
      {children}
    </SmartboardingContext.Provider>
  );
}
