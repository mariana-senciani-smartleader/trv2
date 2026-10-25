/**
 * Histórico do plano de ação · o texto de cada linha e o recorte por pessoa.
 *
 * O histórico é do PLANO, não de quem está olhando: quem assume um plano vê tudo o
 * que o responsável anterior fez, inclusive depois de ele sair da empresa (pedido
 * da Atlântica no card 86ajjn4zq). O mesmo texto serve a tela e um export futuro.
 */
import type { ActionPlanChange, ActionPlanEvent } from '../types';
import { formatIsoDate } from './format';

/**
 * Pedaço do texto de uma linha do histórico · `strong` marca o que importa (nome da
 * atividade, percentuais, pessoas, datas, nome do plano), pedido do Victor em
 * 13/10/2026. A tela põe em negrito; o export junta tudo em texto puro.
 */
export interface HistoryTextPart {
  text: string;
  strong: boolean;
}

function plain(text: string): HistoryTextPart {
  return { text, strong: false };
}

function strong(text: string): HistoryTextPart {
  return { text, strong: true };
}

function quoted(value: string): string {
  return `“${value}”`;
}

function formatPeriod(period: { startsAt: string; endsAt: string }): string {
  return `${formatIsoDate(period.startsAt)} a ${formatIsoDate(period.endsAt)}`;
}

function describeProgress(change: Extract<ActionPlanChange, { kind: 'activity-progress' }>): HistoryTextPart[] {
  const activity = strong(quoted(change.activityName));
  if (change.to === 100) return [plain('concluiu a atividade '), activity];
  if (change.from === 100) return [plain('reabriu a atividade '), activity, plain(' ('), strong(`${change.to}%`), plain(')')];
  return [
    plain('atualizou a atividade '),
    activity,
    plain(' de '),
    strong(`${change.from}%`),
    plain(' para '),
    strong(`${change.to}%`),
  ];
}

/**
 * O que a pessoa fez, sem o nome dela (a tela põe o nome antes), em pedaços · "concluiu
 * a atividade **“X”**". `completed` e `reopened` são consequência, não ação: a tela
 * mostra como linha do sistema.
 */
export function describeActionPlanChangeParts(
  change: ActionPlanChange,
  nameOf: (personId: string) => string,
): HistoryTextPart[] {
  switch (change.kind) {
    case 'created':
      return [plain('criou o plano')];
    case 'duplicated':
      return [plain('criou o plano como cópia de '), strong(quoted(change.sourcePlanName))];
    case 'renamed':
      return [plain('renomeou o plano de '), strong(quoted(change.from)), plain(' para '), strong(quoted(change.to))];
    case 'period-changed':
      return [
        plain('mudou o período de '),
        strong(formatPeriod(change.from)),
        plain(' para '),
        strong(formatPeriod(change.to)),
      ];
    case 'responsible-changed':
      return [plain('transferiu o plano de '), strong(nameOf(change.fromId)), plain(' para '), strong(nameOf(change.toId))];
    case 'observations-changed':
      return [plain('editou as '), strong('observações')];
    case 'notifications-changed':
      return [strong(change.enabled ? 'ativou' : 'desativou'), plain(' as notificações')];
    case 'responsible-edit-changed':
      return change.enabled
        ? [strong('permitiu'), plain(' que o responsável edite o plano')]
        : [strong('tirou'), plain(' a permissão de edição do responsável')];
    case 'activity-added':
      return [plain('adicionou a atividade '), strong(quoted(change.activityName))];
    case 'activity-removed':
      return [plain('excluiu a atividade '), strong(quoted(change.activityName))];
    case 'activity-renamed':
      return [plain('renomeou a atividade '), strong(quoted(change.from)), plain(' para '), strong(quoted(change.to))];
    case 'activity-progress':
      return describeProgress(change);
    case 'completed':
      return [strong('Plano concluído'), plain(': todas as atividades chegaram a 100%.')];
    case 'reopened':
      return [strong('Plano reaberto'), plain(': uma atividade saiu de 100%.')];
    case 'deleted':
      return [strong('excluiu'), plain(' o plano')];
  }
}

/** A mesma frase em texto puro · pra export e leitor que não tem negrito. */
export function describeActionPlanChange(change: ActionPlanChange, nameOf: (personId: string) => string): string {
  return describeActionPlanChangeParts(change, nameOf)
    .map((part) => part.text)
    .join('');
}

/** Linha do sistema (sem autor na frente) · o plano mudou de estado por consequência. */
export function isSystemChange(change: ActionPlanChange): boolean {
  return change.kind === 'completed' || change.kind === 'reopened';
}

/** Mais recente primeiro, opcionalmente só de uma pessoa. */
export function historyForDisplay(history: readonly ActionPlanEvent[], actorId: string | null): ActionPlanEvent[] {
  /* Mesmo horário = gravados na mesma operação (o último check e o "Plano concluído",
     por exemplo) · aí vale a ordem de gravação invertida, pra a consequência ficar
     acima do que a causou. No port, o desempate é o id sequencial do evento. */
  const indexed = history.map((event, index) => ({ event, index }));
  const filtered = actorId ? indexed.filter(({ event }) => event.actorId === actorId) : indexed;
  return filtered
    .sort((a, b) => (a.event.at < b.event.at ? 1 : a.event.at > b.event.at ? -1 : b.index - a.index))
    .map(({ event }) => event);
}

/** Quem aparece no histórico, na ordem da primeira aparição · opções do filtro por pessoa. */
export function historyActors(history: readonly ActionPlanEvent[]): string[] {
  const ids: string[] = [];
  for (const event of history) {
    if (!isSystemChange(event) && !ids.includes(event.actorId)) ids.push(event.actorId);
  }
  return ids;
}

/** "13/10/2026 às 14:32" · data e hora locais de quem está lendo. */
export function formatEventTime(at: string): string {
  const date = new Date(at);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()} às ${hours}:${minutes}`;
}
