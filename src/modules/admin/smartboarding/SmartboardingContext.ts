import { createContext } from 'react';
import type {
  ContractType,
  ItemConfig,
  ItemGroup,
  ItemKind,
  OnboardingItem,
  OnboardingProcess,
  SmartboardingState,
} from '../../shared/onboarding/types';

/* Payload pra criar/editar item · admin preenche campos básicos + config
   específico por kind. id, isOfficial e timestamps são preenchidos pelo
   provider. */
export interface ItemDraft {
  kind: ItemKind;
  group: ItemGroup;
  name: string;
  title: string;
  body?: string;
  mediaUrl?: string;
  config?: ItemConfig;
}

/* Payload pra criar/editar processo · admin preenche tudo exceto id e
   timestamps. itemIds em ordem é a sequência do fluxo. */
export interface ProcessDraft {
  name: string;
  description?: string;
  assignedRoles: string[];
  /* Restrição por vínculo · vazio = qualquer tipo. */
  assignedContractTypes?: ContractType[];
  itemIds: string[];
  /* Config por item escopado ao processo · ex assinatura digital. */
  itemConfigs?: Record<string, ItemConfig>;
  enabled: boolean;
}

export type SmartboardingTab = 'processes' | 'items' | 'admittees';

export interface SmartboardingContextValue {
  /* State persistido · saved é snapshot do último save (pra dirty); draft é o
     que o admin edita. */
  saved: SmartboardingState;
  draft: SmartboardingState;
  isDirty: boolean;

  /* Navegação interna entre as 2 abas. */
  activeTab: SmartboardingTab;
  setActiveTab: (tab: SmartboardingTab) => void;

  /* Item CRUD · operam sobre o draft. */
  createItem: (draft: ItemDraft) => string;
  updateItem: (id: string, partial: Partial<ItemDraft>) => void;
  deleteItem: (id: string) => void;
  resetOfficialItem: (id: string) => void;

  /* Process CRUD · operam sobre o draft. */
  createProcess: (draft: ProcessDraft) => string;
  updateProcess: (id: string, partial: Partial<ProcessDraft>) => void;
  deleteProcess: (id: string) => void;

  /* Persistência. */
  save: () => void;
  discard: () => void;
  reset: () => void;

  /* Lookups (operam sobre draft). */
  getItem: (id: string) => OnboardingItem | undefined;
  getProcess: (id: string) => OnboardingProcess | undefined;
}

const NOOP = () => {};
const EMPTY_STATE: SmartboardingState = { items: [], processes: [] };

export const SmartboardingContext = createContext<SmartboardingContextValue>({
  saved: EMPTY_STATE,
  draft: EMPTY_STATE,
  isDirty: false,
  activeTab: 'admittees',
  setActiveTab: NOOP,
  createItem: () => '',
  updateItem: NOOP,
  deleteItem: NOOP,
  resetOfficialItem: NOOP,
  createProcess: () => '',
  updateProcess: NOOP,
  deleteProcess: NOOP,
  save: NOOP,
  discard: NOOP,
  reset: NOOP,
  getItem: () => undefined,
  getProcess: () => undefined,
});
