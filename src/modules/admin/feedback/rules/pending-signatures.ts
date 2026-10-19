/**
 * Relatório "Feedbacks pendentes de assinatura" (card 86ak7u735 · cliente alife).
 *
 * A tabela e o export passam pelas MESMAS funções (`filterPendingSignatureRows`,
 * `sortPendingSignatureRows`) · o arquivo baixado é exatamente o recorte da tela,
 * todas as páginas.
 */
import type {
  Employee,
  FeedbackKind,
  FeedbackSetup,
  OfferedFeedback,
  PendingSignatureRow,
  PersonRef,
  SignatureStatus,
} from '../types';
import { daysBetween, formatIsoDate, normalizeSearchText } from './format';

export const FEEDBACK_KIND_LABELS: Record<FeedbackKind, string> = {
  favorable: 'Favorável',
  improvement: 'Melhoria',
  special: 'Especial',
};

export const SIGNATURE_STATUS_LABELS: Record<SignatureStatus, string> = {
  awaiting: 'Aguardando assinatura',
  'no-signature': 'Sem assinatura cadastrada',
};

export const SIGNATURE_STATUSES: readonly SignatureStatus[] = ['awaiting', 'no-signature'];

export function isSignatureStatus(value: string): value is SignatureStatus {
  return SIGNATURE_STATUSES.some((status) => status === value);
}

/** O relatório só existe com a assinatura de feedbacks ligada na empresa. */
export function isPendingSignatureReportAvailable(setup: FeedbackSetup): boolean {
  return setup.signatureEnabled;
}

/**
 * O feedback espera a assinatura do colaborador? Mesma regra da lista "Feedbacks
 * pendentes para assinar" do legado (`GetFeedbacksController@getListUnsignedFeedbacks`):
 * visível, sem assinatura e, quando o admin valida feedbacks, já validado (o que
 * ainda não foi validado nem chegou ao colaborador).
 */
export function isPendingSignature(feedback: OfferedFeedback, setup: FeedbackSetup): boolean {
  if (!setup.signatureEnabled) return false;
  if (!feedback.visible) return false;
  if (feedback.signedAt !== null) return false;
  if (setup.adminValidatesFeedbacks && !feedback.adminValidated) return false;
  return true;
}

/**
 * Sem assinatura cadastrada no perfil, o colaborador não consegue assinar (o
 * legado barra com "Você ainda não tem assinatura"). A cobrança é outra: primeiro
 * cadastrar, depois assinar · por isso vira um status próprio.
 */
export function signatureStatusOf(recipient: Employee): SignatureStatus {
  return recipient.hasSignature ? 'awaiting' : 'no-signature';
}

/** Remetente que saiu da base · o feedback continua valendo e esperando assinatura. */
export const REMOVED_AUTHOR_LABEL = 'Colaborador removido';

/** Gestor direto ausente (topo da hierarquia). */
export const NO_MANAGER_LABEL = 'Sem gestor direto';

function personRef(employee: Employee | undefined): PersonRef | null {
  return employee ? { id: employee.id, name: employee.name, role: employee.role, area: employee.area } : null;
}

export interface PendingSignatureInput {
  feedbacks: OfferedFeedback[];
  employees: Employee[];
  setup: FeedbackSetup;
  /** Data de referência (`YYYY-MM-DD`) · conta os dias em aberto. */
  today: string;
}

/** Monta as linhas na ordem padrão: o pendente há mais tempo primeiro (é por onde a cobrança começa). */
export function buildPendingSignatureRows(input: PendingSignatureInput): PendingSignatureRow[] {
  const byId = new Map(input.employees.map((employee) => [employee.id, employee]));
  const rows: PendingSignatureRow[] = [];
  for (const feedback of input.feedbacks) {
    if (!isPendingSignature(feedback, input.setup)) continue;
    const recipient = byId.get(feedback.recipientId);
    /* Destinatário fora da base (desligado, por exemplo) não tem a quem cobrar. */
    if (!recipient) continue;
    const manager = recipient.managerId ? byId.get(recipient.managerId) : undefined;
    rows.push({
      id: feedback.id,
      recipientId: recipient.id,
      recipientName: recipient.name,
      recipientRole: recipient.role,
      area: recipient.area,
      unit: recipient.unit,
      manager: personRef(manager),
      kind: feedback.kind,
      author: personRef(byId.get(feedback.authorId)),
      sentAt: feedback.sentAt,
      daysPending: Math.max(0, daysBetween(feedback.sentAt, input.today)),
      status: signatureStatusOf(recipient),
    });
  }
  return sortPendingSignatureRows(rows, DEFAULT_PENDING_SIGNATURE_SORT);
}

/* ─── Filtro Smart ───────────────────────────────────────────────── */

/** Dimensões do Filtro Smart · os dados do colaborador que precisa assinar. */
export type SegmentField = 'area' | 'unit' | 'role' | 'manager';

export const SEGMENT_FIELDS: readonly SegmentField[] = ['area', 'unit', 'role', 'manager'];

export const SEGMENT_FIELD_LABELS: Record<SegmentField, string> = {
  area: 'Área',
  unit: 'Unidade',
  role: 'Cargo',
  manager: 'Gestor direto',
};

/** Valores marcados por dimensão · lista vazia = dimensão sem filtro. */
export type SegmentSelection = Record<SegmentField, string[]>;

export const EMPTY_SEGMENTS: SegmentSelection = { area: [], unit: [], role: [], manager: [] };

function segmentValue(row: PendingSignatureRow, field: SegmentField): string | null {
  switch (field) {
    case 'area':
      return row.area;
    case 'unit':
      return row.unit;
    case 'role':
      return row.recipientRole;
    case 'manager':
      return row.manager?.name ?? null;
  }
}

/**
 * Dentro de uma dimensão, qualquer valor marcado serve (OU); entre dimensões, todas
 * precisam bater (E) · "Logística ou Operações, na unidade Recife".
 */
export function matchesSegments(row: PendingSignatureRow, segments: SegmentSelection): boolean {
  return SEGMENT_FIELDS.every((field) => {
    const selected = segments[field];
    if (selected.length === 0) return true;
    const value = segmentValue(row, field);
    return value !== null && selected.includes(value);
  });
}

/** Opções de cada dimensão · só valores que aparecem nas pendências (opção sem linha não entra). */
export function segmentOptions(rows: PendingSignatureRow[]): Record<SegmentField, string[]> {
  const options = (field: SegmentField) =>
    [...new Set(rows.map((row) => segmentValue(row, field)).filter((value): value is string => value !== null))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return { area: options('area'), unit: options('unit'), role: options('role'), manager: options('manager') };
}

/** Quantos valores estão marcados no total · o número do botão "Filtro Smart". */
export function countSelectedSegments(segments: SegmentSelection): number {
  return SEGMENT_FIELDS.reduce((total, field) => total + segments[field].length, 0);
}

/* ─── Filtros da tabela ──────────────────────────────────────────── */

export interface PendingSignatureFilters {
  /** Nome do colaborador. */
  query: string;
  segments: SegmentSelection;
  /** `null` = todos os status. */
  status: SignatureStatus | null;
}

export const EMPTY_PENDING_SIGNATURE_FILTERS: PendingSignatureFilters = {
  query: '',
  segments: EMPTY_SEGMENTS,
  status: null,
};

export function hasActivePendingSignatureFilters(filters: PendingSignatureFilters): boolean {
  return filters.query.trim() !== '' || countSelectedSegments(filters.segments) > 0 || filters.status !== null;
}

export function filterPendingSignatureRows(
  rows: PendingSignatureRow[],
  filters: PendingSignatureFilters,
): PendingSignatureRow[] {
  const term = normalizeSearchText(filters.query);
  return rows.filter((row) => {
    if (filters.status !== null && row.status !== filters.status) return false;
    if (!matchesSegments(row, filters.segments)) return false;
    return term === '' || normalizeSearchText(row.recipientName).includes(term);
  });
}

export type PendingSignatureSortKey = 'recipient' | 'sentAt';

export interface PendingSignatureSort {
  key: PendingSignatureSortKey;
  direction: 'asc' | 'desc';
}

export const DEFAULT_PENDING_SIGNATURE_SORT: PendingSignatureSort = { key: 'sentAt', direction: 'asc' };

export function isPendingSignatureSortKey(value: string): value is PendingSignatureSortKey {
  return value === 'recipient' || value === 'sentAt';
}

/** Desempate sempre pelo nome · a ordem não pode mudar entre a tela e o arquivo. */
export function sortPendingSignatureRows(
  rows: PendingSignatureRow[],
  sort: PendingSignatureSort,
): PendingSignatureRow[] {
  const direction = sort.direction === 'asc' ? 1 : -1;
  const byName = (a: PendingSignatureRow, b: PendingSignatureRow) =>
    a.recipientName.localeCompare(b.recipientName, 'pt-BR');
  return [...rows].sort((a, b) => {
    if (sort.key === 'sentAt') {
      const byDate = a.sentAt.localeCompare(b.sentAt) * direction;
      return byDate !== 0 ? byDate : byName(a, b);
    }
    const name = byName(a, b) * direction;
    return name !== 0 ? name : a.sentAt.localeCompare(b.sentAt);
  });
}

export interface PendingSignatureSummary {
  feedbacks: number;
  employees: number;
  withoutSignature: number;
}

/** Números do cabeçalho · colaborador conta uma vez, mesmo com vários feedbacks em aberto. */
export function summarizePendingSignatures(rows: PendingSignatureRow[]): PendingSignatureSummary {
  const employees = new Set(rows.map((row) => row.recipientId));
  const withoutSignature = new Set(
    rows.filter((row) => row.status === 'no-signature').map((row) => row.recipientId),
  );
  return { feedbacks: rows.length, employees: employees.size, withoutSignature: withoutSignature.size };
}

/* ─── Export ─────────────────────────────────────────────────────── */

export type PendingSignatureExportCell = string | number | null;

/** Colunas do arquivo · cada informação numa coluna própria, pra filtrar e agrupar no Excel.
    Mesma ordem da tabela: colaborador, feedback, remetente, gestor direto, data, status. */
export const PENDING_SIGNATURE_EXPORT_HEADER: string[] = [
  'Colaborador',
  'Cargo',
  'Área',
  'Unidade',
  'Tipo de feedback',
  'Remetente',
  'Cargo do remetente',
  'Área do remetente',
  'Gestor direto',
  'Cargo do gestor direto',
  'Área do gestor direto',
  'Data de envio',
  'Dias pendente',
  'Status da assinatura',
];

export function buildPendingSignatureExportRows(rows: PendingSignatureRow[]): PendingSignatureExportCell[][] {
  return [
    PENDING_SIGNATURE_EXPORT_HEADER,
    ...rows.map((row) => [
      row.recipientName,
      row.recipientRole,
      row.area,
      row.unit,
      FEEDBACK_KIND_LABELS[row.kind],
      row.author?.name ?? REMOVED_AUTHOR_LABEL,
      row.author?.role ?? null,
      row.author?.area ?? null,
      row.manager?.name ?? null,
      row.manager?.role ?? null,
      row.manager?.area ?? null,
      formatIsoDate(row.sentAt),
      row.daysPending,
      SIGNATURE_STATUS_LABELS[row.status],
    ]),
  ];
}

export const PENDING_SIGNATURE_EXPORT_SHEET_NAME = 'Assinaturas pendentes';

/** `feedbacks-pendentes-de-assinatura-2026-10-15.xlsx` · a data diz de quando é a foto. */
export function pendingSignatureExportFileName(today: string): string {
  return `feedbacks-pendentes-de-assinatura-${today}.xlsx`;
}
