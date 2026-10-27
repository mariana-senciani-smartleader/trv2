import type { IconName } from '@smartleader/ui';
import { PEOPLE, personById, type Person } from '../data/people';

/**
 * Filtro Smart das exceções · mesmas categorias do Smart Filter da produção
 * (Hierarquia, Colaboradores, Líderes, Cargos, Níveis de cargo, Áreas, Unidades,
 * Regionais, Diretorias), com os valores do mock. Fica fora do
 * `.tsx` para não quebrar o Fast Refresh.
 *
 * Dentro de uma categoria vale qualquer valor marcado (OU); entre categorias,
 * todas precisam casar (E). O resultado são avaliados, que o "Salvar" adiciona
 * às exceções.
 */

export type FilterCategoryId =
  'hierarchy' | 'people' | 'leaders' | 'jobTitles' | 'jobLevels' | 'departments' | 'units' | 'regions' | 'directorates';

export interface FilterOption {
  value: string;
  label: string;
  /** Opção que é uma pessoa · o painel desenha avatar, nome, cargo e área. */
  personId?: string;
}

export interface FilterCategory {
  id: FilterCategoryId;
  label: string;
  /** Ícone antes do título no menu de categorias, como nos outros Smart Filters. */
  icon: IconName;
  options: FilterOption[];
}

/** Seleção por categoria · ausente ou vazio = categoria fora do filtro. */
export type ExceptionsFilter = Partial<Record<FilterCategoryId, string[]>>;

export const EMPTY_FILTERS: ExceptionsFilter = {};

/** Valor das opções "Sem …" (campo vazio no cadastro). */
const NONE = '__none__';

const HIERARCHY_LEADER = 'leader';
const HIERARCHY_MEMBER = 'member';

const byLabel = (a: FilterOption, b: FilterOption) => a.label.localeCompare(b.label, 'pt-BR');

/** Quem tem pelo menos um liderado direto. */
const LEADER_IDS = new Set(PEOPLE.flatMap((person) => (person.leaderId ? [person.leaderId] : [])));

function valuesOf(read: (person: Person) => string | undefined, noneLabel?: string): FilterOption[] {
  const values = [...new Set(PEOPLE.flatMap((person) => read(person) ?? []))];
  const options = values.map((value) => ({ value, label: value })).sort(byLabel);
  const hasNone = noneLabel !== undefined && PEOPLE.some((person) => !read(person));
  /* "Sem …" vem primeiro, como na produção. */
  return hasNone ? [{ value: NONE, label: noneLabel }, ...options] : options;
}

export const EXCEPTION_FILTER_CATEGORIES: FilterCategory[] = [
  {
    id: 'hierarchy',
    label: 'Hierarquia',
    icon: 'layers-three-01',
    options: [
      { value: HIERARCHY_MEMBER, label: 'Colaborador' },
      { value: HIERARCHY_LEADER, label: 'Líder' },
    ],
  },
  {
    id: 'people',
    label: 'Colaboradores',
    icon: 'user-01',
    options: PEOPLE.map((person) => ({ value: person.id, label: person.name, personId: person.id })).sort(byLabel),
  },
  {
    id: 'leaders',
    label: 'Líderes',
    icon: 'users-01',
    options: [...LEADER_IDS]
      .map((id) => ({ value: id, label: personById(id)?.name ?? id, personId: id }))
      .sort(byLabel),
  },
  { id: 'jobTitles', label: 'Cargos', icon: 'briefcase-01', options: valuesOf((person) => person.jobTitle) },
  {
    id: 'jobLevels',
    label: 'Níveis de cargo',
    icon: 'bar-chart-01',
    options: valuesOf((person) => person.jobLevel, 'Sem nível de cargo'),
  },
  { id: 'departments', label: 'Áreas', icon: 'dataflow-03', options: valuesOf((person) => person.department) },
  { id: 'units', label: 'Unidades', icon: 'building-07', options: valuesOf((person) => person.unit, 'Sem unidade') },
  { id: 'regions', label: 'Regionais', icon: 'globe-01', options: valuesOf((person) => person.region, 'Sem regional') },
  {
    id: 'directorates',
    label: 'Diretorias',
    icon: 'building-05',
    options: valuesOf((person) => person.directorate, 'Sem diretoria'),
  },
];

export function selectionOf(filters: ExceptionsFilter, category: FilterCategory): string[] {
  return filters[category.id] ?? [];
}

/** Quantas categorias têm algo marcado. */
export function activeFilterCount(filters: ExceptionsFilter): number {
  return Object.values(filters).filter((values) => values && values.length > 0).length;
}

/** O valor da pessoa em cada categoria · `undefined` casa com "Sem …". */
function fieldOf(person: Person, id: Exclude<FilterCategoryId, 'hierarchy' | 'people' | 'leaders'>) {
  switch (id) {
    case 'jobTitles':
      return person.jobTitle;
    case 'jobLevels':
      return person.jobLevel;
    case 'departments':
      return person.department;
    case 'units':
      return person.unit;
    case 'regions':
      return person.region;
    case 'directorates':
      return person.directorate;
  }
}

function matchesCategory(person: Person, id: FilterCategoryId, picked: string[]): boolean {
  switch (id) {
    case 'hierarchy':
      return picked.includes(LEADER_IDS.has(person.id) ? HIERARCHY_LEADER : HIERARCHY_MEMBER);
    case 'people':
      return picked.includes(person.id);
    case 'leaders':
      return person.leaderId !== undefined && picked.includes(person.leaderId);
    default:
      return picked.includes(fieldOf(person, id) ?? NONE);
  }
}

/** Avaliados que casam com todas as categorias marcadas · sem filtro, ninguém. */
export function matchFilter(filters: ExceptionsFilter, people: readonly Person[] = PEOPLE): Person[] {
  const active = (Object.entries(filters) as [FilterCategoryId, string[] | undefined][]).filter(
    (entry): entry is [FilterCategoryId, string[]] => entry[1] !== undefined && entry[1].length > 0,
  );
  if (active.length === 0) return [];
  return people.filter((person) => active.every(([id, picked]) => matchesCategory(person, id, picked)));
}
