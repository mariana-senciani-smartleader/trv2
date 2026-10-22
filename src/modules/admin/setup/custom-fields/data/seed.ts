import type { CustomField, CustomFieldFlags, FieldTypeId } from '../types';

/** Ordem e rótulos do Smartleader atual (`fieldNames` do `CustomField.vue`) · tipos da apresentação Atual. */
export const FIELD_TYPES: { id: FieldTypeId; label: string }[] = [
  { id: 'input_single_line', label: 'Texto simples' },
  { id: 'only_numbers', label: 'Somente números' },
  { id: 'input_multilines', label: 'Texto multi-linha' },
  { id: 'phone_number', label: 'Telefone' },
  { id: 'cellphone_number', label: 'Celular' },
  { id: 'date', label: 'Data' },
  { id: 'time', label: 'Hora' },
];

/** Tipos da apresentação Nova · os 7 da produção mais a Lista de opções. */
export const NEW_FIELD_TYPES: { id: FieldTypeId; label: string }[] = [
  ...FIELD_TYPES,
  { id: 'options', label: 'Lista de opções' },
];

/** Atalho do editor para a pergunta mais comum de resposta fechada. */
export const YES_NO_OPTIONS = ['Sim', 'Não'];

/**
 * Como um campo nasce. `available_in_filter` tem default `false` na migration de
 * 10/03/2026; os outros quatro não estão no repo da API · assumido "sem bloqueio,
 * visível para todos", que é o que os campos recém-criados mostram em produção.
 */
export const NEW_FIELD_FLAGS: CustomFieldFlags = {
  blockedLeader: false,
  blockedCollaborator: false,
  visibleLeader: true,
  visibleCollaborator: true,
  availableInFilter: false,
};

/** Campos da produção não têm descrição, obrigatoriedade nem opções · é também como um campo nasce na Atual. */
export const NEW_FIELD_CONFIG: Pick<CustomField, 'description' | 'required' | 'options' | 'multiple'> = {
  description: '',
  required: false,
  options: [],
  multiple: false,
};

/** Os seis campos da conta de referência (print de 21/10/2026) · contagens de resposta inventadas para o protótipo. */
export const SEED_FIELDS: CustomField[] = [
  {
    id: 'cf-1',
    answeredCount: 38,
    name: 'Contato',
    type: 'cellphone_number',
    blockedLeader: false,
    blockedCollaborator: true,
    visibleLeader: true,
    visibleCollaborator: false,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
  {
    id: 'cf-2',
    answeredCount: 112,
    name: 'Fator de PLR (Salarios)',
    type: 'only_numbers',
    blockedLeader: true,
    blockedCollaborator: false,
    visibleLeader: false,
    visibleCollaborator: true,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
  {
    id: 'cf-3',
    answeredCount: 57,
    name: 'Histórico',
    type: 'input_multilines',
    blockedLeader: true,
    blockedCollaborator: false,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
  {
    id: 'cf-4',
    answeredCount: 0,
    name: 'Informações DISC',
    type: 'date',
    blockedLeader: false,
    blockedCollaborator: false,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
  {
    id: 'cf-5',
    answeredCount: 0,
    name: 'Novo campo',
    type: 'cellphone_number',
    blockedLeader: false,
    blockedCollaborator: false,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
  {
    id: 'cf-6',
    answeredCount: 24,
    name: 'Prontuário do colaborador',
    type: 'input_single_line',
    blockedLeader: true,
    blockedCollaborator: true,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
    ...NEW_FIELD_CONFIG,
  },
];

/** Seed da apresentação Nova · os seis da produção mais dois exemplos de Lista de opções. */
export const NEW_SEED_FIELDS: CustomField[] = [
  ...SEED_FIELDS,
  {
    id: 'cf-7',
    answeredCount: 41,
    name: 'Disponibilidade para viagem',
    type: 'options',
    description: 'Indique se você está disponível para viagens a trabalho.',
    required: true,
    options: YES_NO_OPTIONS,
    multiple: false,
    blockedLeader: true,
    blockedCollaborator: false,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
  },
  {
    id: 'cf-8',
    answeredCount: 26,
    name: 'Idiomas',
    type: 'options',
    description: 'Marque os idiomas em que você se comunica com fluência.',
    required: false,
    options: ['Inglês', 'Espanhol', 'Francês', 'Alemão'],
    multiple: true,
    blockedLeader: false,
    blockedCollaborator: false,
    visibleLeader: true,
    visibleCollaborator: true,
    availableInFilter: true,
  },
];
