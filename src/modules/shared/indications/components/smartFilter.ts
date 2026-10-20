import type { IconName } from '@smartleader/ui';
import { relationOf, type Validator } from '../rules/indications';
import type { EvaluationIndications, Indication, IndicationItem, Person } from '../types';

/**
 * Contrato do Filtro Smart da Validação das Indicações · categorias, opções e
 * helpers compartilhados entre o Sheet e a tabela. Mesmo padrão do Filtro Smart
 * de Metas em massa (`shared/goals/components/smartFilter.ts`, PR #83). Fica
 * fora do `.tsx` do componente para não quebrar o Fast Refresh.
 *
 * Área, Unidade e Líder recortam pelo AVALIADO (o bloco); Relação e Rejeição
 * vista recortam pelo INDICADO (a linha).
 */

export type FilterCategoryId = 'departments' | 'units' | 'leaders' | 'relations' | 'seen';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterCategory {
  id: FilterCategoryId;
  label: string;
  icon: IconName;
  /** `single` = uma opção (rádio) · `multi` = várias (checkbox). */
  mode: 'single' | 'multi';
  options: FilterOption[];
  /** Valor inicial de categoria `single` · não conta como filtro aplicado. */
  defaultValue?: string;
  /** Parâmetro de URL · o filtro mora na query da página. */
  param: string;
}

/** Seleção por categoria · ausente ou vazio = sem filtro (ou o padrão, em `single`). */
export type IndicationFilters = Partial<Record<FilterCategoryId, string[]>>;

export const EMPTY_FILTERS: IndicationFilters = {};

const SEEN_ONLY = 'seen-only';

const byLabel = (a: FilterOption, b: FilterOption) => a.label.localeCompare(b.label, 'pt-BR');

function distinct(values: (string | null | undefined)[]): string[] {
  return [...new Set(values.filter((value): value is string => Boolean(value)))];
}

/**
 * Categorias que o validador vê, com opções tiradas das indicações que ele
 * enxerga (nada de opção que zera a lista). O líder não vê "Líder direto do
 * avaliado": todos os avaliados dele têm o mesmo líder.
 */
export function categoriesFor(
  indications: readonly Indication[],
  people: readonly Person[],
  validator: Validator,
): FilterCategory[] {
  const find = (id: string | null | undefined) => people.find((person) => person.id === id);
  const evaluated = indications.map((indication) => find(indication.evaluatedId));
  const relations = distinct(
    indications.flatMap((indication) =>
      indication.items.map((item) => relationOf(find(item.indicatedId), find(indication.evaluatedId))),
    ),
  );

  const categories: FilterCategory[] = [
    {
      id: 'departments',
      label: 'Área do avaliado',
      icon: 'dataflow-03',
      mode: 'multi',
      options: distinct(evaluated.map((person) => person?.department))
        .map((label) => ({ value: label, label }))
        .sort(byLabel),
      param: 'area',
    },
    {
      id: 'units',
      label: 'Unidade do avaliado',
      icon: 'building-07',
      mode: 'multi',
      options: distinct(evaluated.map((person) => person?.unit))
        .map((label) => ({ value: label, label }))
        .sort(byLabel),
      param: 'unit',
    },
    {
      id: 'leaders',
      label: 'Líder direto do avaliado',
      icon: 'users-01',
      mode: 'multi',
      options: distinct(evaluated.map((person) => person?.leaderId))
        .map((id) => ({ value: id, label: find(id)?.name ?? id }))
        .sort(byLabel),
      param: 'leader',
    },
    {
      id: 'relations',
      label: 'Relação do indicado',
      icon: 'users-02',
      mode: 'multi',
      options: relations.map((label) => ({ value: label, label })).sort(byLabel),
      param: 'relation',
    },
    {
      id: 'seen',
      label: 'Rejeição vista pelo avaliado',
      icon: 'eye',
      mode: 'single',
      options: [
        { value: 'any', label: 'Todas as indicações' },
        { value: SEEN_ONLY, label: 'Somente rejeições vistas pelo avaliado' },
      ],
      defaultValue: 'any',
      param: 'seen',
    },
  ];
  return validator.kind === 'leader' ? categories.filter((category) => category.id !== 'leaders') : categories;
}

/** Seleção efetiva · em `single`, cai no padrão quando nada foi escolhido. */
export function selectionOf(filters: IndicationFilters, category: FilterCategory): string[] {
  const picked = filters[category.id] ?? [];
  if (category.mode === 'single' && picked.length === 0 && category.defaultValue) return [category.defaultValue];
  return picked;
}

/** A categoria está fora do padrão? */
export function isCategoryActive(filters: IndicationFilters, category: FilterCategory): boolean {
  const picked = filters[category.id] ?? [];
  if (picked.length === 0) return false;
  return category.mode === 'multi' || picked[0] !== category.defaultValue;
}

/** Quantas categorias estão aplicadas · alimenta o contador do botão. */
export function activeFilterCount(filters: IndicationFilters, categories: readonly FilterCategory[]): number {
  return categories.filter((category) => isCategoryActive(filters, category)).length;
}

/** O avaliado passa nos filtros de Área, Unidade e Líder? */
export function matchesEvaluated(filters: IndicationFilters, evaluated: Person | undefined): boolean {
  const areas = filters.departments ?? [];
  const units = filters.units ?? [];
  const leaders = filters.leaders ?? [];
  if (areas.length > 0 && !areas.includes(evaluated?.department ?? '')) return false;
  if (units.length > 0 && !units.includes(evaluated?.unit ?? '')) return false;
  if (leaders.length > 0 && !leaders.includes(evaluated?.leaderId ?? '')) return false;
  return true;
}

/** O indicado passa nos filtros de Relação e Rejeição vista? */
export function matchesItem(
  filters: IndicationFilters,
  item: IndicationItem,
  indicated: Person | undefined,
  evaluated: Person | undefined,
): boolean {
  const relations = filters.relations ?? [];
  if (relations.length > 0 && !relations.includes(relationOf(indicated, evaluated))) return false;
  if ((filters.seen ?? [])[0] === SEEN_ONLY && !(item.status === 'rejected' && item.unallowed)) return false;
  return true;
}

/** Recorta as indicações pelo Filtro Smart · some o bloco que fica sem linhas. */
export function applySmartFilter(
  data: EvaluationIndications,
  filters: IndicationFilters,
  people: readonly Person[],
): EvaluationIndications {
  const find = (id: string) => people.find((person) => person.id === id);
  const indications = data.indications
    .filter((indication) => matchesEvaluated(filters, find(indication.evaluatedId)))
    .map((indication) => ({
      ...indication,
      items: indication.items.filter((item) =>
        matchesItem(filters, item, find(item.indicatedId), find(indication.evaluatedId)),
      ),
    }))
    .filter((indication) => indication.items.length > 0);
  return { ...data, indications };
}

/** Só o que difere do padrão vai para a URL · `?area=Comercial&seen=seen-only`. */
export function filtersFromParams(params: URLSearchParams, categories: readonly FilterCategory[]): IndicationFilters {
  const filters: IndicationFilters = {};
  categories.forEach((category) => {
    const values = params.getAll(category.param);
    if (values.length > 0) filters[category.id] = category.mode === 'single' ? values.slice(0, 1) : values;
  });
  return filters;
}

/** Escreve os filtros na URL preservando os outros parâmetros da página. */
export function writeFiltersToParams(
  current: URLSearchParams,
  filters: IndicationFilters,
  categories: readonly FilterCategory[],
): URLSearchParams {
  const params = new URLSearchParams(current);
  categories.forEach((category) => {
    params.delete(category.param);
    if (!isCategoryActive(filters, category)) return;
    (filters[category.id] ?? []).forEach((value) => params.append(category.param, value));
  });
  return params;
}
