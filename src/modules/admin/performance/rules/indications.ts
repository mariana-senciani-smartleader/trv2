/**
 * Regras da Validação das Indicações · TypeScript puro, zero React (invariante 17).
 * É o que a implementação real copia: o que conta como avaliação cruzada, quando o
 * aceite pede confirmação, transições de status, filtro da tela e os textos do
 * alerta. HU no card 86ajjhzty (épico Indicações 2.0, decisão D8: só alerta,
 * ciclo atual).
 *
 * Vocabulário: o **avaliado** fez a indicação; o **indicado** é quem vai avaliá-lo.
 */

export type IndicationStatus = 'pending' | 'accepted' | 'rejected';

export interface CyclePerson {
  id: string;
  name: string;
  jobRole: string;
  department: string;
  /** Líder direto · o líder valida as indicações dos liderados diretos. */
  leaderId: string | null;
  photo?: string;
}

/** De onde vem uma relação de avaliação que não nasceu de indicação. */
export type RelationSource = 'hierarchy' | 'cycle-config' | 'import';

/** Relação de avaliação do ciclo: `evaluatorId` avalia `evaluatedId`. */
export interface CycleRelation {
  evaluationId: string;
  evaluatorId: string;
  evaluatedId: string;
  /** Nome da relação de avaliação (ex.: Pares, Gestor). */
  relation: string;
  source: RelationSource;
}

/** Indicação: `evaluatedId` indicou `indicatedId` para avaliá-lo. */
export interface Indication {
  id: string;
  evaluationId: string;
  evaluatedId: string;
  indicatedId: string;
  /** Relação em que o indicado vai avaliar o avaliado. */
  relation: string;
  status: IndicationStatus;
  /** ISO local (`AAAA-MM-DDTHH:mm`) · só em aceita/rejeitada. */
  resolvedAt: string | null;
  resolvedBy: string | null;
}

export interface IndicationContext {
  relations: readonly CycleRelation[];
  indications: readonly Indication[];
}

/* ── Avaliação cruzada ───────────────────────────────────────────────── */

/**
 * Avaliação cruzada = o avaliado já avalia o indicado no ciclo atual.
 * - `relation`: relação confirmada (hierarquia, configuração do ciclo, carga ou
 *   indicação inversa já aceita);
 * - `pending-indication`: o indicado também indicou o avaliado e essa indicação
 *   ainda está pendente (os dois se indicaram).
 */
export type CrossEvaluation = { kind: 'relation'; relation: string } | { kind: 'pending-indication' };

/**
 * Só o ciclo da própria indicação conta (D8) · relação de outro ciclo não gera
 * alerta. Relação confirmada vence a indicação pendente. Recalcula sempre com a
 * situação atual: rejeitar a indicação inversa tira o alerta, aceitar mantém.
 */
export function findCrossEvaluation(indication: Indication, context: IndicationContext): CrossEvaluation | null {
  const { evaluationId, evaluatedId, indicatedId } = indication;

  const relation = context.relations.find(
    (item) =>
      item.evaluationId === evaluationId && item.evaluatorId === evaluatedId && item.evaluatedId === indicatedId,
  );
  if (relation) return { kind: 'relation', relation: relation.relation };

  /* Indicação inversa: o indicado indicou o avaliado para avaliá-lo. */
  const reverse = context.indications.filter(
    (item) =>
      item.id !== indication.id &&
      item.evaluationId === evaluationId &&
      item.evaluatedId === indicatedId &&
      item.indicatedId === evaluatedId,
  );
  const accepted = reverse.find((item) => item.status === 'accepted');
  if (accepted) return { kind: 'relation', relation: accepted.relation };
  if (reverse.some((item) => item.status === 'pending')) return { kind: 'pending-indication' };
  return null;
}

/**
 * Aviso que já existe no Smartleader atual (`already_is_evaluator`), no sentido
 * OPOSTO ao da avaliação cruzada: o indicado já avalia o avaliado por uma
 * relação que não veio de indicação.
 */
export function isAlreadyEvaluator(indication: Indication, context: IndicationContext): boolean {
  return context.relations.some(
    (item) =>
      item.evaluationId === indication.evaluationId &&
      item.evaluatorId === indication.indicatedId &&
      item.evaluatedId === indication.evaluatedId,
  );
}

export interface AcceptWarnings {
  cross: CrossEvaluation | null;
  alreadyEvaluator: boolean;
}

export function acceptWarnings(indication: Indication, context: IndicationContext): AcceptWarnings {
  return {
    cross: findCrossEvaluation(indication, context),
    alreadyEvaluator: isAlreadyEvaluator(indication, context),
  };
}

/** Aceite individual com qualquer aviso abre UMA confirmação, citando os dois quando coincidem. */
export function needsAcceptConfirmation(warnings: AcceptWarnings): boolean {
  return warnings.cross !== null || warnings.alreadyEvaluator;
}

/* ── Aceite em lote ──────────────────────────────────────────────────── */

export interface BatchAcceptSummary {
  /** Indicações que o "Aceitar todos" vai aceitar. */
  targets: Indication[];
  /** Das que vão ser aceitas, as que têm avaliação cruzada. */
  crossed: Indication[];
}

/** "Aceitar todos" aceita as pendentes do avaliado. */
export function batchAcceptSummary(evaluatedId: string, context: IndicationContext): BatchAcceptSummary {
  const targets = context.indications.filter((item) => item.evaluatedId === evaluatedId && item.status === 'pending');
  const crossed = targets.filter((item) => findCrossEvaluation(item, context) !== null);
  return { targets, crossed };
}

/** Lote só confirma quando há cruzamento · sem cruzamento segue direto, como hoje. */
export function needsBatchConfirmation(summary: BatchAcceptSummary): boolean {
  return summary.crossed.length > 0;
}

/* ── Transições de status ────────────────────────────────────────────── */

export interface Resolution {
  /** ISO local (`AAAA-MM-DDTHH:mm`). */
  at: string;
  by: string;
}

function resolve(indication: Indication, status: IndicationStatus, resolution: Resolution): Indication {
  return { ...indication, status, resolvedAt: resolution.at, resolvedBy: resolution.by };
}

export function acceptIndications(
  indications: readonly Indication[],
  ids: readonly string[],
  resolution: Resolution,
): Indication[] {
  return indications.map((item) =>
    ids.includes(item.id) && item.status === 'pending' ? resolve(item, 'accepted', resolution) : item,
  );
}

export function rejectIndications(
  indications: readonly Indication[],
  ids: readonly string[],
  resolution: Resolution,
): Indication[] {
  return indications.map((item) =>
    ids.includes(item.id) && item.status === 'pending' ? resolve(item, 'rejected', resolution) : item,
  );
}

/** Desfazer volta a indicação para pendente e limpa o carimbo. */
export function undoIndication(indications: readonly Indication[], id: string): Indication[] {
  return indications.map((item) =>
    item.id === id && item.status !== 'pending' ? { ...item, status: 'pending', resolvedAt: null, resolvedBy: null } : item,
  );
}

/* ── Visibilidade ────────────────────────────────────────────────────── */

export type IndicationViewer = { role: 'admin' } | { role: 'leader'; personId: string };

/**
 * Admin vê todas as indicações do ciclo; o líder, só as dos liderados diretos
 * (igual ao Smartleader atual). O alerta segue a mesma regra, e o avaliado nunca
 * vê o cruzamento · vale também na API.
 */
export function isIndicationVisibleTo(
  viewer: IndicationViewer,
  indication: Indication,
  people: ReadonlyMap<string, CyclePerson>,
): boolean {
  if (viewer.role === 'admin') return true;
  return people.get(indication.evaluatedId)?.leaderId === viewer.personId;
}

/* ── Agrupamento e filtro da tela ────────────────────────────────────── */

export interface EvaluatedGroup {
  evaluated: CyclePerson;
  items: Indication[];
}

/** Um cartão por avaliado, na ordem da primeira indicação dele. */
export function groupByEvaluated(
  indications: readonly Indication[],
  people: ReadonlyMap<string, CyclePerson>,
): EvaluatedGroup[] {
  const groups = new Map<string, EvaluatedGroup>();
  for (const indication of indications) {
    const evaluated = people.get(indication.evaluatedId);
    if (!evaluated) continue;
    const group = groups.get(evaluated.id) ?? { evaluated, items: [] };
    group.items.push(indication);
    groups.set(evaluated.id, group);
  }
  return [...groups.values()];
}

/** "Situação de aprovação" do Smartleader atual. */
export type ApprovalFilter = 'all' | 'pending' | 'validated';

export const APPROVAL_FILTER_LABELS: Record<ApprovalFilter, string> = {
  all: 'Todas',
  pending: 'Não validadas',
  validated: 'Validadas',
};

export function parseApprovalFilter(value: string): ApprovalFilter | undefined {
  return (['all', 'pending', 'validated'] as const).find((filter) => filter === value);
}

/** Busca ignora caixa e acento. */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/**
 * Busca pelo nome do avaliado. "Não validadas" = avaliado com alguma indicação
 * pendente; "Validadas" = nenhuma pendente.
 */
export function filterGroups(
  groups: readonly EvaluatedGroup[],
  { query, approval }: { query: string; approval: ApprovalFilter },
): EvaluatedGroup[] {
  const needle = normalize(query);
  return groups.filter((group) => {
    if (needle !== '' && !normalize(group.evaluated.name).includes(needle)) return false;
    const hasPending = group.items.some((item) => item.status === 'pending');
    if (approval === 'pending') return hasPending;
    if (approval === 'validated') return !hasPending;
    return true;
  });
}

/* ── Textos do alerta ────────────────────────────────────────────────── */

export function crossEvaluationText(cross: CrossEvaluation, evaluatedName: string, indicatedName: string): string {
  return cross.kind === 'relation'
    ? `${evaluatedName} já avalia ${indicatedName} neste ciclo · relação: ${cross.relation}`
    : `${indicatedName} também indicou ${evaluatedName} neste ciclo · indicação pendente`;
}

export function alreadyEvaluatorText(evaluatedName: string, indicatedName: string): string {
  return `${indicatedName} já é avaliador de ${evaluatedName} neste ciclo`;
}

/** "A", "A e B", "A, B e C". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;
}

/** "2 de 3 indicações têm avaliação cruzada: Bruce Wayne e better stack". */
export function batchCrossText(crossedCount: number, total: number, crossedNames: readonly string[]): string {
  const verb = crossedCount === 1 ? 'tem' : 'têm';
  const noun = total === 1 ? 'indicação' : 'indicações';
  return `${crossedCount} de ${total} ${noun} ${verb} avaliação cruzada: ${joinNames(crossedNames)}`;
}

/** `2026-10-09T13:18` + "Victor Stati" → "Validado em 09/10/2026 13:18 por Victor Stati". */
export function validationStamp(resolvedAt: string | null, resolvedBy: string | null): string {
  if (!resolvedAt) return 'Validado sem data registrada';
  const [date, time = ''] = resolvedAt.split('T');
  const [year, month, day] = date.split('-');
  const when = `${day}/${month}/${year}${time ? ` ${time.slice(0, 5)}` : ''}`;
  return `Validado em ${when} por ${resolvedBy ?? 'responsável não registrado'}`;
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

/** Um evento por indicação aceita com cruzamento · individual ou em lote. */
export function buildCrossAcceptedEvents(
  accepted: readonly Indication[],
  context: IndicationContext,
  mode: 'single' | 'batch',
  resolution: Resolution,
): CrossAcceptedEvent[] {
  return accepted.flatMap((indication) => {
    const cross = findCrossEvaluation(indication, context);
    if (!cross) return [];
    return [
      {
        name: 'performance.indication.accepted_with_cross_evaluation',
        evaluationId: indication.evaluationId,
        indicationId: indication.id,
        evaluatedId: indication.evaluatedId,
        indicatedId: indication.indicatedId,
        cross,
        mode,
        by: resolution.by,
        at: resolution.at,
      },
    ];
  });
}
