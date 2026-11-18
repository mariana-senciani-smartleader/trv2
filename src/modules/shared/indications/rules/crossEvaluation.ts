/**
 * Alerta de avaliação cruzada na validação das indicações · TypeScript puro,
 * zero React (invariante 17). HU no card 86ajjhzty (épico Indicações 2.0,
 * decisão D8: só alerta, nunca bloqueia, e só o ciclo atual conta).
 *
 * Vocabulário: o **avaliado** fez a indicação; o **indicado** é quem vai avaliá-lo.
 * Avaliação cruzada = o avaliado JÁ AVALIA o indicado nesta avaliação. É o
 * sentido oposto do "já é avaliador" (`alreadyEvaluator`, o indicado já avalia
 * o avaliado), que a produção já tem.
 */
import type { EvaluationIndications, Indication, Person } from '../types';
import {
  ITEM_FILTER_LABELS,
  alreadyEvaluator,
  historyGroups,
  relationOf,
  type HistoryGroup,
  type ItemFilter,
  type RelationLabel,
  type Validator,
} from './indications';

/**
 * - `relation`: par confirmado em que o avaliado avalia o indicado (hierarquia,
 *   configuração do ciclo, carga ou indicação inversa já aceita, que vira par);
 * - `pending-indication`: o indicado também indicou o avaliado e essa indicação
 *   ainda está pendente (os dois se indicaram).
 */
export type CrossEvaluation = { kind: 'relation'; relation: RelationLabel } | { kind: 'pending-indication' };

/**
 * Os pares e as indicações já são da avaliação aberta, então relação de outro
 * ciclo nunca entra. Par confirmado vence a indicação pendente. Recalcula com a
 * situação atual: rejeitar a inversa tira o alerta; aceitar vira par e mantém.
 */
export function findCrossEvaluation(
  data: EvaluationIndications,
  evaluatedId: string,
  indicatedId: string,
  people: readonly Person[],
): CrossEvaluation | null {
  if (evaluatedId === indicatedId) return null;

  if (data.pairs.some((pair) => pair.evaluatorId === evaluatedId && pair.evaluatedId === indicatedId)) {
    const find = (id: string) => people.find((person) => person.id === id);
    return { kind: 'relation', relation: relationOf(find(evaluatedId), find(indicatedId)) };
  }

  const reversePending = data.indications.some(
    (indication) =>
      indication.evaluatedId === indicatedId &&
      indication.items.some((item) => item.indicatedId === evaluatedId && item.status === null),
  );
  return reversePending ? { kind: 'pending-indication' } : null;
}

export interface AcceptWarnings {
  cross: CrossEvaluation | null;
  alreadyEvaluator: boolean;
}

export function acceptWarnings(
  data: EvaluationIndications,
  evaluatedId: string,
  indicatedId: string,
  people: readonly Person[],
): AcceptWarnings {
  return {
    cross: findCrossEvaluation(data, evaluatedId, indicatedId, people),
    alreadyEvaluator: alreadyEvaluator(data, evaluatedId, indicatedId),
  };
}

/** Qualquer aviso abre UMA confirmação, citando os dois quando coincidem. */
export function needsAcceptConfirmation(warnings: AcceptWarnings): boolean {
  return warnings.cross !== null || warnings.alreadyEvaluator;
}

/** Dos indicados que o "Aceitar pendentes" vai aceitar, os que têm avaliação cruzada. */
export function crossedTargets(
  data: EvaluationIndications,
  indication: Indication,
  targetIds: readonly string[],
  people: readonly Person[],
): string[] {
  return targetIds.filter((id) => findCrossEvaluation(data, indication.evaluatedId, id, people) !== null);
}

/* ── Filtro de status ────────────────────────────────────────────────── */

/**
 * Dropdown "Status" da validação · um valor por vez. Os status do Raphael
 * (Todas, Pendentes, Aceitas, Rejeitadas) + "Avaliação cruzada", que mostra só
 * as linhas com cruzamento, em qualquer status.
 */
export type StatusFilter = ItemFilter | 'cross';

export const STATUS_FILTERS: readonly StatusFilter[] = ['all', 'pending', 'accepted', 'rejected', 'cross'];

export const STATUS_FILTER_LABELS: Record<StatusFilter, string> = {
  ...ITEM_FILTER_LABELS,
  cross: 'Avaliação cruzada',
};

export function parseStatusFilter(value: string): StatusFilter | undefined {
  return STATUS_FILTERS.find((filter) => filter === value);
}

/**
 * Grupos da tabela para o status escolhido. `scoped` é o recorte do Filtro
 * Smart (o que aparece); `full` é a avaliação inteira, de onde sai o
 * cruzamento · uma indicação inversa fora do recorte continua contando.
 */
export function statusFilteredGroups(
  scoped: EvaluationIndications,
  full: EvaluationIndications,
  validator: Validator,
  people: readonly Person[],
  search: string,
  filter: StatusFilter,
): HistoryGroup[] {
  if (filter !== 'cross') return historyGroups(scoped, validator, people, search, filter);
  return historyGroups(scoped, validator, people, search, 'all')
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => findCrossEvaluation(full, group.indication.evaluatedId, item.indicatedId, people) !== null,
      ),
    }))
    .filter((group) => group.items.length > 0);
}

/** Contagem de cada opção do dropdown (respeita a busca e o Filtro Smart, não o status). */
export function statusFilterCounts(
  scoped: EvaluationIndications,
  full: EvaluationIndications,
  validator: Validator,
  people: readonly Person[],
  search: string,
): Record<StatusFilter, number> {
  const items = historyGroups(scoped, validator, people, search, 'all').flatMap((group) => group.items);
  const cross = statusFilteredGroups(scoped, full, validator, people, search, 'cross').flatMap((group) => group.items);
  return {
    all: items.length,
    pending: items.filter((item) => item.status === null).length,
    accepted: items.filter((item) => item.status === 'accepted').length,
    rejected: items.filter((item) => item.status === 'rejected').length,
    cross: cross.length,
  };
}

/* ── Textos ──────────────────────────────────────────────────────────── */

export function crossEvaluationText(cross: CrossEvaluation, evaluatedName: string, indicatedName: string): string {
  return cross.kind === 'relation'
    ? `${evaluatedName} já avalia ${indicatedName} neste ciclo · relação: ${cross.relation}`
    : `${indicatedName} também indicou ${evaluatedName} neste ciclo · indicação pendente`;
}

/** Detalhe do selo "Já é avaliador". */
export function alreadyEvaluatorText(evaluatedName: string, indicatedName: string): string {
  return `${indicatedName} já é avaliador de ${evaluatedName} neste ciclo`;
}

/** "A", "A e B", "A, B e C". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

/** "2 de 3 indicações têm avaliação cruzada: Bruno Carvalho e Mariana Ribeiro". */
export function batchCrossText(total: number, crossedNames: readonly string[]): string {
  const crossed = crossedNames.length;
  const verb = crossed === 1 ? 'tem' : 'têm';
  const noun = total === 1 ? 'indicação' : 'indicações';
  return `${crossed} de ${total} ${noun} ${verb} avaliação cruzada: ${joinNames(crossedNames)}`;
}

/* ── Log de rastreabilidade ──────────────────────────────────────────── */

export interface CrossAcceptedEvent {
  name: 'performance.indication.accepted_with_cross_evaluation';
  evaluationId: string;
  indicationId: string;
  evaluatedId: string;
  indicatedId: string;
  cross: CrossEvaluation;
  mode: 'single' | 'batch';
  by: string;
  at: string;
}

/**
 * Um evento por indicado aceito com cruzamento. Recebe os dados de ANTES do
 * aceite · depois dele o par criado pelo próprio aceite poderia mascarar a
 * origem do cruzamento.
 */
export function buildCrossAcceptedEvents(
  before: EvaluationIndications,
  indication: Indication,
  acceptedIds: readonly string[],
  mode: 'single' | 'batch',
  by: string,
  at: string,
  people: readonly Person[],
): CrossAcceptedEvent[] {
  return acceptedIds.flatMap((indicatedId) => {
    const item = indication.items.find((entry) => entry.indicatedId === indicatedId);
    if (!item || item.status === 'accepted') return [];
    const cross = findCrossEvaluation(before, indication.evaluatedId, indicatedId, people);
    if (!cross) return [];
    return [
      {
        name: 'performance.indication.accepted_with_cross_evaluation',
        evaluationId: before.evaluationId,
        indicationId: indication.id,
        evaluatedId: indication.evaluatedId,
        indicatedId,
        cross,
        mode,
        by,
        at,
      },
    ];
  });
}
