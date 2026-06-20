/* Workflows mock pro Step 3 (Workflow) · usados no WorkflowImportModal.
   Triagem é sempre a primeira etapa (fixed) e Aprovados a última (fixed) ·
   essas duas não podem ser editadas/reordenadas. As do meio são livres
   (drag-and-drop pra reordenar). */

import type { IconName } from '@smartleader/ui';

export type WorkflowStageTint = 'brand' | 'success' | 'gray';

/* Pergunta de um tópico do roteiro · texto livre. */
export interface RoteiroQuestion {
  id: string;
  text: string;
}

/* Tópico do roteiro de uma etapa · título + perguntas. */
export interface RoteiroTopic {
  id: string;
  title: string;
  questions: RoteiroQuestion[];
}

export interface WorkflowStage {
  id: string;
  title: string;
  /** Texto de apoio · ex "Ligação por telefone". */
  description?: string;
  /** Nome do ícone do sml-ui pra caixa do indicador. */
  iconName: IconName;
  /** Tint da caixa do ícone. */
  tint: WorkflowStageTint;
  /** Id do tipo da etapa (WORKFLOW_STAGE_TYPES) · usado pra pré-preencher na edição. */
  typeId?: string;
  /** Roteiro da etapa (tópicos + perguntas) · fonte do contador "N tópicos". */
  roteiro?: RoteiroTopic[];
  /** Nº de tópicos do roteiro · undefined = "Sem roteiro". */
  topicos?: number;
  /** Etapas fixas (Triagem / Aprovados) · não reordenam nem editam. */
  fixed?: boolean;
}

/* Config de notificação · uma por toggle da aba Notificações. */
export interface WorkflowNotificationSetting {
  enabled: boolean;
  templateId: string | null;
}

export interface WorkflowNotifications {
  /** Notificar candidatos ao avançarem de etapa. */
  avancarEtapa: WorkflowNotificationSetting;
  /** Notificar candidatos aprovados na vaga. */
  aprovados: WorkflowNotificationSetting;
  /** Notificar candidatos reprovados na vaga. */
  reprovados: WorkflowNotificationSetting;
}

export const DEFAULT_WORKFLOW_NOTIFICATIONS: WorkflowNotifications = {
  avancarEtapa: { enabled: true, templateId: null },
  aprovados: { enabled: false, templateId: null },
  reprovados: { enabled: false, templateId: null },
};

export interface Workflow {
  id: string;
  name: string;
  stages: WorkflowStage[];
  /** Config de notificações (aba Notificações do modal Configurar Workflow). */
  notifications?: WorkflowNotifications;
}

/* ─── Etapas base (catálogo) ─────────────────────────────────── */

const TRIAGEM: WorkflowStage = {
  id: 'triagem',
  title: 'Triagem',
  description: 'Etapa inicial de todo processo seletivo. Não é possível modificar esta etapa.',
  iconName: 'filter-funnel-01',
  tint: 'gray',
  fixed: true,
};

const APROVADOS: WorkflowStage = {
  id: 'aprovados',
  title: 'Aprovados',
  description: 'Etapa final de todo processo seletivo. Não é possível modificar esta etapa.',
  iconName: 'check-circle',
  tint: 'success',
  fixed: true,
};

const BATE_PAPO_RH: WorkflowStage = {
  id: 'bate-papo-rh',
  title: 'Bate papo com RH',
  description: 'Ligação por telefone',
  iconName: 'phone-01',
  tint: 'brand',
  topicos: 3,
};

const ENTREVISTA_GESTOR: WorkflowStage = {
  id: 'entrevista-gestor',
  title: 'Entrevista com Gestor',
  description: 'Entrevista online',
  iconName: 'message-chat-circle',
  tint: 'brand',
  topicos: 4,
};

const TESTE_TECNICO: WorkflowStage = {
  id: 'teste-tecnico',
  title: 'Teste técnico',
  description: 'Teste',
  iconName: 'clipboard',
  tint: 'brand',
  topicos: 10,
};

const OFERTA_FINAL: WorkflowStage = {
  id: 'oferta-final',
  title: 'Oferta final',
  description: 'Oferta',
  iconName: 'send-03',
  tint: 'brand',
};

const DINAMICA_GRUPO: WorkflowStage = {
  id: 'dinamica-grupo',
  title: 'Dinâmica em grupo',
  description: 'Atividade presencial',
  iconName: 'users-01',
  tint: 'brand',
  topicos: 2,
};

const FIT_CULTURAL: WorkflowStage = {
  id: 'fit-cultural',
  title: 'Fit cultural',
  description: 'Conversa com o time',
  iconName: 'heart-hand',
  tint: 'brand',
  topicos: 5,
};

/* ─── Workflows mock ─────────────────────────────────────────── */

export const MOCK_WORKFLOWS: Workflow[] = [
  {
    id: 'product-designer-sr',
    name: 'Workflow de Product Designer Sr',
    stages: [
      TRIAGEM,
      BATE_PAPO_RH,
      ENTREVISTA_GESTOR,
      TESTE_TECNICO,
      OFERTA_FINAL,
      APROVADOS,
    ],
  },
  {
    id: 'marketing',
    name: 'Workflow de Marketing',
    stages: [TRIAGEM, BATE_PAPO_RH, FIT_CULTURAL, ENTREVISTA_GESTOR, APROVADOS],
  },
  {
    id: 'vendas',
    name: 'Workflow de Vendas',
    stages: [TRIAGEM, DINAMICA_GRUPO, APROVADOS],
  },
  {
    id: 'engenharia',
    name: 'Workflow de Engenharia',
    stages: [
      TRIAGEM,
      BATE_PAPO_RH,
      TESTE_TECNICO,
      ENTREVISTA_GESTOR,
      FIT_CULTURAL,
      OFERTA_FINAL,
      APROVADOS,
    ],
  },
  {
    id: 'customer-success',
    name: 'Workflow de Customer Success',
    stages: [TRIAGEM, BATE_PAPO_RH, DINAMICA_GRUPO, FIT_CULTURAL, APROVADOS],
  },
  {
    id: 'dados',
    name: 'Workflow de Dados & BI',
    stages: [TRIAGEM, TESTE_TECNICO, ENTREVISTA_GESTOR, OFERTA_FINAL, APROVADOS],
  },
  {
    id: 'financeiro',
    name: 'Workflow de Financeiro',
    stages: [TRIAGEM, BATE_PAPO_RH, ENTREVISTA_GESTOR, APROVADOS],
  },
  {
    id: 'produto',
    name: 'Workflow de Produto',
    stages: [
      TRIAGEM,
      BATE_PAPO_RH,
      FIT_CULTURAL,
      ENTREVISTA_GESTOR,
      TESTE_TECNICO,
      OFERTA_FINAL,
      APROVADOS,
    ],
  },
];

/* ─── Criar workflow manual + adicionar etapa ────────────────── */

/* Tipos de etapa do Select "Tipo da etapa" (modal Nova etapa). Cada tipo
   define o ícone + tint da etapa criada · vira o `description` dela. */
export interface WorkflowStageType {
  id: string;
  label: string;
  iconName: IconName;
  tint: WorkflowStageTint;
}

export const WORKFLOW_STAGE_TYPES: WorkflowStageType[] = [
  { id: 'ligacao', label: 'Ligação por telefone', iconName: 'phone-01', tint: 'brand' },
  { id: 'entrevista', label: 'Entrevista online', iconName: 'message-chat-circle', tint: 'brand' },
  { id: 'teste', label: 'Teste', iconName: 'clipboard', tint: 'brand' },
  { id: 'oferta', label: 'Oferta', iconName: 'send-03', tint: 'brand' },
];

/* Workflow vazio · só Triagem (fixa) + Aprovados (fixa) · sem miolo.
   Clona as fixas pra não compartilhar referência com os mocks. */
export function createEmptyWorkflow(name: string): Workflow {
  return {
    id: `wf-${Date.now()}`,
    name: name.trim(),
    stages: [{ ...TRIAGEM }, { ...APROVADOS }],
    notifications: { ...DEFAULT_WORKFLOW_NOTIFICATIONS },
  };
}

/* Cria uma etapa a partir do nome + tipo (+ roteiro opcional) · title = nome,
   description = label do tipo, ícone/tint/typeId do tipo. O contador `topicos`
   vem do roteiro · sem tópicos → undefined → "Sem roteiro". */
export function createStageFromType(
  name: string,
  type: WorkflowStageType,
  roteiro?: RoteiroTopic[],
): WorkflowStage {
  const hasRoteiro = roteiro != null && roteiro.length > 0;
  return {
    id: `stage-${Date.now()}`,
    title: name.trim(),
    description: type.label,
    iconName: type.iconName,
    tint: type.tint,
    typeId: type.id,
    roteiro: hasRoteiro ? roteiro : undefined,
    topicos: hasRoteiro ? roteiro.length : undefined,
    fixed: false,
  };
}
