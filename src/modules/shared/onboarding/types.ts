import type { FC } from 'react';
import type { SignatureItemConfig } from './signature/config';

/* Re-export · mantém types.ts como barrel do domínio. Detalhes do config
   de assinatura ficam em signature/config.ts (config admin) e os contratos
   runtime do conjunto probatório em signature/runtime.ts. */
export type { SignatureItemConfig } from './signature/config';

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
  | 'personal-fields'
  | 'custom-fields'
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
  /* Config resolvido do item NESTE processo · injetado pelo builder
     (buildFlowFromProcess) pros steps config-driven. Item-scoped pra
     personal-fields (item.config), process-scoped pra digital-signature
     (process.itemConfigs[itemId]). Steps narrow via type guard. */
  itemConfig?: ItemConfig;
  /* Posição real no fluxo resolvido · injetada pelo builder pros steps
     config-driven (eyebrow "Passo X de Y"). Undefined nos steps legados
     que ainda hardcodam o número. */
  stepNumber?: number;
  totalSteps?: number;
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

/* Slot de documento · uma linha de upload no passo de documentos. */
export interface DocumentSlot {
  id: string;
  label: string;            // "Identidade (RG ou CNH)"
  description?: string;     // "PDF ou imagem · frente e verso"
  documentType: string;     // chave do tipo (RG/comprovante-residencia/...)
  required: boolean;
}

/* Config específica por kind · discriminated union. Documento coleta uma
   lista de slots (multi-documento). `documentType` é legado (editor antigo
   de tipo único) · mantido opcional pra retrocompat com configs persistidos.
   `slots` ausente/vazio → o player usa DEFAULT_DOCUMENT_SLOTS. */
export interface DocumentItemConfig {
  kind: 'document-upload';
  documentType?: string;
  slots?: DocumentSlot[];
}

export interface ChecklistItemConfig {
  kind: 'checklist';
  items: ChecklistItem[];
}

export interface TrainingItemConfig {
  kind: 'training';
  trainings: TrainingItem[];
}

/* Campos pessoais · perfil que o colaborador preenche em algum step do
   processo. O admin decide quais dos campos default ficam ligados; a UX
   de cada campo (input, textarea, lista) é resolvida no player (Fase 2). */
export type PersonalFieldId =
  | 'estado-civil'
  | 'escolaridade'
  | 'data-nascimento'
  | 'sobre-mim'
  | 'formacao'
  | 'experiencias'
  | 'idiomas'
  | 'certificacoes'
  | 'projetos'
  | 'voluntariado'
  | 'artigos';

export interface PersonalFieldSpec {
  id: PersonalFieldId;
  enabled: boolean;
}

export interface PersonalFieldsItemConfig {
  kind: 'personal-fields';
  /* Ordem do array = ordem de exibição no player. */
  fields: PersonalFieldSpec[];
  /* Instrução opcional no topo do form. */
  instruction?: string;
}

export type ItemConfig =
  | DocumentItemConfig
  | ChecklistItemConfig
  | TrainingItemConfig
  | SignatureItemConfig
  | PersonalFieldsItemConfig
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

/* Tipos canônicos de vínculo do mercado brasileiro · usados pra segmentar
   processos por tipo de contrato (além do role/cargo). */
export type ContractType =
  | 'clt'
  | 'pj'
  | 'estagiario'
  | 'jovem-aprendiz'
  | 'temporario'
  | 'trainee'
  | 'autonomo'
  | 'terceirizado'
  | 'socio';

/* Processo de onboarding · fluxo nomeado pra um grupo de pessoas (vendedores,
   gerentes, etc). Referencia items do catálogo por id, ordem da sequência
   determina ordem do player. `assignedRoles: ['*']` = universal por role.
   `assignedContractTypes` vazio/undefined = universal por vínculo. */
export interface OnboardingProcess {
  id: string;
  name: string;
  description?: string;
  assignedRoles: string[];                 // ['vendedor', 'sdr'] · ['*'] universal
  /* Restrição por tipo de contrato · combina com assignedRoles via AND.
     Array vazio (ou undefined) = sem restrição (qualquer tipo de vínculo). */
  assignedContractTypes?: ContractType[];
  itemIds: string[];                       // sequência ordenada · referencia OnboardingItem.id
  /* Config por item · ESCOPADO ao processo. O item é só o tipo; o envelope
     de assinatura (documentos, signatários, auth, cláusula) muda por público
     (diretores vs coordenadores), então vive aqui. Chave = itemId · itemIds
     deduplica, logo no máximo 1 entrada por item. */
  itemConfigs?: Record<string, ItemConfig>;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

/* State persistido em sl-smartboarding-v1 · catálogo + processos. */
export interface SmartboardingState {
  items: OnboardingItem[];
  processes: OnboardingProcess[];
}

/* ──────────────────────────────────────────────────────────────────────────
 * Admissões (F1) · pessoas convidadas pra um processo de onboarding.
 * Persistido em chave separada (sl-smartboarding-admittees-v1) · não entra
 * no draft/dirty do catálogo · convidar é ação imediata, não rascunho.
 * ────────────────────────────────────────────────────────────────────────── */

/* Estágio do convite/onboarding de uma pessoa. */
export type InviteStatus =
  | 'aguardando'   // convite criado, ainda não começou
  | 'em-andamento' // colaborador entrou e está preenchendo
  | 'concluido'    // terminou o fluxo
  | 'cancelado';   // RH cancelou o convite

/* Como o convite chega até a pessoa. */
export type InviteMethod = 'email' | 'link';

export interface AdmitteeInvite {
  method: InviteMethod;
  /* Token opaco do link · /onboarding?invite=<hash>. Gerado via Web Crypto.
     Vale pros dois métodos (email também carrega o hash no link). */
  hash: string;
  /* Marca quando o convite foi "enviado" (mock até o backend). */
  sentAt?: string;
}

/* Pessoa convidada pro onboarding. Campos obrigatórios = mínimo pra emitir
   o convite e casar com um processo; opcionais = enriquecimento de RH.
   `directLeader` é texto livre (stopgap até Combobox Tier 1 no @smartleader/ui
   permitir busca num diretório de pessoas · ver reference_ds4_audit). */
export interface Admittee {
  id: string;

  /* Obrigatórios */
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  document: string;          // CPF
  role: string;              // cargo
  area: string;              // área / departamento
  directLeader: string;      // líder direto (nome · texto livre por ora)
  isLeader: boolean;         // esta pessoa lidera outras
  admissionDate: string;     // ISO date (yyyy-mm-dd)

  /* Opcionais */
  contractType?: ContractType;
  registration?: string;     // matrícula
  unit?: string;             // unidade
  directorate?: string;      // diretoria
  regional?: string;
  shift?: string;            // turno
  cell?: string;             // célula

  /* Atribuição de processo · explícito vence; ausente = resolve por
     role + contractType (AND) na hora de exibir. */
  processId?: string;

  status: InviteStatus;
  invite: AdmitteeInvite;
  createdAt: string;
  updatedAt: string;
}

/* State persistido em sl-smartboarding-admittees-v1. */
export interface AdmitteesState {
  admittees: Admittee[];
}
