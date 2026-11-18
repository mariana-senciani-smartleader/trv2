/**
 * Plano de ação da pesquisa (card 86ajjn4zq) · quem vê, quem mexe, qual o status e
 * o que vira histórico.
 *
 * Mesma função na tela (o que renderizar, o que habilitar) e no store mock (o que
 * aceitar) · no produto, o backend reimplementa estas funções e aplica de novo em
 * toda escrita. Ver PORT.md §10.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import type {
  ActionPlan,
  ActionPlanActivity,
  ActionPlanChange,
  ActionPlanDraft,
  ActionPlanDraftErrors,
  ActionPlanPermissions,
  ActionPlanStatus,
  ActionPlanViewer,
  PlanPerson,
} from '../types';
import { formatIsoDate, normalizeSearchText, slugForFile } from './format';

export const ACTION_PLAN_NAME_MAX_LENGTH = 255;
export const ACTION_PLAN_ACTIVITY_MAX_LENGTH = 255;

export const ACTION_PLAN_STATUS_LABELS: Record<ActionPlanStatus, string> = {
  'to-start': 'A iniciar',
  'in-progress': 'Em andamento',
  late: 'Atrasado',
  done: 'Concluído',
};

/** Ordem da coluna Status e do filtro de status · a mesma numeração do Smartleader atual (0 a 3). */
export const ACTION_PLAN_STATUSES: readonly ActionPlanStatus[] = ['to-start', 'in-progress', 'late', 'done'];

export function isActionPlanStatus(value: string): value is ActionPlanStatus {
  return ACTION_PLAN_STATUSES.some((status) => status === value);
}

/** Quem cria plano · como hoje, Admin e Líder. O colaborador só é responsável. */
export function canCreateActionPlan(profile: ProfileRole): boolean {
  return profile === 'admin' || profile === 'leader';
}

/** O plano fecha quando TODAS as atividades chegam a 100% · plano sem atividade não fecha. */
export function isActionPlanComplete(activities: readonly ActionPlanActivity[]): boolean {
  return activities.length > 0 && activities.every((activity) => activity.progress >= 100);
}

/**
 * Status do plano. Diferente do Smartleader atual, o início vem da data e não do
 * primeiro check: um plano parado depois da data de início aparece "Em andamento"
 * (e "Atrasado" depois do fim), em vez de "A iniciar". Desmarcar uma atividade de
 * um plano concluído o reabre (no legado, `done` nunca voltava pra `false`).
 *
 * `today` é a data civil de quem consulta, `YYYY-MM-DD` · comparação por texto.
 */
export function resolveActionPlanStatus(
  plan: Pick<ActionPlan, 'activities' | 'startsAt' | 'endsAt'>,
  today: string,
): ActionPlanStatus {
  if (isActionPlanComplete(plan.activities)) return 'done';
  if (today > plan.endsAt) return 'late';
  if (today >= plan.startsAt) return 'in-progress';
  return 'to-start';
}

/**
 * Plano aberto cujo responsável saiu da empresa · a tabela destaca a linha pra quem
 * criou ou administra transferir. Concluído e excluído não entram (Victor, 13/10/2026).
 */
export function needsNewResponsible(plan: ActionPlan, isPersonActive: (personId: string) => boolean): boolean {
  return plan.deletedAt === null && !isActionPlanComplete(plan.activities) && !isPersonActive(plan.responsibleId);
}

/** Andamento do plano · média do progresso das atividades, inteiro. */
export function actionPlanProgress(activities: readonly ActionPlanActivity[]): number {
  if (activities.length === 0) return 0;
  const total = activities.reduce((sum, activity) => sum + activity.progress, 0);
  return Math.round(total / activities.length);
}

const NO_PERMISSIONS: Omit<ActionPlanPermissions, 'relation'> = {
  canView: false,
  canEdit: false,
  canUpdateProgress: false,
  canChangeResponsible: false,
  canChangeSettings: false,
  canDelete: false,
  canDuplicate: false,
};

/**
 * Quem pode o quê num plano (decisões do Victor em 13 e 14/10/2026):
 * - **criador** (Admin ou Líder) · tudo: editar, atualizar o andamento, transferir,
 *   mexer nas configurações e excluir;
 * - **Admin** que não criou · vê todos os planos da pesquisa, transfere o responsável
 *   e exclui qualquer plano, mas não edita, não mexe no andamento nem nas
 *   configurações (14/10). Não existe troca de criador;
 * - **responsável** · vê o plano em leitura e atualiza o andamento das atividades;
 *   com a chave "Responsável pode editar o plano" ligada, edita também (pelo link
 *   do aviso do modal), mas não transfere, não mexe nas configurações (notificações e a chave) e não exclui;
 * - **Líder do responsável** (o responsável é da equipe dele) · vê o plano e o
 *   histórico em leitura e pode duplicar; não edita, não mexe no andamento, não
 *   transfere e não exclui (Victor, 14/10/2026);
 * - **Líder** sem nenhum desses vínculos · não vê o plano.
 *
 * Plano concluído: ninguém edita nem transfere; andamento, duplicar e excluir seguem.
 * Plano excluído: só o Admin vê, em leitura, pelo filtro "Planos excluídos".
 */
export function resolveActionPlanPermissions(plan: ActionPlan, viewer: ActionPlanViewer): ActionPlanPermissions {
  const isCreator = plan.creatorId === viewer.userId;
  const isResponsible = plan.responsibleId === viewer.userId;
  const isAdmin = viewer.profile === 'admin';
  const leadsResponsible = viewer.profile === 'leader' && viewer.teamMemberIds.includes(plan.responsibleId);
  const relation = isCreator
    ? 'creator'
    : isAdmin
      ? 'admin'
      : isResponsible
        ? 'responsible'
        : leadsResponsible
          ? 'leader'
          : 'none';

  if (plan.deletedAt !== null) return { ...NO_PERMISSIONS, relation, canView: isAdmin };
  if (relation === 'none') return { ...NO_PERMISSIONS, relation };

  /* Plano concluído não se edita nem se transfere (Victor, 13/10/2026). O andamento
     segue liberado: desmarcar uma atividade reabre o plano, e aí a edição volta. */
  const open = !isActionPlanComplete(plan.activities);
  /* Admin ou Líder que criou o plano · o Admin que não criou só vê, transfere e
     exclui (Victor, 14/10/2026). */
  const manages = isCreator || isAdmin;
  return {
    relation,
    canView: true,
    /* Edita só quem criou, mais o responsável com a chave ligada (Victor, 14/10/2026). */
    canEdit: open && (isCreator || (isResponsible && plan.responsibleCanEdit)),
    canUpdateProgress: isCreator || isResponsible,
    canChangeResponsible: open && manages,
    canChangeSettings: open && isCreator,
    /* Excluir: criador e Admin, em qualquer status (Victor, 13/10/2026: todo plano tem
       "Excluir" no kebab do Admin). O responsável que não criou não exclui, nem Líder. */
    canDelete: manages,
    canDuplicate: canCreateActionPlan(viewer.profile),
  };
}

/**
 * Quem pode ser responsável, pra quem está escolhendo · regra que já existe no
 * Smartleader atual: Admin escolhe qualquer pessoa; Líder escolhe a si mesmo e a
 * própria equipe. Desligado nunca entra.
 */
export function assignableResponsibles(chooser: ActionPlanViewer, people: readonly PlanPerson[]): PlanPerson[] {
  if (chooser.profile === 'admin') return people.filter((person) => person.active);
  if (chooser.profile === 'leader') {
    return people.filter(
      (person) => person.active && (person.id === chooser.userId || person.leaderId === chooser.userId),
    );
  }
  return [];
}


export function emptyActionPlanDraft(): ActionPlanDraft {
  return {
    name: '',
    startsAt: null,
    endsAt: null,
    responsibleId: null,
    activities: [],
    observations: '',
    notificationsEnabled: true,
    responsibleCanEdit: false,
  };
}

export function draftFromActionPlan(plan: ActionPlan): ActionPlanDraft {
  return {
    name: plan.name,
    startsAt: plan.startsAt,
    endsAt: plan.endsAt,
    responsibleId: plan.responsibleId,
    activities: plan.activities.map((activity) => ({ ...activity })),
    observations: plan.observations,
    notificationsEnabled: plan.notificationsEnabled,
    responsibleCanEdit: plan.responsibleCanEdit,
  };
}

/**
 * O formulário tem mudança não salva? Compara campo a campo com o ponto de partida
 * (o plano salvo, ou o rascunho inicial do "Novo plano"/"Duplicar"). Decide o aviso
 * de "alterações não salvas" ao sair da edição (Victor, 13/10/2026).
 */
export function isActionPlanDraftDirty(start: ActionPlanDraft, current: ActionPlanDraft): boolean {
  if (
    start.name !== current.name ||
    start.startsAt !== current.startsAt ||
    start.endsAt !== current.endsAt ||
    start.responsibleId !== current.responsibleId ||
    start.observations !== current.observations ||
    start.notificationsEnabled !== current.notificationsEnabled ||
    start.responsibleCanEdit !== current.responsibleCanEdit ||
    start.activities.length !== current.activities.length
  ) {
    return true;
  }
  return start.activities.some((activity, index) => {
    const other = current.activities[index];
    return other.id !== activity.id || other.name !== activity.name || other.progress !== activity.progress;
  });
}

/**
 * Duplicar = um plano NOVO a partir deste: nome com "(cópia)", mesmas atividades
 * com o andamento zerado e sem datas (o período do original quase nunca serve).
 * Quem salva a cópia vira o criador. O original não muda.
 */
export function duplicateActionPlanDraft(plan: ActionPlan): ActionPlanDraft {
  return {
    ...draftFromActionPlan(plan),
    name: `${plan.name} (cópia)`.slice(0, ACTION_PLAN_NAME_MAX_LENGTH),
    startsAt: null,
    endsAt: null,
    activities: plan.activities.map((activity) => ({ ...activity, progress: 0 })),
  };
}

export interface ActionPlanDraftContext {
  /** Plano novo exige início a partir de hoje · editar um plano em curso não. */
  isNew: boolean;
  today: string;
}

/** Erros do formulário · vazio = pode salvar. Mesmos limites do Smartleader atual. */
export function validateActionPlanDraft(draft: ActionPlanDraft, context: ActionPlanDraftContext): ActionPlanDraftErrors {
  const errors: ActionPlanDraftErrors = {};
  const name = draft.name.trim();
  if (name === '') errors.name = 'Dê um nome ao plano.';
  else if (name.length > ACTION_PLAN_NAME_MAX_LENGTH) {
    errors.name = `O nome pode ter no máximo ${ACTION_PLAN_NAME_MAX_LENGTH} caracteres.`;
  }

  if (!draft.startsAt) errors.startsAt = 'Escolha a data de início.';
  else if (context.isNew && draft.startsAt < context.today) {
    errors.startsAt = 'A data de início não pode ficar no passado.';
  }

  if (!draft.endsAt) errors.endsAt = 'Escolha a data de fim.';
  else if (draft.startsAt && draft.endsAt < draft.startsAt) {
    errors.endsAt = 'A data de fim precisa ser igual ou depois da data de início.';
  }

  if (!draft.responsibleId) errors.responsibleId = 'Escolha o responsável pelo plano.';

  if (draft.activities.length === 0) errors.activities = 'Adicione pelo menos uma atividade.';
  else if (draft.activities.some((activity) => activity.name.trim() === '')) {
    errors.activities = 'Toda atividade precisa de um nome.';
  }
  return errors;
}

export function hasDraftErrors(errors: ActionPlanDraftErrors): boolean {
  return Object.keys(errors).length > 0;
}

/** Rascunho já validado · os campos obrigatórios existem. */
export interface CompleteActionPlanDraft extends Omit<ActionPlanDraft, 'startsAt' | 'endsAt' | 'responsibleId'> {
  startsAt: string;
  endsAt: string;
  responsibleId: string;
}

export function completeActionPlanDraft(draft: ActionPlanDraft): CompleteActionPlanDraft | null {
  const { startsAt, endsAt, responsibleId } = draft;
  if (!startsAt || !endsAt || !responsibleId) return null;
  return {
    ...draft,
    name: draft.name.trim(),
    observations: draft.observations.trim(),
    activities: draft.activities.map((activity) => ({ ...activity, name: activity.name.trim() })),
    startsAt,
    endsAt,
    responsibleId,
  };
}

function completionChange(
  before: readonly ActionPlanActivity[],
  after: readonly ActionPlanActivity[],
): ActionPlanChange[] {
  const wasDone = isActionPlanComplete(before);
  const isDone = isActionPlanComplete(after);
  if (!wasDone && isDone) return [{ kind: 'completed' }];
  if (wasDone && !isDone) return [{ kind: 'reopened' }];
  return [];
}

function activityChanges(
  before: readonly ActionPlanActivity[],
  after: readonly ActionPlanActivity[],
): ActionPlanChange[] {
  const changes: ActionPlanChange[] = [];
  const afterById = new Map(after.map((activity) => [activity.id, activity]));
  const beforeIds = new Set(before.map((activity) => activity.id));

  for (const previous of before) {
    const next = afterById.get(previous.id);
    if (!next) {
      changes.push({ kind: 'activity-removed', activityName: previous.name });
      continue;
    }
    if (next.name !== previous.name) {
      changes.push({ kind: 'activity-renamed', from: previous.name, to: next.name });
    }
    if (next.progress !== previous.progress) {
      changes.push({ kind: 'activity-progress', activityName: next.name, from: previous.progress, to: next.progress });
    }
  }
  for (const next of after) {
    if (!beforeIds.has(next.id)) changes.push({ kind: 'activity-added', activityName: next.name });
  }
  return changes;
}

/**
 * Tudo o que uma edição mudou, campo a campo · cada item vira uma linha do
 * histórico. Salvar sem mudar nada não gera linha nenhuma.
 */
export function diffActionPlan(before: ActionPlan, after: CompleteActionPlanDraft): ActionPlanChange[] {
  const changes: ActionPlanChange[] = [];
  if (after.name !== before.name) changes.push({ kind: 'renamed', from: before.name, to: after.name });
  if (after.startsAt !== before.startsAt || after.endsAt !== before.endsAt) {
    changes.push({
      kind: 'period-changed',
      from: { startsAt: before.startsAt, endsAt: before.endsAt },
      to: { startsAt: after.startsAt, endsAt: after.endsAt },
    });
  }
  if (after.responsibleId !== before.responsibleId) {
    changes.push({ kind: 'responsible-changed', fromId: before.responsibleId, toId: after.responsibleId });
  }
  if (after.observations !== before.observations) changes.push({ kind: 'observations-changed' });
  if (after.notificationsEnabled !== before.notificationsEnabled) {
    changes.push({ kind: 'notifications-changed', enabled: after.notificationsEnabled });
  }
  if (after.responsibleCanEdit !== before.responsibleCanEdit) {
    changes.push({ kind: 'responsible-edit-changed', enabled: after.responsibleCanEdit });
  }
  changes.push(...activityChanges(before.activities, after.activities));
  changes.push(...completionChange(before.activities, after.activities));
  return changes;
}

/**
 * Edição que quem pede pode fazer · o responsável com a chave ligada edita, mas o
 * responsável e as configurações (notificações e a chave) continuam com o criador.
 * A tela esconde e trava esses campos; o servidor recusa se chegarem mudados.
 */
export function isEditAllowed(
  before: ActionPlan,
  after: CompleteActionPlanDraft,
  permissions: ActionPlanPermissions,
): boolean {
  if (!permissions.canEdit) return false;
  if (after.responsibleId !== before.responsibleId && !permissions.canChangeResponsible) return false;
  const settingsChanged =
    after.responsibleCanEdit !== before.responsibleCanEdit || after.notificationsEnabled !== before.notificationsEnabled;
  if (settingsChanged && !permissions.canChangeSettings) return false;
  return true;
}

/** Check ou % de UMA atividade · o que o responsável faz no modo leitura. */
export function progressChanges(
  activities: readonly ActionPlanActivity[],
  activityId: string,
  progress: number,
): { activities: ActionPlanActivity[]; changes: ActionPlanChange[] } {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));
  const next = activities.map((activity) => (activity.id === activityId ? { ...activity, progress: clamped } : activity));
  return { activities: next, changes: [...activityChanges(activities, next), ...completionChange(activities, next)] };
}

/**
 * Coluna "Prazo" da tabela de planos (revisão do Bruno no #102, 21/10/2026: início e
 * entrega numa coluna só pra a tabela caber a 1200px). Mesmo ano = "09/09 a
 * 09/10/2026"; anos diferentes = as duas datas inteiras.
 */
export function formatActionPlanPeriod(startsAt: string, endsAt: string): string {
  const end = formatIsoDate(endsAt);
  if (startsAt.slice(0, 4) !== endsAt.slice(0, 4)) return `${formatIsoDate(startsAt)} a ${end}`;
  return `${formatIsoDate(startsAt).slice(0, 5)} a ${end}`;
}

/** "04" · a contagem de atividades com dois dígitos, como no Smartleader atual. */
export function formatActivityCount(count: number): string {
  return String(count).padStart(2, '0');
}

/* ---------------------------------------------------------------- lista ---- */

/*
 * Filtros por coluna (Victor, 14/10/2026) · ficam na barra da tabela, um campo por
 * coluna, pra todos os perfis. Lista vazia = sem filtro naquela coluna.
 */
export interface ActionPlanListFilters {
  query: string;
  /** Vazio = todos os responsáveis. */
  responsibleIds: string[];
  /** Vazio = todos os criadores. */
  creatorIds: string[];
  /** Vazio = todos os status · vale sobre o status calculado no dia. */
  statuses: ActionPlanStatus[];
  /** Só o Admin liga · troca a tabela pelos planos excluídos (só eles). */
  showDeleted: boolean;
}

export const EMPTY_ACTION_PLAN_FILTERS: ActionPlanListFilters = {
  query: '',
  responsibleIds: [],
  creatorIds: [],
  statuses: [],
  showDeleted: false,
};

export function hasActionPlanFilters(filters: ActionPlanListFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.responsibleIds.length > 0 ||
    filters.creatorIds.length > 0 ||
    filters.statuses.length > 0
  );
}

/**
 * Quantos filtros do painel estão ativos · o número no botão "Filtros". Cada
 * coluna conta uma vez; "Planos excluídos" conta como um (e anula o de status).
 */
export function countActiveActionPlanFilters(filters: ActionPlanListFilters): number {
  return [
    filters.responsibleIds.length > 0,
    filters.creatorIds.length > 0,
    !filters.showDeleted && filters.statuses.length > 0,
    filters.showDeleted,
  ].filter(Boolean).length;
}

/** O filtro de uma coluna aceita o valor? Lista vazia aceita tudo. */
function matchesFacet<T>(selected: readonly T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value);
}

/**
 * O que a tabela da pesquisa mostra pra quem olha: só os planos que a pessoa pode
 * ver (Admin = todos; Líder = os que criou ou de que é responsável), filtrados.
 */
export function filterActionPlans(
  plans: readonly ActionPlan[],
  viewer: ActionPlanViewer,
  filters: ActionPlanListFilters,
  today: string,
): ActionPlan[] {
  const query = normalizeSearchText(filters.query);
  return plans.filter((plan) => {
    /* "Planos excluídos" (painel de filtros) troca a lista: ligado, só os excluídos; desligado, só os ativos (Victor, 13/10/2026). */
    if ((plan.deletedAt !== null) !== filters.showDeleted) return false;
    if (!resolveActionPlanPermissions(plan, viewer).canView) return false;
    if (!matchesFacet(filters.responsibleIds, plan.responsibleId)) return false;
    if (!matchesFacet(filters.creatorIds, plan.creatorId)) return false;
    /* Na lista de excluídos todo plano é "Excluído" · o filtro de status não se aplica. */
    if (!filters.showDeleted && !matchesFacet(filters.statuses, resolveActionPlanStatus(plan, today))) return false;
    return query === '' || normalizeSearchText(plan.name).includes(query);
  });
}

/** "Meus planos de ação" · os planos ativos em que a pessoa é a responsável, de qualquer pesquisa. */
export function myActionPlans(plans: readonly ActionPlan[], viewer: ActionPlanViewer): ActionPlan[] {
  return plans.filter((plan) => plan.deletedAt === null && plan.responsibleId === viewer.userId);
}

/** Filtros de "Meus planos de ação" · por coluna, como na tabela da pesquisa (14/10/2026). */
export interface MyActionPlansFilters {
  /** Busca no nome do plano e no nome da pesquisa. */
  query: string;
  surveyIds: string[];
  creatorIds: string[];
  statuses: ActionPlanStatus[];
}

export const EMPTY_MY_ACTION_PLANS_FILTERS: MyActionPlansFilters = {
  query: '',
  surveyIds: [],
  creatorIds: [],
  statuses: [],
};

export function hasMyActionPlansFilters(filters: MyActionPlansFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.surveyIds.length > 0 ||
    filters.creatorIds.length > 0 ||
    filters.statuses.length > 0
  );
}

export function filterMyActionPlans(
  plans: readonly ActionPlan[],
  viewer: ActionPlanViewer,
  filters: MyActionPlansFilters,
  context: { today: string; surveyNameOf: (surveyId: string) => string },
): ActionPlan[] {
  const query = normalizeSearchText(filters.query);
  return myActionPlans(plans, viewer).filter(
    (plan) =>
      matchesFacet(filters.surveyIds, plan.surveyId) &&
      matchesFacet(filters.creatorIds, plan.creatorId) &&
      matchesFacet(filters.statuses, resolveActionPlanStatus(plan, context.today)) &&
      (query === '' ||
        normalizeSearchText(plan.name).includes(query) ||
        normalizeSearchText(context.surveyNameOf(plan.surveyId)).includes(query)),
  );
}

/** Pendentes primeiro (atrasados, em andamento, a iniciar), concluídos no fim; dentro, pelo prazo. */
const PENDING_FIRST: Record<ActionPlanStatus, number> = { late: 0, 'in-progress': 1, 'to-start': 2, done: 3 };

/** Ordem de "Meus planos de ação" sem cabeçalho escolhido · o que pede ação vem antes. */
export function sortMyActionPlansDefault(plans: readonly ActionPlan[], today: string): ActionPlan[] {
  return [...plans].sort(
    (a, b) =>
      PENDING_FIRST[resolveActionPlanStatus(a, today)] - PENDING_FIRST[resolveActionPlanStatus(b, today)] ||
      a.endsAt.localeCompare(b.endsAt) ||
      a.name.localeCompare(b.name, 'pt-BR'),
  );
}

/** Fração de atividades em 100% · a barra de "Meus planos de ação" ordena por ela. */
function completedShare(plan: ActionPlan): number {
  if (plan.activities.length === 0) return 0;
  return plan.activities.filter((activity) => activity.progress >= 100).length / plan.activities.length;
}

/**
 * `activities` = quantidade de atividades (a coluna da tabela da pesquisa mostra o
 * número) · `completion` = fração concluída (a barra de "Meus planos de ação").
 */
export type ActionPlanSortKey =
  | 'name'
  | 'responsible'
  | 'creator'
  | 'activities'
  | 'completion'
  | 'startsAt'
  | 'endsAt'
  | 'status';

export interface ActionPlanSort {
  key: ActionPlanSortKey;
  direction: 'asc' | 'desc';
}

export const DEFAULT_ACTION_PLAN_SORT: ActionPlanSort = { key: 'name', direction: 'asc' };

export function sortActionPlans(
  plans: readonly ActionPlan[],
  sort: ActionPlanSort,
  context: { today: string; nameOf: (personId: string) => string },
): ActionPlan[] {
  const value = (plan: ActionPlan): string | number => {
    switch (sort.key) {
      case 'name':
        return normalizeSearchText(plan.name);
      case 'responsible':
        return normalizeSearchText(context.nameOf(plan.responsibleId));
      case 'creator':
        return normalizeSearchText(context.nameOf(plan.creatorId));
      case 'activities':
        return plan.activities.length;
      case 'completion':
        return completedShare(plan);
      case 'startsAt':
        return plan.startsAt;
      case 'endsAt':
        return plan.endsAt;
      case 'status':
        return ACTION_PLAN_STATUSES.indexOf(resolveActionPlanStatus(plan, context.today));
    }
  };
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...plans].sort((a, b) => {
    const left = value(a);
    const right = value(b);
    if (left === right) return a.name.localeCompare(b.name, 'pt-BR');
    return (left < right ? -1 : 1) * factor;
  });
}

/* -------------------------------------------------------------- export ---- */

export type ActionPlanExportCell = string | number | null;

export const ACTION_PLAN_EXPORT_SHEET_NAME = 'Planos de ação';

/**
 * "Exportar relatório" · uma linha por atividade, como o CSV do Smartleader atual,
 * mas só com os planos que quem exporta pode ver (o legado exportava todos). Plano
 * excluído entra só se estiver na tela (filtro do Admin), marcado na coluna Status.
 */
export function buildActionPlanExportRows(
  plans: readonly ActionPlan[],
  context: { today: string; nameOf: (personId: string) => string },
): ActionPlanExportCell[][] {
  const header = ['Plano', 'Responsável', 'Criado por', 'Atividade', 'Progresso (%)', 'Início', 'Entrega', 'Status'];
  const rows = plans.flatMap((plan) => {
    const status = plan.deletedAt !== null ? 'Excluído' : ACTION_PLAN_STATUS_LABELS[resolveActionPlanStatus(plan, context.today)];
    return plan.activities.map((activity): ActionPlanExportCell[] => [
      plan.name,
      context.nameOf(plan.responsibleId),
      context.nameOf(plan.creatorId),
      activity.name,
      activity.progress,
      formatIsoDate(plan.startsAt),
      formatIsoDate(plan.endsAt),
      status,
    ]);
  });
  return [header, ...rows];
}

export function actionPlanExportFileName(surveyName: string): string {
  return `planos-de-acao-${slugForFile(surveyName)}.xlsx`;
}
