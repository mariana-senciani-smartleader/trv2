import type { AccessLevel, AccessRole } from '../data/flags';
import { FIELD_TYPES } from '../data/seed';
import type { CustomField, CustomFieldFlag, FieldTypeId, SortDirection } from '../types';

/** Fixo, como o `per-page` do vuetable na produção. */
export const PAGE_SIZE = 10;

export function isFieldTypeId(value: string): value is FieldTypeId {
  return FIELD_TYPES.some((type) => type.id === value);
}

export function fieldTypeLabel(type: FieldTypeId): string {
  return FIELD_TYPES.find((item) => item.id === type)?.label ?? type;
}

/** O backend compara com `LOWER(description)` · "contato" e "Contato" são o mesmo campo. */
function isDuplicateName(fields: CustomField[], name: string, exceptId?: string): boolean {
  const key = name.trim().toLowerCase();
  return fields.some((field) => field.id !== exceptId && field.name.trim().toLowerCase() === key);
}

/** Mesma busca do backend · `description LIKE %termo%`, sem diferenciar maiúsculas. */
export function filterFields(fields: CustomField[], query: string): CustomField[] {
  const key = query.trim().toLowerCase();
  if (key === '') return fields;
  return fields.filter((field) => field.name.toLowerCase().includes(key));
}

/** Sem ordenação escolhida o backend ordena por nome, A a Z. */
export function sortFields(fields: CustomField[], direction: SortDirection): CustomField[] {
  const sorted = [...fields].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
  return direction === 'asc' ? sorted : sorted.reverse();
}

export function setFlag(fields: CustomField[], id: string, flag: CustomFieldFlag, value: boolean): CustomField[] {
  return fields.map((field) => (field.id === id ? { ...field, [flag]: value } : field));
}

export function rangeLabel(first: number, last: number, total: number): string {
  return `Exibindo ${first} a ${last} de ${total} ${total === 1 ? 'registro' : 'registros'}`;
}

/**
 * Trocar o tipo de um campo que já tem respostas apaga as respostas: número,
 * data, telefone ou lista não se convertem entre si com segurança. Só texto
 * simples e multi-linha guardam o mesmo valor.
 */
const TEXT_TYPES: FieldTypeId[] = ['input_single_line', 'input_multilines'];

export function typeChangeLosesAnswers(field: CustomField, nextType: FieldTypeId): boolean {
  if (nextType === field.type || field.answeredCount === 0) return false;
  return !(TEXT_TYPES.includes(field.type) && TEXT_TYPES.includes(nextType));
}

export function optionsSummary(field: CustomField): string {
  const count = `${field.options.length} ${field.options.length === 1 ? 'opção' : 'opções'}`;
  return field.multiple ? `${count} · várias respostas` : `${count} · uma resposta`;
}

/** Rascunho do editor · o que o admin configura num campo. */
export interface FieldDraft {
  name: string;
  type: FieldTypeId | null;
  description: string;
  required: boolean;
  options: string[];
  multiple: boolean;
  flags: Record<CustomFieldFlag, boolean>;
}

export interface DraftErrors {
  name?: string;
  type?: string;
  options?: string;
}

export function validateDraft(fields: CustomField[], draft: FieldDraft, editingId?: string): DraftErrors {
  const errors: DraftErrors = {};
  if (draft.name.trim() === '') errors.name = 'Informe o nome do campo.';
  else if (isDuplicateName(fields, draft.name, editingId)) errors.name = 'Já existe um campo com este nome.';
  if (draft.type === null) errors.type = 'Selecione o tipo de campo.';
  if (draft.type === 'options') {
    const filled = draft.options.map((option) => option.trim());
    if (filled.length < 2) errors.options = 'A lista precisa de pelo menos duas opções.';
    else if (filled.some((option) => option === '')) errors.options = 'Preencha todas as opções ou remova as vazias.';
    else if (new Set(filled.map((option) => option.toLowerCase())).size !== filled.length) {
      errors.options = 'Há opções repetidas na lista.';
    }
  }
  return errors;
}

export function hasDraftErrors(errors: DraftErrors): boolean {
  return Object.keys(errors).length > 0;
}

/* --- Acesso por perfil ---------------------------------------------------- */

const ROLE_FLAGS: Record<AccessRole, { visible: CustomFieldFlag; blocked: CustomFieldFlag }> = {
  leader: { visible: 'visibleLeader', blocked: 'blockedLeader' },
  collaborator: { visible: 'visibleCollaborator', blocked: 'blockedCollaborator' },
};

export function isAccessLevel(value: string): value is AccessLevel {
  return value === 'none' || value === 'view' || value === 'edit';
}

/** Nível de acesso lido das chaves · sem visibilidade, o bloqueio não importa. */
export function accessLevel(flags: Record<CustomFieldFlag, boolean>, role: AccessRole): AccessLevel {
  const { visible, blocked } = ROLE_FLAGS[role];
  if (!flags[visible]) return 'none';
  return flags[blocked] ? 'view' : 'edit';
}

/** Chaves que o nível escolhido grava · Nenhum zera também o bloqueio. */
export function accessFlags(role: AccessRole, level: AccessLevel): Partial<Record<CustomFieldFlag, boolean>> {
  const { visible, blocked } = ROLE_FLAGS[role];
  return { [visible]: level !== 'none', [blocked]: level === 'view' };
}
