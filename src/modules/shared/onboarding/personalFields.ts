import type { PersonalFieldId } from './types';

/* ──────────────────────────────────────────────────────────────────────────
 * Campos pessoais · fonte única do domínio (labels, ordem, tipo de input).
 *
 * Consumida pelo editor admin (PersonalFieldsConfigEditor, via re-export em
 * admin/smartboarding/data.ts) E pelo renderer do player (personal-fields).
 * Mora em shared/ porque é dado do domínio onboarding · não pode depender da
 * camada admin (layering · admin → shared, nunca o contrário).
 * ────────────────────────────────────────────────────────────────────────── */

/* Labels canônicas dos 11 campos pessoais. Ordem do objeto = ordem default
   de exibição no player. */
export const PERSONAL_FIELD_LABELS: Record<PersonalFieldId, string> = {
  'estado-civil': 'Estado civil',
  escolaridade: 'Escolaridade',
  'data-nascimento': 'Data de nascimento',
  'sobre-mim': 'Sobre mim',
  formacao: 'Formação',
  experiencias: 'Experiências',
  idiomas: 'Idiomas',
  certificacoes: 'Certificações',
  projetos: 'Projetos',
  voluntariado: 'Trabalhos voluntários',
  artigos: 'Artigos publicados',
};

export const PERSONAL_FIELD_IDS = Object.keys(
  PERSONAL_FIELD_LABELS,
) as PersonalFieldId[];

/* Tipo de input que o renderer usa por campo. `list` = textarea livre, um
   item por linha (formação, experiências, etc · listas que o colaborador
   descreve em texto até existir editor estruturado). */
export type PersonalFieldInput = 'text' | 'textarea' | 'date' | 'select' | 'list';

export const PERSONAL_FIELD_INPUT: Record<PersonalFieldId, PersonalFieldInput> = {
  'estado-civil': 'select',
  escolaridade: 'select',
  'data-nascimento': 'date',
  'sobre-mim': 'textarea',
  formacao: 'list',
  experiencias: 'list',
  idiomas: 'list',
  certificacoes: 'list',
  projetos: 'list',
  voluntariado: 'list',
  artigos: 'list',
};

/* Placeholder/hint por campo · ajuda o colaborador a entender o formato
   esperado (sobretudo nas listas). */
export const PERSONAL_FIELD_PLACEHOLDER: Partial<Record<PersonalFieldId, string>> = {
  'sobre-mim': 'Um parágrafo curto sobre quem você é, o que te move.',
  formacao: 'Uma por linha · ex: Bacharelado em ADM · USP · 2020',
  experiencias: 'Uma por linha · ex: Analista comercial · Acme · 2021-2023',
  idiomas: 'Um por linha · ex: Inglês · avançado',
  certificacoes: 'Uma por linha · ex: PMP · 2022',
  projetos: 'Um por linha · projeto e seu papel nele',
  voluntariado: 'Um por linha · causa e o que você fez',
  artigos: 'Um por linha · título e onde foi publicado',
};

/* Opções dos campos select. */
export const ESTADO_CIVIL_OPTIONS: ReadonlyArray<string> = [
  'Solteiro(a)',
  'Casado(a)',
  'União estável',
  'Divorciado(a)',
  'Viúvo(a)',
  'Separado(a)',
];

export const ESCOLARIDADE_OPTIONS: ReadonlyArray<string> = [
  'Ensino fundamental',
  'Ensino médio',
  'Ensino técnico',
  'Superior incompleto',
  'Superior completo',
  'Pós-graduação',
  'Mestrado',
  'Doutorado',
];

export function selectOptionsFor(id: PersonalFieldId): ReadonlyArray<string> | null {
  if (id === 'estado-civil') return ESTADO_CIVIL_OPTIONS;
  if (id === 'escolaridade') return ESCOLARIDADE_OPTIONS;
  return null;
}
