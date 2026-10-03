import { createContext } from 'react';
import type {
  CheckIn,
  CheckInAttachment,
  ConfidenceLevel,
  Cycle,
  CycleAuditEntry,
  KeyResult,
  OKR,
} from '../modules/shared/metas/types';
import type { NotificationSettings } from '../modules/shared/metas/logic/settings';
import type { ConfidenceSettings } from '../modules/shared/metas/logic/confidence';
import type { KrEditRole } from '../modules/shared/metas/logic/visibility';
import type { WeekConfig } from '../modules/shared/metas/logic/overview';

export interface MetasContextValue {
  cycles: Cycle[];
  okrs: OKR[];
  krs: KeyResult[];
  checkIns: CheckIn[];
  activeCycle: Cycle | null;
  setActiveCycleId: (id: string) => void;
  addCycle: (cycle: Omit<Cycle, 'id' | 'createdAt'>) => string;
  /** Cria um novo ciclo clonando OKRs/KRs/responsáveis do ciclo de origem com o
   *  atingimento zerado (currentValue → initialValue, sem check-ins). */
  copyCycle: (sourceCycleId: string, cycle: Omit<Cycle, 'id' | 'createdAt'>) => string;
  /** Atualiza o ciclo no lugar (nome/período/descrição). O versionamento e o
   *  histórico no banco são regra de negócio do backend (card de HU), não modelados
   *  neste protótipo in-memory. */
  updateCycle: (id: string, data: Partial<Omit<Cycle, 'id' | 'createdAt'>>) => void;
  closeCycle: (id: string) => void;
  reopenCycle: (id: string) => void;
  /** Soft-delete · o ciclo some do dropdown e não conta para cálculos, mas permanece
   *  no estado (espelha o "fica no banco pro histórico"). Não exclui ciclo ativo. */
  deleteCycle: (id: string) => void;
  /** Ids de ciclos excluídos (soft-delete) · escondidos de dropdown e cálculos. */
  deletedCycleIds: Set<string>;
  /** Ids de ciclos escondidos só do dropdown de seleção (não afeta dados/relatório). */
  hiddenDropdownCycleIds: Set<string>;
  /** Esconde um ciclo do dropdown · não exclui o ciclo. */
  hideCycleFromDropdown: (id: string) => void;
  /** Reabilita no dropdown um ciclo que havia sido escondido (reverte o X). */
  restoreCycleToDropdown: (id: string) => void;
  /** Data simulada do protótipo (ISO). Controla a ativação por data (standby → ativo) e
   *  o auto-encerramento de sobreposição. No backend isso é automático pela data real
   *  (cron/job); aqui um controle em Configurações > Ciclo permite avançar a data pra
   *  demonstrar as transições. */
  simulatedToday: string;
  setSimulatedToday: (iso: string) => void;
  /** Avança (ou recua, com valor negativo) a data simulada em N dias. */
  advanceSimulatedDays: (days: number) => void;
  /** Volta a data simulada para hoje (estado padrão). */
  resetSimulatedToday: () => void;
  /** Log de auditoria das ações de ciclo (criar/editar/excluir/copiar/encerrar/reabrir),
   *  mais recente primeiro. In-memory no protótipo · no backend é trilha persistida. */
  cycleAuditLog: CycleAuditEntry[];
  addOKR: (okr: Omit<OKR, 'id' | 'createdAt' | 'active'>) => string;
  updateOKR: (id: string, data: Partial<Omit<OKR, 'id' | 'createdAt'>>) => void;
  /** Soft-delete em cascata · exclui o OKR e seus OKRs de Time descendentes. Some de
   *  toda a interface (consumidores filtram `deletedOkrIds`) mas permanece no estado
   *  · recuperável no backend (versionamento real é HU). */
  deleteOKR: (id: string) => void;
  /** Restaura um OKR soft-deletado (e a cascata que saiu junto) · remove do
   *  `deletedOkrIds`. Simétrico ao deleteOKR (ação "Restaurar" na Nova/B). */
  restoreOKR: (id: string) => void;
  /** Encerra um OKR · `active: false`. Sai da lista de ativos do ciclo. */
  deactivateOKR: (id: string) => void;
  /** Reabre um OKR encerrado · `active: true`. */
  reopenOKR: (id: string) => void;
  /** Ids de OKRs excluídos (soft-delete) · escondidos de toda a interface e cálculos. */
  deletedOkrIds: Set<string>;
  addKR: (kr: Omit<KeyResult, 'id' | 'createdAt' | 'active' | 'currentValue'>) => string;
  updateKR: (id: string, data: Partial<Omit<KeyResult, 'id' | 'createdAt'>>) => void;
  deleteKR: (id: string) => void;
  /** Reabre um KR encerrado · `active:true`, em cascata pros KRs filho. */
  reopenKR: (id: string) => void;
  /** Encerra um KR · `active:false`, em cascata pros KRs filho (simétrico ao reopen). */
  closeKR: (id: string) => void;
  /** Configurações de notificação de check-in (Admin · Configurações). Compartilhado
   *  entre a tela de settings e o tooltip de notificações no detalhe do KR. */
  notificationSettings: NotificationSettings;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  /** Config global (Admin · Configurações) · papéis que PODEM editar KRs/sub-KRs.
   *  Quem não está na lista perde o item "Editar" no menu do KR e o checkbox
   *  "Bloquear edição" nos modais (passa a só visualizar). Default: os três papéis. */
  krEditRoles: KrEditRole[];
  setKrEditRoles: (roles: KrEditRole[]) => void;
  /** Config global (Admin · Configurações) · liga/desliga o "Nível de confiança" e
   *  define se a justificativa é obrigatória. Desligada, o botão some do detalhe do
   *  KR e as pills somem dos cards (os níveis já registrados ficam guardados). */
  confidenceSettings: ConfidenceSettings;
  updateConfidenceSettings: (patch: Partial<ConfidenceSettings>) => void;
  /** Config global (Admin · Configurações) · o card "Status de KRs Organizacionais
   *  atualizados" da Overview é resultado de ação de C-level/diretoria, então a
   *  empresa escolhe se ele é transparente para o Colaborador. Admin e Líder veem
   *  sempre. Desligado, a Overview do Colaborador esconde o card · o de times ganha
   *  mais um item por página e a Saúde do Ciclo se ajusta à altura que sobra. */
  orgStatusVisibleToCollaborator: boolean;
  setOrgStatusVisibleToCollaborator: (visible: boolean) => void;
  /** Config global (Admin · Configurações) · de quando a quando vai uma semana no
   *  burn-up da Overview. `startsOn` é o dia que ABRE (0 = domingo) e os dois
   *  booleanos dizem se sábado e domingo entram na contagem. Governa o eixo do gráfico
   *  do ciclo, os dias do zoom semanal e o denominador da linha Referência ao mesmo
   *  tempo · são a mesma reta vista em duas escalas. */
  weekConfig: WeekConfig;
  setWeekConfig: (config: WeekConfig) => void;
  /** Unidade de quem está olhando · `null` para o Admin da conta, que lê o padrão.
   *  A aba de Configurações usa pra dizer em qual nível está gravando. */
  viewerUnit: string | null;
  /** O Administrador comum pode editar Configurações? Chave do Administrador da CONTA.
   *  Desligada, a aba Configurações nem aparece para ele · não adianta mostrar uma tela
   *  inteira em leitura. Nunca é overridável por unidade, senão ele se religaria. */
  unitAdminCanConfigure: boolean;
  setUnitAdminCanConfigure: (can: boolean) => void;
  /** Empilha uma NOVA declaração de confiança no KR (topo do log) · carimba autor e
   *  a data simulada. É o que o botão "Nível de confiança" do detalhe faz · cada
   *  clique registra uma mudança de status, preservando as anteriores. */
  addKrConfidence: (
    krId: string,
    input: { level: ConfidenceLevel; justification?: string; by: string },
  ) => void;
  /** Corrige uma entrada JÁ registrada (nível e/ou justificativa) e marca `editedAt`
   *  · não cria entrada nova. É o que a pill do histórico abre. */
  updateKrConfidence: (
    krId: string,
    entryId: string,
    patch: { level?: ConfidenceLevel; justification?: string },
  ) => void;
  /** Remove uma entrada do histórico de confiança do KR. */
  deleteKrConfidence: (krId: string, entryId: string) => void;
  addCheckIn: (checkIn: Omit<CheckIn, 'id' | 'createdAt'>) => string;
  /** Edita a observação (`comment`) de um check-in já registrado e marca `commentEditedAt`.
   *  Permissão (autor/Admin) é aplicada na UI (`canEditCheckInComment`). */
  updateCheckInComment: (id: string, comment: string) => void;
  /** Edita o valor de um check-in já registrado (correção de erro) e marca `valueEditedAt`.
   *  Quando `isLatest`, recalcula o valor atual do KR (`krId`) · senão corrige só o
   *  registro do histórico. Permissão (autor/Admin) aplicada na UI. */
  updateCheckInValue: (checkInId: string, krId: string, value: number, isLatest: boolean) => void;
  /** Acrescenta um comentário de análise (gestor/Admin) ao histórico de um check-in. */
  addCheckInManagerComment: (
    checkInId: string,
    comment: { author: string; text: string },
  ) => void;
  /** Edita o texto de um comentário de análise · marca `editedAt`. */
  updateCheckInManagerComment: (checkInId: string, commentId: string, text: string) => void;
  /** Remove um comentário de análise do check-in. */
  deleteCheckInManagerComment: (checkInId: string, commentId: string) => void;
  /** Sinaliza (ou reverte) que o resultado de um check-in não foi aceito pelo líder/gestor.
   *  `by` carimba o autor da sinalização. Permissão aplicada na UI (`canReviewCheckIn`). */
  setCheckInResultRejected: (checkInId: string, rejected: boolean, by: string) => void;
  /** Acrescenta evidências (anexos) a um check-in. Permissão na UI (autor/Admin · `canEditCheckInComment`). */
  addCheckInAttachment: (checkInId: string, attachments: CheckInAttachment[]) => void;
  /** Remove uma evidência (anexo) de um check-in. Permissão na UI (autor/Admin · `canEditCheckInComment`). */
  deleteCheckInAttachment: (checkInId: string, attachmentId: string) => void;
  /** Comentário de análise já lido pela `persona` (leitura é por pessoa). */
  isCommentRead: (persona: string, commentId: string) => boolean;
  /** Marca comentários de análise como lidos pela `persona` (ao expandir o check-in). */
  markCheckInCommentsRead: (persona: string, commentIds: string[]) => void;
  /** Check-in já aberto (expandido) pela `persona`. Usado pra sinalizar ao gestor/Admin,
   *  no histórico consolidado, quais check-ins de filhos ele ainda não revisou. */
  isCheckinSeen: (persona: string, checkInId: string) => boolean;
  /** Marca um check-in como aberto pela `persona` (ao expandir). */
  markCheckinSeen: (persona: string, checkInId: string) => void;
}

export const MetasContext = createContext<MetasContextValue | null>(null);
