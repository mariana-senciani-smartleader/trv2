import type { FC } from 'react';

export type OnboardingStepId =
  | 'welcome'
  | 'your-photo'
  | 'mission-vision-values'
  | 'meet-the-ceo'
  | 'meet-the-team'
  | 'documents'
  | 'digital-signature'
  | 'terms-of-acceptance'
  | 'personality-snapshot'
  | 'communication-style'
  | 'psychosocial-pulse'
  | 'access-instructions'
  | 'wrap-up'
  /* Open · permite custom step ids (gerados pelo configurador admin)
     manter autocomplete dos canônicos mas aceitar strings arbitrárias. */
  | (string & {});

/* Open string union · permite step types do dicionário (fase 2) sem refactor.
   Os literais explícitos são os "kinds" já implementados; `(string & {})`
   mantém autocomplete sem fechar o domínio. */
export type OnboardingStepKind =
  | 'data-form'
  | 'document-upload'
  | 'digital-signature'
  | 'terms-acknowledge'
  | 'media-acknowledge'
  | 'team-roster'
  | 'access-info'
  | 'likert-assessment'
  | 'scenario-quiz'
  | 'psychosocial-survey'
  | 'checklist'
  | 'training'
  | (string & {});

export type StepCategory = 'canonical-required' | 'canonical-optional';

/* NR-1 obriga proteger sinal psicossocial · resultados sensíveis ficam
   reservados ao RH; nunca exibir ao colaborador. */
export type StepDataVisibility = 'colaborador' | 'rh-only' | 'rh-and-leader';

export interface OnboardingStepContent {
  title: string;
  body: string;
  media?: string;
}

export interface OnboardingStepProps<TValue = unknown> {
  content: OnboardingStepContent;
  value: TValue | undefined;
  onChange: (data: TValue) => void;
  onComplete: (data?: TValue) => void;
  onSkip?: () => void;
}

export interface OnboardingStepDef {
  id: OnboardingStepId;
  kind: OnboardingStepKind;
  category: StepCategory;
  defaultContent: OnboardingStepContent;
  Component: FC<OnboardingStepProps>;
  canSkip: boolean;
  dataVisibility?: StepDataVisibility;
}

export interface OnboardingStepOverride {
  enabled?: boolean;
  title?: string;
  body?: string;
  mediaUrl?: string;
}

export interface OnboardingOverrides {
  byStepId: Partial<Record<OnboardingStepId, OnboardingStepOverride>>;
  order?: OnboardingStepId[];
  customSteps?: CustomStep[];
}

/* Custom steps · criados em runtime pelo configurador admin.
   Diferente dos canônicos (hardcoded em registry.ts), estes são totalmente
   editáveis · admin define id, title, body, e os items específicos do kind. */
export interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
}

export interface TrainingItem {
  id: string;
  title: string;
  description?: string;
  durationMin?: number;
}

export interface CustomStepBase {
  id: string;
  enabled: boolean;
  /* Posição na ordem · 0 = começo, N = após N-ésimo canonical. Ordem
     final aplica este offset depois de processar `order` canônico. */
  position: number;
  title: string;
  body: string;
}

export interface ChecklistStepData extends CustomStepBase {
  kind: 'checklist';
  items: ChecklistItem[];
}

export interface TrainingStepData extends CustomStepBase {
  kind: 'training';
  items: TrainingItem[];
}

export type CustomStep = ChecklistStepData | TrainingStepData;

export interface ResolvedStep extends OnboardingStepDef {
  content: OnboardingStepContent;
}

export interface OnboardingFlow {
  steps: ResolvedStep[];
}

export interface OnboardingProgress {
  currentStepId: OnboardingStepId | null;
  completedSteps: OnboardingStepId[];
  data: Partial<Record<OnboardingStepId, unknown>>;
  startedAt: string;
  completedAt: string | null;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Smartboarding (Fase 2.5) · catálogo de items + processos por role
 * ────────────────────────────────────────────────────────────────────────── */

/* Kind do item · open-string permite kinds futuros (Fase 3) sem refactor. */
export type ItemKind = OnboardingStepKind;

/* Grupo do item · 2 categorias canônicas que estruturam o catálogo. */
export type ItemGroup = 'admissao-digital' | 'onboarding';

/* Config específica por kind · discriminated union. Documento aceita
   tipo (CPF/RG/comprovante/...). Outros kinds podem ter shape próprio. */
export interface DocumentItemConfig {
  kind: 'document-upload';
  documentType: string;
}

export interface ChecklistItemConfig {
  kind: 'checklist';
  items: ChecklistItem[];
}

export interface TrainingItemConfig {
  kind: 'training';
  trainings: TrainingItem[];
}

export type ItemConfig =
  | DocumentItemConfig
  | ChecklistItemConfig
  | TrainingItemConfig
  | { kind: string; [key: string]: unknown };

export interface OnboardingItem {
  id: string;                              // uuid · oficiais usam ids estáveis (welcome, your-photo, ...)
  kind: ItemKind;
  group: ItemGroup;
  name: string;                            // nome interno (admin) · ex "CPF", "Termo LGPD"
  title: string;                           // título visível pro colaborador
  body?: string;
  mediaUrl?: string;
  config?: ItemConfig;                     // específico por kind
  /* Items oficiais (13 canônicos pré-cadastrados) não podem ser deletados ·
     admin edita texto/mídia/config mas o esqueleto continua. */
  isOfficial: boolean;
  createdAt: string;
  updatedAt: string;
}

/* Processo de onboarding · fluxo nomeado pra um grupo de pessoas (vendedores,
   gerentes, etc). Referencia items do catálogo por id, ordem da sequência
   determina ordem do player. `assignedRoles: ['*']` = universal. */
export interface OnboardingProcess {
  id: string;
  name: string;
  description?: string;
  assignedRoles: string[];                 // ['vendedor', 'sdr'] · ['*'] universal
  itemIds: string[];                       // sequência ordenada · referencia OnboardingItem.id
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

/* State persistido em sl-smartboarding-v1 · catálogo + processos. */
export interface SmartboardingState {
  items: OnboardingItem[];
  processes: OnboardingProcess[];
}
