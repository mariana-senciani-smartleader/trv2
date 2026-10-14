/**
 * Regras das indicações · TypeScript puro, zero React (invariante 17). É o que
 * a implementação real copia: períodos, célula "Indicação" da lista do
 * avaliador, quem é indicável, seleção, validação e os carimbos. Fonte:
 * `IndicationsModal.vue`, `ValidateIndicationModal.vue`, `FormalEvaluationView.vue`
 * e `IndicationsController.php` / `getEnvolvedPeople` do api-smartleader.
 */
import type {
  EvaluationIndications,
  EvaluatorPair,
  Indication,
  IndicationConfig,
  IndicationItem,
  IndicationEventKind,
  IndicationStatus,
  Person,
  TenureUnit,
} from '../types';

/* ── Períodos ─────────────────────────────────────────────── */

/** Dentro do período, por dia e inclusivo. Data ausente = fora do período. */
export function inPeriod(start: string | null, end: string | null, today: string): boolean {
  if (!start || !end) return false;
  return today >= start && today <= end;
}

export function inIndicationPeriod(config: IndicationConfig, today: string): boolean {
  return inPeriod(config.indicationStart, config.indicationEnd, today);
}

export function inValidationPeriod(config: IndicationConfig, today: string): boolean {
  return inPeriod(config.validationStart, config.validationEnd, today);
}

export type ValidationWindow = 'before' | 'open' | 'after';

/** Na tela de validação, avaliação sem as duas datas conta como dentro do período. */
export function validationWindow(config: IndicationConfig, today: string): ValidationWindow {
  const { validationStart, validationEnd } = config;
  if (!validationStart || !validationEnd) return 'open';
  if (today < validationStart) return 'before';
  if (today > validationEnd) return 'after';
  return 'open';
}

/* ── Contagens ────────────────────────────────────────────── */

/** Pill da lista do admin · pessoas que indicaram (não indicados nem pendentes). */
export function indicatorsCount(data: EvaluationIndications): number {
  return data.indications.length;
}

/** Badge do líder · liderados diretos que indicaram, em qualquer estado. */
export function leaderValidationCount(data: EvaluationIndications, leaderId: string, people: readonly Person[]): number {
  return data.indications.filter((indication) => leaderOf(indication.evaluatedId, people) === leaderId).length;
}

function leaderOf(personId: string, people: readonly Person[]): string | null {
  return people.find((person) => person.id === personId)?.leaderId ?? null;
}

/** Teto do modal · `max_evaluators` é 0 quando opcionais ficou vazio, então vale o maior. */
export function maxSlots(config: IndicationConfig): number {
  return Math.max(config.required, config.maxIndications);
}

/* ── Lista do avaliador · célula "Indicação" ──────────────── */

function isEvaluated(data: EvaluationIndications, me: string): boolean {
  return data.pairs.some((pair) => pair.evaluatedId === me);
}

function isEvaluator(data: EvaluationIndications, me: string): boolean {
  return data.pairs.some((pair) => pair.evaluatorId === me);
}

/**
 * `indication_enabled` · quem só avalia por ter sido indicado não indica; o
 * resto segue "Quem pode indicar avaliadores".
 */
export function indicationEnabled(data: EvaluationIndications, me: string): boolean {
  const mine = data.pairs.filter((pair) => pair.evaluatorId === me);
  const wasJustIndicated = mine.length > 0 && mine.every((pair) => pair.viaIndication && !pair.regular);
  if (wasJustIndicated) return false;
  switch (data.config.whoCanIndicate) {
    case 'both':
      return true;
    case 'evaluated':
      return isEvaluated(data, me);
    case 'evaluators':
      return isEvaluator(data, me);
  }
}

export type IndicationCell = { kind: 'none' } | { kind: 'validate'; count: number } | { kind: 'indicate' };

/**
 * Célula "Indicação", em ordem de precedência: fora do período = "---"; badge
 * de validação do líder; botão "Indicar Avaliadores"; senão "---".
 */
export function indicationCell(
  data: EvaluationIndications,
  me: string,
  isLeader: boolean,
  people: readonly Person[],
  today: string,
): IndicationCell {
  const { config } = data;
  const indicating = inIndicationPeriod(config, today);
  const validating = inValidationPeriod(config, today);
  const gate = isLeader ? indicating || validating : indicating;
  if (!gate) return { kind: 'none' };

  const count = isLeader ? leaderValidationCount(data, me, people) : 0;
  if (count > 0 && config.validatedBy === 'leaders-and-admins' && validating) return { kind: 'validate', count };

  const allowed = isLeader ? config.leaderCanIndicate && indicating : config.employeeCanIndicate;
  if (indicationEnabled(data, me) && allowed) return { kind: 'indicate' };
  return { kind: 'none' };
}

export type PreIndicationRoute = 'indicate' | 'validate' | 'choose' | 'out-of-period';

/** Clique no badge do líder (`preIndication`). */
export function preIndicationRoute(data: EvaluationIndications, me: string, today: string): PreIndicationRoute {
  const { config } = data;
  if (!config.leaderCanIndicate || !indicationEnabled(data, me)) return 'validate';
  const indicating = inIndicationPeriod(config, today);
  const validating = inValidationPeriod(config, today);
  if (!indicating && !validating) return 'out-of-period';
  if (!indicating) return 'validate';
  if (!validating) return 'indicate';
  return 'choose';
}

/* ── Modal de indicar ─────────────────────────────────────── */

export function myIndication(data: EvaluationIndications, me: string): Indication | undefined {
  return data.indications.find((indication) => indication.evaluatedId === me);
}

/** Rejeitado + "Entendi" sai dos círculos e libera a vaga. */
export function isValidItem(item: IndicationItem): boolean {
  return !(item.status === 'rejected' && item.unallowed);
}

/** Rejeições que o avaliado ainda não viu · disparam o alerta vermelho. */
export function unseenRejections(items: readonly IndicationItem[]): IndicationItem[] {
  return items.filter((item) => item.status === 'rejected' && !item.unallowed);
}

/** "{a} e {b} não aceitaram algumas indicações." · nomes distintos de quem rejeitou. */
export function rejectionMessage(items: readonly IndicationItem[]): string | null {
  const names = [...new Set(unseenRejections(items).map((item) => item.rejectedBy ?? ''))].filter(Boolean);
  if (names.length === 0) return null;
  return `${names.join(' e ')} ${names.length > 1 ? 'não aceitaram' : 'não aceitou'} algumas indicações.`;
}

/** "Entendi" · toda rejeição vira `unallowed`. */
export function acknowledgeRejections(items: readonly IndicationItem[]): IndicationItem[] {
  return items.map((item) => (item.status === 'rejected' ? { ...item, unallowed: true } : item));
}

/** Quantas vezes a pessoa já foi aceita como indicada nesta avaliação. */
export function acceptedTimes(data: EvaluationIndications, personId: string): number {
  return data.pairs.filter((pair) => pair.evaluatorId === personId && pair.viaIndication).length;
}

function subtractFromToday(today: string, amount: number, unit: TenureUnit): string {
  const [year, month, day] = today.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (unit === 'day') date.setUTCDate(date.getUTCDate() - amount);
  if (unit === 'month') date.setUTCMonth(date.getUTCMonth() - amount);
  if (unit === 'year') date.setUTCFullYear(date.getUTCFullYear() - amount);
  return date.toISOString().slice(0, 10);
}

/** Tempo de casa · "Mais de N" = admitido até hoje − N; "Menos de N" = depois disso. */
export function passesTenure(config: IndicationConfig, person: Person, today: string): boolean {
  const { compare, value, unit } = config.tenure;
  if (value <= 0) return true;
  const limit = subtractFromToday(today, value, unit);
  return compare === 'more' ? person.admissionDate <= limit : person.admissionDate >= limit;
}

/** Linha da lista "Avaliadores" · `unallowed` = já indicado e rejeitado. */
export interface Indicable {
  person: Person;
  unallowed: boolean;
}

/** Busca ignora caixa e acento. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * Quem aparece na lista "Avaliadores" (`getEnvolvedPeople`): o cliente inteiro,
 * menos quem já avalia o usuário, quem não passa no tempo de casa e quem já
 * atingiu o máximo de aceites (salvo se o próprio usuário já o indicou).
 * Ordenado por nome.
 */
export function indicablePeople(
  data: EvaluationIndications,
  me: string,
  people: readonly Person[],
  today: string,
  search: string,
): Indicable[] {
  const mine = myIndication(data, me);
  const indicatedByMe = new Set(mine?.items.map((item) => item.indicatedId) ?? []);
  const rejectedByMe = new Set(mine?.items.filter((item) => item.status === 'rejected').map((item) => item.indicatedId) ?? []);
  const myEvaluators = new Set(
    data.pairs.filter((pair) => pair.evaluatedId === me && !pair.viaIndication).map((pair) => pair.evaluatorId),
  );
  const needle = normalize(search);
  const { maxTimesAccepted } = data.config;

  return people
    .filter((person) => !myEvaluators.has(person.id))
    .filter((person) => passesTenure(data.config, person, today))
    .filter(
      (person) =>
        maxTimesAccepted <= 0 || indicatedByMe.has(person.id) || acceptedTimes(data, person.id) < maxTimesAccepted,
    )
    .filter((person) => needle === '' || normalize(person.name).includes(needle))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((person) => ({ person, unallowed: rejectedByMe.has(person.id) }));
}

export type ToggleResult = { items: IndicationItem[]; error: string | null };

/**
 * Marcar/desmarcar alguém na lista. Marcar além do teto devolve o erro da
 * produção e não muda nada; desmarcar não tira os rejeitados já "entendidos",
 * que seguem no envio.
 */
export function toggleIndicated(
  items: readonly IndicationItem[],
  personId: string,
  checked: boolean,
  config: IndicationConfig,
): ToggleResult {
  if (!checked) {
    return { items: items.filter((item) => item.indicatedId !== personId || !isValidItem(item)), error: null };
  }
  const max = maxSlots(config);
  if (items.filter(isValidItem).length >= max) {
    return { items: [...items], error: `Esta avaliação permite no máximo ${max} indicações.` };
  }
  const fresh: IndicationItem = {
    indicatedId: personId,
    status: null,
    unallowed: false,
    rejectedBy: null,
    resolvedAt: null,
    resolvedBy: null,
    history: [],
  };
  return { items: [...items, fresh], error: null };
}

/** "Enviar" · habilitado com as obrigatórias cumpridas e ao menos uma indicação. */
export function canSend(items: readonly IndicationItem[], config: IndicationConfig): boolean {
  const valid = items.filter(isValidItem).length;
  return valid >= config.required && valid > 0;
}

/** Grava a indicação do usuário (cria na primeira vez, substitui os itens depois). */
export function saveMyIndication(
  data: EvaluationIndications,
  me: string,
  draft: IndicationItem[],
  newId: string,
  actorName: string,
  nowIso: string,
): EvaluationIndications {
  const current = myIndication(data, me);
  const before = new Map(current?.items.map((item) => [item.indicatedId, item]) ?? []);
  /* Trilha: indicado novo ganha "indicated"; "Entendi" ganha "acknowledged". */
  const items = draft.map((item) => {
    const previous = before.get(item.indicatedId);
    if (!previous) return { ...item, history: [...item.history, { kind: 'indicated' as const, by: actorName, at: nowIso }] };
    if (item.unallowed && !previous.unallowed) {
      return { ...item, history: [...item.history, { kind: 'acknowledged' as const, by: actorName, at: nowIso }] };
    }
    return item;
  });
  if (!current) {
    return { ...data, indications: [...data.indications, { id: newId, evaluatedId: me, notification: '', items }] };
  }
  return {
    ...data,
    indications: data.indications.map((indication) => (indication.id === current.id ? { ...indication, items } : indication)),
  };
}

/* ── Validação ────────────────────────────────────────────── */

/** Quem está validando · o líder vê só os liderados diretos, o admin vê todos. */
export type Validator = { kind: 'admin'; name: string } | { kind: 'leader'; id: string; name: string };

/** "Situação de aprovação" · Todas, Não validadas (com pendente), Validadas (sem pendente). */
export type ApprovalFilter = 'all' | 'pending' | 'resolved';

export function hasPending(indication: Indication): boolean {
  return indication.items.some((item) => item.status === null);
}

/** Busca pelo nome do avaliado ou pela área e cargo dele. */
export function visibleIndications(
  data: EvaluationIndications,
  validator: Validator,
  people: readonly Person[],
  search: string,
  approval: ApprovalFilter,
): Indication[] {
  const needle = normalize(search);
  const nameOf = (id: string) => people.find((person) => person.id === id)?.name ?? '';
  return data.indications
    .filter((indication) => validator.kind === 'admin' || leaderOf(indication.evaluatedId, people) === validator.id)
    .filter((indication) => {
      if (needle === '') return true;
      const person = people.find((item) => item.id === indication.evaluatedId);
      return [person?.name, person?.department, person?.jobRole].some((text) => normalize(text ?? '').includes(needle));
    })
    .filter((indication) => approval === 'all' || (approval === 'pending' ? hasPending(indication) : !hasPending(indication)))
    .sort((a, b) => nameOf(a.evaluatedId).localeCompare(nameOf(b.evaluatedId), 'pt-BR'));
}

export function reachedLimit(data: EvaluationIndications, personId: string): boolean {
  const max = data.config.maxTimesAccepted;
  return max > 0 && acceptedTimes(data, personId) >= max;
}

/** O indicado já avalia quem indicou (par regular) · aceitar pede confirmação. */
export function alreadyEvaluator(data: EvaluationIndications, evaluatedId: string, indicatedId: string): boolean {
  return data.pairs.some((pair) => pair.evaluatorId === indicatedId && pair.evaluatedId === evaluatedId && pair.regular);
}

/** "Aceitar todos" / "Rejeitar todos" · pendentes, não bloqueados e abaixo do limite. */
export function bulkTargets(data: EvaluationIndications, indication: Indication): string[] {
  return indication.items
    .filter((item) => item.status === null && !item.unallowed && !reachedLimit(data, item.indicatedId))
    .map((item) => item.indicatedId);
}

export interface ResolveResult {
  data: EvaluationIndications;
  /** "Limite de indicações excedido para o(s) avaliador(es)." · nada muda. */
  error: string | null;
}

/**
 * `POST evaluation/indications/toggle-status`. Aceitar vira par avaliador ×
 * avaliado (o indicado passa a avaliar quem indicou); rejeitar grava quem
 * rejeitou; `null` desfaz e devolve o par ao estado anterior ao aceite.
 */
export function resolveItems(
  data: EvaluationIndications,
  indicationId: string,
  indicatedIds: readonly string[],
  status: IndicationStatus | null,
  validatorName: string,
  nowIso: string,
): ResolveResult {
  const indication = data.indications.find((item) => item.id === indicationId);
  if (!indication) return { data, error: null };

  if (status === 'accepted') {
    const blocked = indicatedIds.filter((id) => {
      const item = indication.items.find((entry) => entry.indicatedId === id);
      return item?.status !== 'accepted' && reachedLimit(data, id);
    });
    if (blocked.length > 0) {
      const error =
        blocked.length === 1
          ? 'Limite de indicações excedido para o avaliador.'
          : 'Limite de indicações excedido para os avaliadores.';
      return { data, error };
    }
  }

  let pairs: EvaluatorPair[] = data.pairs;
  const items = indication.items.map((item) => {
    if (!indicatedIds.includes(item.indicatedId)) return item;
    const matches = (pair: EvaluatorPair) =>
      pair.evaluatorId === item.indicatedId && pair.evaluatedId === indication.evaluatedId;

    if (status === 'accepted' && item.status !== 'accepted') {
      const existing = pairs.find(matches);
      pairs = existing
        ? pairs.map((pair) => (matches(pair) ? { ...pair, viaIndication: true } : pair))
        : [...pairs, { evaluatorId: item.indicatedId, evaluatedId: indication.evaluatedId, viaIndication: true, regular: false }];
    }
    if (status !== 'accepted' && item.status === 'accepted') {
      pairs = pairs.flatMap((pair) => (!matches(pair) ? [pair] : pair.regular ? [{ ...pair, viaIndication: false }] : []));
    }

    if (status === null) {
      /* Desfazer devolve para Pendente e tira o bloqueio de reindicação (`unallowed`). */
      const kind = item.status === 'rejected' ? ('rejection-undone' as const) : ('undone' as const);
      return {
        ...item,
        status: null,
        unallowed: false,
        rejectedBy: null,
        resolvedAt: null,
        resolvedBy: null,
        history: [...item.history, { kind, by: validatorName, at: nowIso }],
      };
    }
    return {
      ...item,
      status,
      rejectedBy: status === 'rejected' ? validatorName : null,
      resolvedAt: nowIso,
      resolvedBy: validatorName,
      history: [...item.history, { kind: status, by: validatorName, at: nowIso }],
    };
  });

  return {
    data: {
      ...data,
      pairs,
      indications: data.indications.map((entry) => (entry.id === indicationId ? { ...entry, items } : entry)),
    },
    error: null,
  };
}

export function saveNotification(data: EvaluationIndications, indicationId: string, message: string): EvaluationIndications {
  return {
    ...data,
    indications: data.indications.map((indication) =>
      indication.id === indicationId ? { ...indication, notification: message } : indication,
    ),
  };
}

/* ── Formatação ───────────────────────────────────────────── */

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** `2026-10-16` → `16 out 2026`. */
export function formatPeriodDate(iso: string | null): string {
  if (!iso) return '-';
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
}

/** Carimbo · `2026-10-13T14:05` → `13/10/2026 14:05`. */
export function formatStamp(iso: string | null): string {
  if (!iso) return '-';
  const [date, time = ''] = iso.split('T');
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year} ${time.slice(0, 5)}`.trim();
}

/** "Cargo, Área" das linhas de pessoa. */
export function roleLine(person: Person | undefined): string {
  return person ? `${person.jobRole}, ${person.department}` : '';
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''}`.toUpperCase();
}

/** Primeiro nome · o "já é um avaliador para {nome}" da produção usa só ele. */
export function firstName(name: string): string {
  return name.split(' ')[0] ?? name;
}

/* ── Histórico de indicações (Nova · card 86abjq1m4) ──────── */

/** Relação do indicado com quem indicou · "Maria (Pares)" no exemplo do card. */
export type RelationLabel = 'Autoavaliação' | 'Líder' | 'Liderado' | 'Pares' | 'Outros';

export function relationOf(indicated: Person | undefined, evaluated: Person | undefined): RelationLabel {
  if (!indicated || !evaluated) return 'Outros';
  if (indicated.id === evaluated.id) return 'Autoavaliação';
  if (evaluated.leaderId === indicated.id) return 'Líder';
  if (indicated.leaderId === evaluated.id) return 'Liderado';
  if (indicated.department === evaluated.department) return 'Pares';
  return 'Outros';
}

/** Filtro por status do indicado · as abas mostram a contagem de cada um. */
export type ItemFilter = 'all' | 'pending' | 'accepted' | 'rejected';

export const ITEM_FILTER_LABELS: Record<ItemFilter, string> = {
  all: 'Todas',
  pending: 'Pendentes',
  accepted: 'Aceitas',
  rejected: 'Rejeitadas',
};

export function parseItemFilter(value: string): ItemFilter | undefined {
  return (['all', 'pending', 'accepted', 'rejected'] as const).find((item) => item === value);
}

export function itemMatches(item: IndicationItem, filter: ItemFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'pending') return item.status === null;
  return item.status === filter;
}

/** Um avaliado e os indicados dele que passam no filtro. */
export interface HistoryGroup {
  indication: Indication;
  items: IndicationItem[];
}

function personText(person: Person | undefined): string[] {
  return person ? [person.name, person.jobRole, person.department, person.unit, person.registration, person.email] : [];
}

/**
 * Histórico completo · todo indicado de cada avaliado, inclusive os rejeitados
 * que o avaliado já trocou. A busca cobre avaliado e indicado (nome, cargo,
 * área, unidade, matrícula, e-mail) · um indicado que bate traz o grupo dele.
 */
export function historyGroups(
  data: EvaluationIndications,
  validator: Validator,
  people: readonly Person[],
  search: string,
  filter: ItemFilter,
): HistoryGroup[] {
  const needle = normalize(search);
  const find = (id: string) => people.find((person) => person.id === id);
  const hits = (person: Person | undefined) => personText(person).some((text) => normalize(text).includes(needle));

  return visibleIndications(data, validator, people, '', 'all')
    .map((indication) => {
      const evaluatedHit = needle === '' || hits(find(indication.evaluatedId));
      const items = indication.items
        .filter((item) => itemMatches(item, filter))
        .filter((item) => evaluatedHit || hits(find(item.indicatedId)));
      return { indication, items };
    })
    .filter((group) => group.items.length > 0);
}

/** Contagem por status nas abas (respeita a busca, não o filtro). */
export function statusCounts(
  data: EvaluationIndications,
  validator: Validator,
  people: readonly Person[],
  search: string,
): Record<ItemFilter, number> {
  const items = historyGroups(data, validator, people, search, 'all').flatMap((group) => group.items);
  return {
    all: items.length,
    pending: items.filter((item) => item.status === null).length,
    accepted: items.filter((item) => item.status === 'accepted').length,
    rejected: items.filter((item) => item.status === 'rejected').length,
  };
}

/**
 * Quem pode o quê na Nova (decisões do card, subtask "Pontos de Decisão"):
 * - "Desfazer rejeição" só o administrador, a qualquer momento com o ciclo
 *   aberto (opção A);
 * - o admin valida enquanto o ciclo estiver aberto, para conseguir aprovar a
 *   indicação que voltou para Pendente; o líder segue preso ao período de validação.
 */
export interface HistoryPermissions {
  resolve: boolean;
  undoAccept: boolean;
  undoRejection: boolean;
}

export function historyPermissions(
  validator: Validator,
  period: ValidationWindow,
  evaluationActive: boolean,
): HistoryPermissions {
  if (!evaluationActive) return { resolve: false, undoAccept: false, undoRejection: false };
  if (validator.kind === 'admin') return { resolve: true, undoAccept: true, undoRejection: true };
  const open = period === 'open';
  return { resolve: open, undoAccept: open, undoRejection: false };
}

/**
 * Desfazer uma rejeição pode deixar o avaliado acima do máximo (ele já indicou
 * outra pessoa no lugar). Conta as indicações ativas (pendentes e aceitas)
 * depois da reversão · rejeitada não ocupa vaga para quem valida.
 */
export function slotsAfterUndo(indication: Indication, indicatedId: string, config: IndicationConfig) {
  const after = indication.items.filter((item) => item.indicatedId === indicatedId || item.status !== 'rejected').length;
  return { after, max: maxSlots(config), exceeds: after > maxSlots(config) };
}

export const EVENT_LABELS: Record<IndicationEventKind, string> = {
  indicated: 'Indicou',
  accepted: 'Aceitou',
  rejected: 'Rejeitou',
  acknowledged: 'Ciente da rejeição',
  undone: 'Desfez o aceite',
  'rejection-undone': 'Desfez a rejeição',
};

/** "Cargo · Área · Unidade". */
export function detailLine(person: Person | undefined): string {
  return person ? `${person.jobRole} · ${person.department} · ${person.unit}` : '';
}
