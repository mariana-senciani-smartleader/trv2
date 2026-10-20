/**
 * Contratos do módulo Feedback (admin). Os nomes do legado (`api-smartleader`)
 * estão nos comentários · é o mapa que o port usa pra ligar no endpoint real.
 */

/** Tipo do feedback · `feedbacks_offered.type` no legado. */
export type FeedbackKind = 'favorable' | 'improvement' | 'special';

/** Colaborador · quem recebe (e assina), quem envia o feedback ou o gestor direto. */
export interface Employee {
  id: string;
  name: string;
  email: string;
  /** CPF · só sai no arquivo do relatório, que é só do Admin. */
  document: string;
  /** Matrícula na empresa. */
  registration: string;
  /** Cargo. */
  role: string;
  /** Nível de cargo. */
  jobLevel: string;
  area: string;
  unit: string;
  /** Diretoria. */
  board: string;
  /** Regional. */
  region: string;
  /** Célula. */
  cell: string;
  /** Turno. */
  shift: string;
  /** Data de admissão · `YYYY-MM-DD`. */
  admissionDate: string;
  /** Ativo no sistema · o inativo (desligado) continua no relatório, com o status "Inativo" no arquivo. */
  active: boolean;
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
  /** Data da assinatura · `feedbacks_offered.signature_id` nulo = não assinado. */
  signedAt: string | null;
}

/** Situação da assinatura pendente. */
export type SignatureStatus = 'awaiting' | 'no-signature';

/** Pessoa citada na linha só pelo nome, cargo e área (o remetente). */
export interface PersonRef {
  id: string;
  name: string;
  role: string;
  area: string;
}

/** Dados de identificação completos (quem assina e o gestor direto) · vão inteiros pro arquivo. */
export type PersonProfile = Omit<Employee, 'managerId' | 'hasSignature'>;

/** Linha do relatório "Feedbacks pendentes de assinatura" · já resolvida, pronta pra tela e pro export. */
export interface PendingSignatureRow {
  id: string;
  /** Quem precisa assinar. */
  recipient: PersonProfile;
  /** Gestor direto de quem precisa assinar · `null` no topo da hierarquia. */
  manager: PersonProfile | null;
  kind: FeedbackKind;
  /** Remetente do feedback · `null` quando a pessoa não está mais na base. */
  author: PersonRef | null;
  sentAt: string;
  daysPending: number;
  status: SignatureStatus;
}
