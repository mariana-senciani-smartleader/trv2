/** `standby` é um status DERIVADO (nunca persistido): ciclo com início futuro que ainda
 *  não começou e por isso não conta como ativo. O status armazenado é só `active`/`closed`
 *  (encerramento manual); standby e o auto-encerramento por sobreposição são derivados de
 *  uma data simulada no protótipo (no backend, automáticos por data · cron/job). Ver
 *  `logic/cycles.ts` (`withEffectiveStatus`). */
export type CycleStatus = 'active' | 'closed' | 'standby';
export type KRType = 'growth' | 'reduction';
/** Nível de confiança do responsável em bater a meta do KR até o fim do ciclo.
 *  Leitura qualitativa que anda ao lado do progresso quantitativo · um KR pode
 *  estar em 80% e com confiança baixa (o resto depende de algo travado). */
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type UpdateStatus = 'updated' | 'pending' | 'late';
export type OwnerType = 'organization' | 'team';

export interface Cycle {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: CycleStatus;
  createdAt: string;
  /** Histórico de versões · cada edição empilha aqui o estado PRÉVIO do ciclo. */
  versions?: CycleVersion[];
}

/** Snapshot de uma versão anterior do ciclo. Cada edição empilha o estado PRÉVIO aqui
 *  (card · Cen. 7 / DoD "edição gera nova versão preservando histórico"). No backend é
 *  uma tabela de versões; no protótipo vive no próprio ciclo (in-memory). */
export interface CycleVersion {
  versionNumber: number;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  editedAt: string;
  editedBy: string;
}

export type CycleAuditAction = 'create' | 'edit' | 'copy' | 'delete' | 'close' | 'reopen';

/** Entrada do log de auditoria de ciclo (card · DoD "criar/editar/excluir/copiar/encerrar
 *  registrados em log para rastreabilidade"). In-memory no protótipo · no backend é uma
 *  trilha persistida e imutável. */
export interface CycleAuditEntry {
  id: string;
  /** ISO · momento do evento (usa a data simulada do protótipo). */
  at: string;
  actor: string;
  action: CycleAuditAction;
  cycleId: string;
  cycleName: string;
  detail?: string;
}

export interface OKR {
  id: string;
  cycleId: string;
  title: string;
  description?: string;
  owner: string;
  ownerType: OwnerType;
  responsible?: string;
  sector?: string;
  parentOkrId?: string;
  active: boolean;
  createdAt: string;
}

/**
 * Uma declaração de nível de confiança num KR (feature opcional · ligada/desligada
 * pelo Admin em Configurações). Cada declaração é uma ENTRADA de histórico: declarar
 * de novo empilha, não sobrescreve · a evolução da confiança ao longo do ciclo é o
 * sinal interessante (KR que cai de alta para baixa pede ação antes do número piorar).
 */
export interface KrConfidence {
  id: string;
  level: ConfidenceLevel;
  /** Justificativa livre (teto em `CONFIDENCE_JUSTIFICATION_MAX`). Obrigatória
   *  quando o Admin liga "Justificativa obrigatória" em Configurações. */
  justification?: string;
  /** ISO · usa a data simulada do protótipo. */
  declaredAt: string;
  declaredBy: string;
  /** Marca de correção desta entrada (nível ou justificativa) · editar NÃO cria
   *  entrada nova, senão corrigir um erro de digitação viraria mudança de status. */
  editedAt?: string;
}

export interface KeyResult {
  id: string;
  okrId: string;
  title: string;
  responsible: string;
  targetValue: number;
  currentValue: number;
  initialValue: number;
  type: KRType;
  unit?: string;
  sector?: string;
  parentKrId?: string;
  restricted?: boolean;
  /** "Bloquear edição" · quando ativo, só o Admin e quem MARCOU o bloqueio
   *  (`editLockedBy`) podem editar o KR. Enforcement na apresentação Nova (tree-cards). */
  editLocked?: boolean;
  /** Persona de quem MARCOU o "Bloquear edição", capturada quando o checkbox é
   *  ativado. undefined = marcado por Admin (sem persona · fica só-Admin) ou não
   *  bloqueado. Base da permissão de edição do KR travado. */
  editLockedBy?: string;
  /** "Bloquear check-in" · quando ativo, SÓ o Admin pode fazer check-in deste KR.
   *  O botão de check-in some para Colaborador e Líder/Gestor. Só o Admin marca o
   *  checkbox (controle admin-only na apresentação Nova). Enforcement em
   *  `canCheckInKr`. */
  checkInLocked?: boolean;
  /** Persona de quem CRIOU o KR, capturada na criação. Distinto de `responsible`
   *  (que pode ser reatribuído a outra pessoa). undefined = criado por Admin (sem
   *  persona) ou KR legado. */
  createdBy?: string;
  /** Excluído em soft-delete (apresentação Nova/B): sai da árvore e o resultado
   *  é DESCONSIDERADO do consolidado. Fica retido no estado · revelável por
   *  "Visibilidade › Excluídos" e restaurável. A versão A faz hard-delete.
   *  Para MANTER o resultado no consolidado, a ação é "Encerrar" (active:false),
   *  não excluir · quem não foi excluído (`!deleted`) segue contando. */
  deleted?: boolean;
  /** Histórico de níveis de confiança · MAIS RECENTE PRIMEIRO (`[0]` é o vigente,
   *  o que vira pill no card). undefined/vazio = ainda não declarado (ou feature
   *  desligada pelo Admin · nesse caso nem o botão aparece). */
  confidenceLog?: KrConfidence[];
  lastCheckinDate?: string;
  active: boolean;
  createdAt: string;
}

/** Anexo de evidência de um check-in (protótipo · `url` é object URL da sessão). */
export interface CheckInAttachment {
  id: string;
  name: string;
  size: number;
  type?: string;
  /** URL.createObjectURL do arquivo · permite abrir/baixar na sessão (sem backend). */
  url?: string;
}

/**
 * Comentário de análise que o gestor do KR (ou Admin) deixa no histórico de um
 * check-in. Thread visível ao colaborador · vira um diálogo de acompanhamento.
 * `editedAt` marca edição (não guardamos histórico completo no protótipo).
 */
export interface CheckInManagerComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  editedAt?: string;
}

export interface CheckIn {
  id: string;
  krId: string;
  value: number;
  previousValue: number;
  responsible: string;
  comment?: string;
  /** Marca de edição da observação (`comment`) · só autor/Admin editam (visibility). */
  commentEditedAt?: string;
  /** Marca de edição do valor do check-in (correção de erro de digitação) · só
   *  autor/Admin editam. Editar o valor do último check-in recalcula o valor atual
   *  do KR; nos anteriores, corrige só o registro do histórico. */
  valueEditedAt?: string;
  /** Comentários de análise do gestor/Admin no histórico deste check-in. */
  managerComments?: CheckInManagerComment[];
  /** Líder/gestor sinalizou que NÃO concorda com o resultado deste check-in.
   *  Destinado a uma coluna própria no relatório (backend/HU · fora do protótipo). */
  resultRejected?: boolean;
  /** Quem sinalizou a não-aceitação e quando (trilha para o relatório). */
  resultRejectedBy?: string;
  resultRejectedAt?: string;
  /** Evidências anexadas no check-in (opcional · V7). */
  attachments?: CheckInAttachment[];
  createdAt: string;
}
