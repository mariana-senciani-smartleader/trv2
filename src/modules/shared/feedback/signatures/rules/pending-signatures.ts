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
  OfferedFeedback,
  PendingSignatureRow,
  PersonProfile,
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

/**
 * O feedback espera a assinatura do colaborador? Visível para quem recebeu e ainda
 * sem assinatura (HU do card 86ak7u735). A validação do admin e a configuração de
 * assinatura do legado (`GetFeedbacksController@getListUnsignedFeedbacks`) ficaram
 * fora da regra por decisão do Victor em 19/10/2026.
 */
export function isPendingSignature(feedback: OfferedFeedback): boolean {
  return feedback.visible && feedback.signedAt === null;
}

/**
 * Sem assinatura cadastrada no perfil, o colaborador não consegue assinar (o
 * legado barra com "Você ainda não tem assinatura"). A cobrança é outra: primeiro
 * cadastrar, depois assinar · por isso vira um status próprio.
 */
export function signatureStatusOf(recipient: Employee): SignatureStatus {
  return recipient.hasSignature ? 'awaiting' : 'no-signature';
}

/** "Ativo" ou "Inativo" · coluna Status do colaborador, padrão dos relatórios do sistema. */
export function employeeStatusLabel(active: boolean): string {
  return active ? 'Ativo' : 'Inativo';
}

/** Remetente que saiu da base · o feedback continua valendo e esperando assinatura. */
export const REMOVED_AUTHOR_LABEL = 'Colaborador removido';

/** Gestor direto ausente (topo da hierarquia). */
export const NO_MANAGER_LABEL = 'Sem gestor direto';

function personRef(employee: Employee | undefined): PersonRef | null {
  return employee ? { id: employee.id, name: employee.name, role: employee.role, area: employee.area } : null;
}

function personProfile(employee: Employee): PersonProfile {
  return {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    document: employee.document,
    registration: employee.registration,
    role: employee.role,
    jobLevel: employee.jobLevel,
    area: employee.area,
    unit: employee.unit,
    board: employee.board,
    region: employee.region,
    cell: employee.cell,
    shift: employee.shift,
    admissionDate: employee.admissionDate,
    active: employee.active,
  };
}

export interface PendingSignatureInput {
  feedbacks: OfferedFeedback[];
  employees: Employee[];
  /** Data de referência (`YYYY-MM-DD`) · conta os dias em aberto. */
  today: string;
}

/** Monta as linhas na ordem padrão: o pendente há mais tempo primeiro (é por onde a cobrança começa). */
export function buildPendingSignatureRows(input: PendingSignatureInput): PendingSignatureRow[] {
  const byId = new Map(input.employees.map((employee) => [employee.id, employee]));
  const rows: PendingSignatureRow[] = [];
  for (const feedback of input.feedbacks) {
    if (!isPendingSignature(feedback)) continue;
    const recipient = byId.get(feedback.recipientId);
    /* Só fica de fora o destinatário sem cadastro na base · o inativo (desligado)
       continua, com o status "Inativo" no arquivo (padrão dos relatórios do sistema). */
    if (!recipient) continue;
    const manager = recipient.managerId ? byId.get(recipient.managerId) : undefined;
    rows.push({
      id: feedback.id,
      recipient: personProfile(recipient),
      manager: manager ? personProfile(manager) : null,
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
export type SegmentField =
  | 'area'
  | 'unit'
  | 'role'
  | 'jobLevel'
  | 'board'
  | 'region'
  | 'cell'
  | 'shift'
  | 'manager';

export const SEGMENT_FIELDS: readonly SegmentField[] = [
  'area',
  'unit',
  'role',
  'jobLevel',
  'board',
  'region',
  'cell',
  'shift',
  'manager',
];

export const SEGMENT_FIELD_LABELS: Record<SegmentField, string> = {
  area: 'Área',
  unit: 'Unidade',
  role: 'Cargo',
  jobLevel: 'Nível de cargo',
  board: 'Diretoria',
  region: 'Regional',
  cell: 'Célula',
  shift: 'Turno',
  manager: 'Gestor direto',
};

/** Valores marcados por dimensão · lista vazia = dimensão sem filtro. */
export type SegmentSelection = Record<SegmentField, string[]>;

export const EMPTY_SEGMENTS: SegmentSelection = {
  area: [],
  unit: [],
  role: [],
  jobLevel: [],
  board: [],
  region: [],
  cell: [],
  shift: [],
  manager: [],
};

function segmentValue(row: PendingSignatureRow, field: SegmentField): string | null {
  if (field === 'manager') return row.manager?.name ?? null;
  return row.recipient[field];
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
  return {
    area: options('area'),
    unit: options('unit'),
    role: options('role'),
    jobLevel: options('jobLevel'),
    board: options('board'),
    region: options('region'),
    cell: options('cell'),
    shift: options('shift'),
    manager: options('manager'),
  };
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
    return term === '' || normalizeSearchText(row.recipient.name).includes(term);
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
    a.recipient.name.localeCompare(b.recipient.name, 'pt-BR');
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
  const employees = new Set(rows.map((row) => row.recipient.id));
  const withoutSignature = new Set(
    rows.filter((row) => row.status === 'no-signature').map((row) => row.recipient.id),
  );
  return { feedbacks: rows.length, employees: employees.size, withoutSignature: withoutSignature.size };
}

/* ─── Export ─────────────────────────────────────────────────────── */

export type PendingSignatureExportCell = string | number | null;

/**
 * Dados de identificação que saem para quem assina e para o gestor direto, nesta
 * ordem (lista do passo 10 da HU, decidida pelo Victor em 20/10/2026).
 */
const PROFILE_EXPORT_FIELDS: { label: string; value: (person: PersonProfile) => string }[] = [
  { label: 'Nome', value: (person) => person.name },
  { label: 'E-mail', value: (person) => person.email },
  { label: 'Documento', value: (person) => person.document },
  { label: 'Matrícula', value: (person) => person.registration },
  { label: 'Unidade', value: (person) => person.unit },
  { label: 'Cargo', value: (person) => person.role },
  { label: 'Nível de cargo', value: (person) => person.jobLevel },
  { label: 'Área', value: (person) => person.area },
  { label: 'Diretoria', value: (person) => person.board },
  { label: 'Regional', value: (person) => person.region },
  { label: 'Célula', value: (person) => person.cell },
  { label: 'Turno', value: (person) => person.shift },
  { label: 'Data de admissão', value: (person) => formatIsoDate(person.admissionDate) },
];

/**
 * Colunas do arquivo · cada informação numa coluna própria, pra filtrar e agrupar no
 * Excel. Três blocos: quem assina, o gestor direto e o feedback pendente.
 */
export const PENDING_SIGNATURE_EXPORT_HEADER: string[] = [
  ...PROFILE_EXPORT_FIELDS.map((field) => `${field.label} do colaborador`),
  ...PROFILE_EXPORT_FIELDS.map((field) => `${field.label} do gestor direto`),
  'Status do colaborador',
  'Tipo de feedback',
  'Remetente',
  'Cargo do remetente',
  'Área do remetente',
  'Data de envio',
  'Dias pendente',
  'Status da assinatura',
];

function profileCells(person: PersonProfile | null): PendingSignatureExportCell[] {
  /* Sem gestor direto (topo da hierarquia), o bloco dele sai em branco. */
  return PROFILE_EXPORT_FIELDS.map((field) => (person ? field.value(person) : null));
}

export function buildPendingSignatureExportRows(rows: PendingSignatureRow[]): PendingSignatureExportCell[][] {
  return [
    PENDING_SIGNATURE_EXPORT_HEADER,
    ...rows.map((row) => [
      ...profileCells(row.recipient),
      ...profileCells(row.manager),
      employeeStatusLabel(row.recipient.active),
      FEEDBACK_KIND_LABELS[row.kind],
      row.author?.name ?? REMOVED_AUTHOR_LABEL,
      row.author?.role ?? null,
      row.author?.area ?? null,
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
