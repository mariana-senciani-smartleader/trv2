/**
 * Contratos do módulo Feedback (admin). Os nomes do legado (`api-smartleader`)
 * estão nos comentários · é o mapa que o port usa pra ligar no endpoint real.
 */

/** Tipo do feedback · `feedbacks_offered.type` no legado. */
export type FeedbackKind = 'favorable' | 'improvement' | 'special';

/** Colaborador · quem recebe (e assina) ou quem envia o feedback. */
export interface Employee {
  id: string;
  name: string;
  role: string;
  area: string;
  unit: string;
  /** Gestor direto · `null` no topo da hierarquia. */
  managerId: string | null;
  /** Assinatura cadastrada no perfil · sem ela o colaborador não consegue assinar nada. */
  hasSignature: boolean;
}

/**
 * Um feedback entregue a UM colaborador · linha de `feedbacks_offered` (o mesmo
 * feedback enviado pra várias pessoas vira uma linha por destinatário, e cada uma
 * tem a própria assinatura).
 */
export interface OfferedFeedback {
  /** `feedbacks_offered.id` */
  id: string;
  /** `feedbacks.created_by` */
  authorId: string;
  /** `feedbacks_offered.user_id` · quem precisa assinar. */
  recipientId: string;
  kind: FeedbackKind;
  /** `feedbacks.created_at` · data civil `YYYY-MM-DD`. */
  sentAt: string;
  /** `feedbacks.visible` · rascunho ou oculto não chega ao colaborador. */
  visible: boolean;
  /** `feedbacks.admin_was_validated` · só pesa quando o admin valida feedbacks. */
  adminValidated: boolean;
  /** Data da assinatura · `feedbacks_offered.signature_id` nulo = não assinado. */
  signedAt: string | null;
}

/** Configurações da empresa que decidem se um feedback espera assinatura. */
export interface FeedbackSetup {
  /** "Permitir assinatura nos Feedbacks" (Configurações · Permissões). */
  signatureEnabled: boolean;
  /** `setup.flag_admin_can_validate_feedbacks` · feedback só vale depois de validado. */
  adminValidatesFeedbacks: boolean;
}

/** Situação da assinatura pendente. */
export type SignatureStatus = 'awaiting' | 'no-signature';

/** Pessoa citada na linha (remetente, gestor direto) · nome, cargo e área. */
export interface PersonRef {
  id: string;
  name: string;
  role: string;
  area: string;
}

/** Linha do relatório "Feedbacks pendentes de assinatura" · já resolvida, pronta pra tela e pro export. */
export interface PendingSignatureRow {
  id: string;
  recipientId: string;
  recipientName: string;
  recipientRole: string;
  area: string;
  unit: string;
  /** Gestor direto de quem precisa assinar · `null` no topo da hierarquia. */
  manager: PersonRef | null;
  kind: FeedbackKind;
  /** Remetente do feedback · `null` quando a pessoa não está mais na base. */
  author: PersonRef | null;
  sentAt: string;
  daysPending: number;
  status: SignatureStatus;
}
