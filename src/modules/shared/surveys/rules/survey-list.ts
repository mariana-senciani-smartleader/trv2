/**
 * Lista de pesquisas · rótulos, filtros e ordenação.
 *
 * A tela e o store mock passam por aqui, então o que "bate com o filtro" e a
 * ordem das linhas são a mesma resposta nos dois lados · no produto, o backend
 * reimplementa `filterSurveyList`/`sortSurveyList` na consulta paginada.
 */
import type { SurveyCadence, SurveyListItem, SurveyPeriod, SurveyStatus, SurveyType } from '../types';
import { formatIsoDate, normalizeSearchText } from './format';

export const SURVEY_STATUS_LABELS: Record<SurveyStatus, string> = {
  draft: 'Em construção',
  active: 'Ativa',
  paused: 'Pausada',
  finished: 'Finalizada',
};

export const SURVEY_CADENCE_LABELS: Record<SurveyCadence, string> = {
  once: 'Única',
  weekly: 'Semanal',
  monthly: 'Mensal',
  quarterly: 'Trimestral',
};

/** "Tipo: …" na linha da lista, como no Smartleader atual. */
export const SURVEY_TYPE_LABELS: Record<SurveyType, string> = {
  pulse: 'Sentimentos',
  enps: 'e-NPS',
  climate: 'Clima',
  preference: 'Preferência',
  engagement: 'Engajamento',
  satisfaction: 'Satisfação',
  psychosocial: 'Psicossocial',
};

/** Selo ao lado do título, no cabeçalho da pesquisa. */
export const SURVEY_TYPE_BADGE_LABELS: Record<SurveyType, string> = {
  pulse: 'Pulse/Sentimentos',
  enps: 'e-NPS/NPS',
  climate: 'Clima',
  preference: 'Preferência',
  engagement: 'Engajamento',
  satisfaction: 'Satisfação',
  psychosocial: 'Psicossocial (NR-1)',
};

/** Ordem do filtro "Tipo de pesquisa" · a mesma da lista canônica. */
export const SURVEY_TYPES: readonly SurveyType[] = [
  'pulse',
  'enps',
  'climate',
  'preference',
  'engagement',
  'satisfaction',
  'psychosocial',
];

export const SURVEY_STATUSES: readonly SurveyStatus[] = ['draft', 'active', 'paused', 'finished'];

/** Coluna "Período" · sem fim = "A partir de". */
export function formatSurveyPeriod(period: SurveyPeriod): string {
  const start = formatIsoDate(period.startsAt);
  return period.endsAt ? `${start} a ${formatIsoDate(period.endsAt)}` : `A partir de ${start}`;
}

/** Coluna "Ordenação" · sem ordem definida mostra o traço do Smartleader atual. */
export function formatSurveyOrder(order: number | null): string {
  return order === null ? '- -' : String(order);
}

export interface SurveyListFilters {
  query: string;
  type: SurveyType | null;
  status: SurveyStatus | null;
  /** ISO `YYYY-MM-DD` · início do intervalo do filtro "Período" (inclusivo). */
  periodFrom: string | null;
  /** ISO `YYYY-MM-DD` · fim do intervalo do filtro "Período" (inclusivo). */
  periodTo: string | null;
}

export const EMPTY_SURVEY_LIST_FILTERS: SurveyListFilters = {
  query: '',
  type: null,
  status: null,
  periodFrom: null,
  periodTo: null,
};

export function hasSurveyListFilters(filters: SurveyListFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.type !== null ||
    filters.status !== null ||
    filters.periodFrom !== null ||
    filters.periodTo !== null
  );
}

/**
 * A pesquisa entra no filtro de período quando o período dela cruza o intervalo
 * escolhido. Pesquisa sem data de fim vale até sempre. ISO compara por texto.
 */
function periodOverlaps(period: SurveyPeriod, from: string | null, to: string | null): boolean {
  if (to !== null && period.startsAt > to) return false;
  if (from !== null && period.endsAt !== null && period.endsAt < from) return false;
  return true;
}

export function filterSurveyList(items: readonly SurveyListItem[], filters: SurveyListFilters): SurveyListItem[] {
  const query = normalizeSearchText(filters.query);
  return items.filter(
    (item) =>
      (query === '' || normalizeSearchText(item.name).includes(query)) &&
      (filters.type === null || item.type === filters.type) &&
      (filters.status === null || item.status === filters.status) &&
      periodOverlaps(item.period, filters.periodFrom, filters.periodTo),
  );
}

export type SurveyListSortKey = 'name' | 'createdAt' | 'period' | 'order' | 'status';
export type SurveyListSortDirection = 'asc' | 'desc';

export interface SurveyListSort {
  key: SurveyListSortKey;
  direction: SurveyListSortDirection;
}

/** Sem ordenação escolhida, a lista vem da mais recente pra mais antiga. */
export const DEFAULT_SURVEY_LIST_SORT: SurveyListSort = { key: 'createdAt', direction: 'desc' };

function compareSurveys(a: SurveyListItem, b: SurveyListItem, key: SurveyListSortKey): number {
  switch (key) {
    case 'name':
      return a.name.localeCompare(b.name, 'pt-BR');
    case 'createdAt':
      return a.createdAt.localeCompare(b.createdAt);
    case 'period':
      return a.period.startsAt.localeCompare(b.period.startsAt);
    case 'order':
      /* Sem ordem definida vai pro fim nos dois sentidos. */
      if (a.order === null || b.order === null) return 0;
      return a.order - b.order;
    case 'status':
      return SURVEY_STATUSES.indexOf(a.status) - SURVEY_STATUSES.indexOf(b.status);
  }
}

export function sortSurveyList(items: readonly SurveyListItem[], sort: SurveyListSort): SurveyListItem[] {
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    if (sort.key === 'order' && (a.order === null) !== (b.order === null)) {
      return a.order === null ? 1 : -1;
    }
    /* Empate desempata pelo nome, pra ordem não pular entre renders. */
    return factor * compareSurveys(a, b, sort.key) || a.name.localeCompare(b.name, 'pt-BR');
  });
}
