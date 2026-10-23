/**
 * Store mock dos planos de ação · DESCARTA no port.
 *
 * Faz o papel do backend: guarda os planos, carimba quem fez e quando em cada linha
 * do histórico e recusa o que as regras de `rules/action-plan.ts` não permitem (as
 * mesmas funções que a tela usa pra esconder e travar).
 *
 * Quem está logado depende do perfil da barra de dev:
 * - Admin = Mariana Lopes · edita os que criou, vê os outros em leitura, transfere e exclui qualquer um;
 * - Líder = Carlos Mendes · vê os planos que criou, de que é responsável e os da equipe (Beto, Ana e Luiza);
 * - Colaborador = Beto Rocha · responsável por planos, entra por "Meus planos de ação".
 *
 * Cenários na pesquisa `enps-2026`: plano transferido de quem saiu da empresa (Ana
 * → Beto, com o histórico dela), criador = responsável, responsável com a chave de
 * edição, responsável desligada com o plano em curso (linha destacada), Líder
 * responsável em leitura, plano atrasado, plano a iniciar que o Líder
 * não vê, criador desligado (ninguém mais edita · o Admin transfere ou exclui) e
 * plano excluído (só o Admin vê).
 *
 * As datas são relativas a hoje, pra os status continuarem fazendo sentido.
 */
import { useSyncExternalStore } from 'react';
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import {
  assignableResponsibles,
  canCreateActionPlan,
  completeActionPlanDraft,
  diffActionPlan,
  hasDraftErrors,
  isEditAllowed,
  progressChanges,
  resolveActionPlanPermissions,
  toIsoDate,
  validateActionPlanDraft,
} from '../rules';
import type {
  ActionPlan,
  ActionPlanChange,
  ActionPlanDraft,
  ActionPlanEvent,
  ActionPlanMutationResult,
  ActionPlanPermissions,
  ActionPlanViewer,
  PlanPerson,
} from '../types';

export const ACTION_PLAN_PEOPLE: readonly PlanPerson[] = [
  { id: 'u-mariana', name: 'Mariana Lopes', jobTitle: 'Gerente de Pessoas', profile: 'admin', leaderId: null, active: true },
  { id: 'u-carlos', name: 'Carlos Mendes', jobTitle: 'Coordenador de Customer Success', profile: 'leader', leaderId: null, active: true },
  { id: 'u-juliana', name: 'Juliana Costa', jobTitle: 'Gerente de Tecnologia', profile: 'leader', leaderId: null, active: true },
  { id: 'u-paulo', name: 'Paulo Henrique Dias', jobTitle: 'Gerente de Operações', profile: 'leader', leaderId: null, active: false },
  { id: 'u-beto', name: 'Beto Rocha', jobTitle: 'Analista de Customer Success', profile: 'collaborator', leaderId: 'u-carlos', active: true },
  { id: 'u-ana', name: 'Ana Paula Souza', jobTitle: 'Analista de Customer Success', profile: 'collaborator', leaderId: 'u-carlos', active: false },
  { id: 'u-luiza', name: 'Luiza Martins', jobTitle: 'Analista de Customer Success', profile: 'collaborator', leaderId: 'u-carlos', active: true },
  { id: 'u-rafael', name: 'Rafael Lima', jobTitle: 'Desenvolvedor Pleno', profile: 'collaborator', leaderId: 'u-juliana', active: true },
  { id: 'u-fernanda', name: 'Fernanda Alves', jobTitle: 'Analista de Operações', profile: 'collaborator', leaderId: 'u-paulo', active: true },
];

const PEOPLE_BY_ID = new Map(ACTION_PLAN_PEOPLE.map((person) => [person.id, person]));

export function findPlanPerson(personId: string): PlanPerson | undefined {
  return PEOPLE_BY_ID.get(personId);
}

export function planPersonName(personId: string): string {
  return PEOPLE_BY_ID.get(personId)?.name ?? 'Pessoa removida';
}

const VIEWER_BY_PROFILE: Partial<Record<ProfileRole, string>> = {
  admin: 'u-mariana',
  leader: 'u-carlos',
  collaborator: 'u-beto',
};

/** A pessoa logada no protótipo · `null` no Super Admin, que não é usuário da conta. */
export function actionPlanViewerFor(profile: ProfileRole): ActionPlanViewer | null {
  const userId = VIEWER_BY_PROFILE[profile];
  if (!userId) return null;
  /* Liderados diretos, inclusive desligados · no produto, a hierarquia da conta
     (indireta só com a flag que já existe pra escolher o responsável). */
  const teamMemberIds = ACTION_PLAN_PEOPLE.filter((person) => person.leaderId === userId).map((person) => person.id);
  return { userId, profile, teamMemberIds };
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

/* ---------------------------------------------------------------- seed ----- */

function dayOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function at(days: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

let eventCounter = 0;

function event(when: string, actorId: string, change: ActionPlanChange): ActionPlanEvent {
  eventCounter += 1;
  return { ...change, id: `ape-${eventCounter}`, at: when, actorId };
}

const SEED: ActionPlan[] = [
  {
    id: 'ap-happiness',
    surveyId: 'enps-2026',
    name: 'Melhorar o score de felicidade em 3 meses',
    startsAt: dayOffset(-20),
    endsAt: dayOffset(40),
    creatorId: 'u-mariana',
    responsibleId: 'u-beto',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: 'Priorizar os temas de carga de trabalho e reconhecimento, os mais citados nos comentários.',
    activities: [
      { id: 'act-h1', name: 'Mapear os pontos mais citados nos comentários', progress: 100 },
      { id: 'act-h2', name: 'Rodar conversas de escuta com o time', progress: 40 },
      { id: 'act-h3', name: 'Revisar a política de folgas', progress: 0 },
      { id: 'act-h4', name: 'Apresentar o plano para a liderança', progress: 0 },
    ],
    deletedAt: null,
    history: [
      event(at(-25, 10, 12), 'u-mariana', { kind: 'created' }),
      event(at(-18, 9, 40), 'u-ana', { kind: 'activity-progress', activityName: 'Mapear os pontos mais citados nos comentários', from: 0, to: 60 }),
      event(at(-15, 16, 5), 'u-ana', { kind: 'activity-progress', activityName: 'Mapear os pontos mais citados nos comentários', from: 60, to: 100 }),
      event(at(-12, 11, 20), 'u-ana', { kind: 'activity-progress', activityName: 'Rodar conversas de escuta com o time', from: 0, to: 20 }),
      event(at(-5, 8, 55), 'u-mariana', { kind: 'responsible-changed', fromId: 'u-ana', toId: 'u-beto' }),
      event(at(-2, 15, 30), 'u-beto', { kind: 'activity-progress', activityName: 'Rodar conversas de escuta com o time', from: 20, to: 40 }),
    ],
  },
  {
    id: 'ap-feedback-rituals',
    surveyId: 'enps-2026',
    name: 'Rituais de feedback no time de CS',
    startsAt: dayOffset(-10),
    endsAt: dayOffset(50),
    creatorId: 'u-carlos',
    responsibleId: 'u-carlos',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [
      { id: 'act-f1', name: 'Definir a cadência dos 1:1', progress: 100 },
      { id: 'act-f2', name: 'Treinar o time no modelo de feedback', progress: 50 },
      { id: 'act-f3', name: 'Avaliar os rituais com o time', progress: 0 },
    ],
    deletedAt: null,
    history: [
      event(at(-12, 14, 0), 'u-carlos', { kind: 'created' }),
      event(at(-6, 10, 30), 'u-carlos', { kind: 'activity-progress', activityName: 'Definir a cadência dos 1:1', from: 0, to: 100 }),
      event(at(-1, 17, 10), 'u-carlos', { kind: 'activity-progress', activityName: 'Treinar o time no modelo de feedback', from: 0, to: 50 }),
    ],
  },
  {
    id: 'ap-onboarding-cs',
    surveyId: 'enps-2026',
    name: 'Melhorar a integração de novos analistas de CS',
    startsAt: dayOffset(-3),
    endsAt: dayOffset(60),
    creatorId: 'u-carlos',
    responsibleId: 'u-beto',
    responsibleCanEdit: true,
    notificationsEnabled: true,
    observations: 'Beto conduz com autonomia. Pode ajustar atividades e prazos conforme o time responder.',
    activities: [
      { id: 'act-o1', name: 'Revisar o roteiro da primeira semana', progress: 0 },
      { id: 'act-o2', name: 'Montar a lista de acessos por cargo', progress: 0 },
      { id: 'act-o3', name: 'Escolher um padrinho para cada novo analista', progress: 0 },
    ],
    deletedAt: null,
    history: [event(at(-4, 9, 15), 'u-carlos', { kind: 'created' })],
  },
  {
    /* Responsável desligada com o plano em curso · a linha fica destacada na tabela. */
    id: 'ap-cs-product',
    surveyId: 'enps-2026',
    name: 'Reduzir o retrabalho entre CS e Produto',
    startsAt: dayOffset(-35),
    endsAt: dayOffset(25),
    creatorId: 'u-carlos',
    responsibleId: 'u-ana',
    responsibleCanEdit: true,
    notificationsEnabled: true,
    observations: '',
    activities: [
      { id: 'act-p1', name: 'Mapear os pedidos que voltam do Produto', progress: 100 },
      { id: 'act-p2', name: 'Combinar um ritual quinzenal com o Produto', progress: 50 },
      { id: 'act-p3', name: 'Medir o retrabalho no fim do trimestre', progress: 0 },
    ],
    deletedAt: null,
    history: [
      event(at(-36, 9, 30), 'u-carlos', { kind: 'created' }),
      event(at(-28, 14, 10), 'u-ana', { kind: 'activity-progress', activityName: 'Mapear os pedidos que voltam do Produto', from: 0, to: 100 }),
      event(at(-20, 11, 45), 'u-ana', { kind: 'activity-progress', activityName: 'Combinar um ritual quinzenal com o Produto', from: 0, to: 50 }),
    ],
  },
  {
    id: 'ap-recognition',
    surveyId: 'enps-2026',
    name: 'Plano de reconhecimento trimestral',
    startsAt: dayOffset(-60),
    endsAt: dayOffset(-2),
    creatorId: 'u-mariana',
    responsibleId: 'u-carlos',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [
      { id: 'act-r1', name: 'Definir os critérios de reconhecimento', progress: 100 },
      { id: 'act-r2', name: 'Escolher o formato do reconhecimento', progress: 100 },
      { id: 'act-r3', name: 'Fazer a primeira rodada de reconhecimento', progress: 30 },
    ],
    deletedAt: null,
    history: [
      event(at(-62, 11, 0), 'u-mariana', { kind: 'created' }),
      event(at(-40, 15, 45), 'u-carlos', { kind: 'activity-progress', activityName: 'Definir os critérios de reconhecimento', from: 0, to: 100 }),
      event(at(-21, 9, 5), 'u-carlos', { kind: 'activity-progress', activityName: 'Escolher o formato do reconhecimento', from: 0, to: 100 }),
      event(at(-7, 16, 20), 'u-carlos', { kind: 'activity-progress', activityName: 'Fazer a primeira rodada de reconhecimento', from: 0, to: 30 }),
    ],
  },
  {
    id: 'ap-tech-onboarding',
    surveyId: 'enps-2026',
    name: 'Trilha de integração para Tecnologia',
    startsAt: dayOffset(7),
    endsAt: dayOffset(60),
    creatorId: 'u-juliana',
    responsibleId: 'u-rafael',
    responsibleCanEdit: false,
    notificationsEnabled: false,
    observations: '',
    activities: [
      { id: 'act-t1', name: 'Mapear os conhecimentos de base por stack', progress: 0 },
      { id: 'act-t2', name: 'Gravar as aulas de ambiente local', progress: 0 },
    ],
    deletedAt: null,
    history: [event(at(-1, 13, 40), 'u-juliana', { kind: 'created' })],
  },
  {
    id: 'ap-results-comms',
    surveyId: 'enps-2026',
    name: 'Comunicar os resultados da pesquisa',
    startsAt: dayOffset(-40),
    endsAt: dayOffset(-10),
    creatorId: 'u-paulo',
    responsibleId: 'u-fernanda',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [
      { id: 'act-c1', name: 'Preparar o resumo dos resultados', progress: 100 },
      { id: 'act-c2', name: 'Apresentar em reunião geral', progress: 100 },
    ],
    deletedAt: null,
    history: [
      event(at(-41, 10, 0), 'u-paulo', { kind: 'created' }),
      event(at(-30, 11, 30), 'u-fernanda', { kind: 'activity-progress', activityName: 'Preparar o resumo dos resultados', from: 0, to: 100 }),
      event(at(-14, 18, 0), 'u-fernanda', { kind: 'activity-progress', activityName: 'Apresentar em reunião geral', from: 0, to: 100 }),
      event(at(-14, 18, 0), 'u-fernanda', { kind: 'completed' }),
    ],
  },
  {
    id: 'ap-ops-listening',
    surveyId: 'enps-2026',
    name: 'Rodada extra de escuta com Operações',
    startsAt: dayOffset(-8),
    endsAt: dayOffset(20),
    creatorId: 'u-mariana',
    responsibleId: 'u-fernanda',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [{ id: 'act-x1', name: 'Agendar as conversas', progress: 0 }],
    deletedAt: at(-4, 10, 50),
    history: [
      event(at(-9, 15, 0), 'u-mariana', { kind: 'created' }),
      event(at(-4, 10, 50), 'u-mariana', { kind: 'deleted' }),
    ],
  },
  {
    id: 'ap-leadership-talks',
    surveyId: 'enps-leadership',
    name: 'Rodas de conversa com a liderança',
    startsAt: dayOffset(3),
    endsAt: dayOffset(45),
    creatorId: 'u-mariana',
    responsibleId: 'u-beto',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [
      { id: 'act-l1', name: 'Levantar os temas com o time', progress: 0 },
      { id: 'act-l2', name: 'Organizar a primeira roda', progress: 0 },
    ],
    deletedAt: null,
    history: [event(at(-2, 9, 0), 'u-mariana', { kind: 'created' })],
  },
  {
    id: 'ap-welcome-kit',
    surveyId: 'enps-onboarding',
    name: 'Revisar o kit de boas-vindas',
    startsAt: dayOffset(-30),
    endsAt: dayOffset(-5),
    creatorId: 'u-carlos',
    responsibleId: 'u-beto',
    responsibleCanEdit: false,
    notificationsEnabled: true,
    observations: '',
    activities: [{ id: 'act-w1', name: 'Atualizar o guia do primeiro dia', progress: 100 }],
    deletedAt: null,
    history: [
      event(at(-31, 10, 0), 'u-carlos', { kind: 'created' }),
      event(at(-9, 14, 25), 'u-beto', { kind: 'activity-progress', activityName: 'Atualizar o guia do primeiro dia', from: 0, to: 100 }),
      event(at(-9, 14, 25), 'u-beto', { kind: 'completed' }),
    ],
  },
];

/* --------------------------------------------------------------- store ----- */

let plans: ActionPlan[] = SEED;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ActionPlan[] {
  return plans;
}

function commit(next: ActionPlan[]): void {
  plans = next;
  listeners.forEach((listener) => listener());
}

/** Todos os planos (de todas as pesquisas) · a tela filtra com as regras de visibilidade. */
export function useActionPlans(): readonly ActionPlan[] {
  return useSyncExternalStore(subscribe, getSnapshot);
}

let planCounter = 0;
let activityCounter = 0;

/** Id de atividade nova · a tela cria antes de salvar, o servidor trocaria pelo dele. */
export function newActivityId(): string {
  activityCounter += 1;
  return `act-new-${activityCounter}`;
}

function stamp(actorId: string, changes: readonly ActionPlanChange[]): ActionPlanEvent[] {
  const now = new Date().toISOString();
  return changes.map((change) => event(now, actorId, change));
}

function replacePlan(updated: ActionPlan): void {
  commit(plans.map((plan) => (plan.id === updated.id ? updated : plan)));
}

export type ActionPlanLookup =
  | { status: 'not-found' }
  | { status: 'denied' }
  | { status: 'ok'; plan: ActionPlan; permissions: ActionPlanPermissions };

/** "GET" de um plano · a mesma recusa da tabela vale pra quem chega pelo link do e-mail. */
export function lookupActionPlan(
  source: readonly ActionPlan[],
  planId: string,
  viewer: ActionPlanViewer,
): ActionPlanLookup {
  const plan = source.find((item) => item.id === planId);
  if (!plan) return { status: 'not-found' };
  const permissions = resolveActionPlanPermissions(plan, viewer);
  return permissions.canView ? { status: 'ok', plan, permissions } : { status: 'denied' };
}

function denied(): ActionPlanMutationResult {
  return { ok: false, reason: 'denied' };
}

interface CreateOptions {
  /** Nome do plano de origem quando é uma cópia · vira a 1ª linha do histórico. */
  duplicatedFrom?: string;
}

export function createActionPlan(
  surveyId: string,
  draft: ActionPlanDraft,
  viewer: ActionPlanViewer,
  options: CreateOptions = {},
): ActionPlanMutationResult {
  if (!canCreateActionPlan(viewer.profile)) return denied();
  const errors = validateActionPlanDraft(draft, { isNew: true, today: todayIso() });
  const complete = completeActionPlanDraft(draft);
  if (hasDraftErrors(errors) || !complete) return { ok: false, reason: 'invalid', errors };
  const allowed = assignableResponsibles(viewer, ACTION_PLAN_PEOPLE).some((person) => person.id === complete.responsibleId);
  if (!allowed) return denied();

  planCounter += 1;
  const id = `ap-new-${planCounter}`;
  const firstChange: ActionPlanChange = options.duplicatedFrom
    ? { kind: 'duplicated', sourcePlanName: options.duplicatedFrom }
    : { kind: 'created' };
  commit([
    ...plans,
    {
      ...complete,
      id,
      surveyId,
      creatorId: viewer.userId,
      deletedAt: null,
      history: stamp(viewer.userId, [firstChange]),
    },
  ]);
  return { ok: true, planId: id };
}

export function updateActionPlan(planId: string, draft: ActionPlanDraft, viewer: ActionPlanViewer): ActionPlanMutationResult {
  const found = lookupActionPlan(plans, planId, viewer);
  if (found.status === 'not-found') return { ok: false, reason: 'not-found' };
  if (found.status === 'denied') return denied();
  const { plan, permissions } = found;

  const errors = validateActionPlanDraft(draft, { isNew: false, today: todayIso() });
  const complete = completeActionPlanDraft(draft);
  if (hasDraftErrors(errors) || !complete) return { ok: false, reason: 'invalid', errors };
  if (!isEditAllowed(plan, complete, permissions)) return denied();
  if (complete.responsibleId !== plan.responsibleId) {
    const allowed = assignableResponsibles(viewer, ACTION_PLAN_PEOPLE).some((person) => person.id === complete.responsibleId);
    if (!allowed) return denied();
  }

  const changes = diffActionPlan(plan, complete);
  if (changes.length === 0) return { ok: true, planId };
  replacePlan({ ...plan, ...complete, history: [...plan.history, ...stamp(viewer.userId, changes)] });
  return { ok: true, planId };
}

/** Check ou % de uma atividade, salvo na hora · o que o responsável faz no modo leitura. */
export function updateActivityProgress(
  planId: string,
  activityId: string,
  progress: number,
  viewer: ActionPlanViewer,
): ActionPlanMutationResult {
  const found = lookupActionPlan(plans, planId, viewer);
  if (found.status === 'not-found') return { ok: false, reason: 'not-found' };
  if (found.status === 'denied' || !found.permissions.canUpdateProgress) return denied();
  const { plan } = found;

  const { activities, changes } = progressChanges(plan.activities, activityId, progress);
  if (changes.length === 0) return { ok: true, planId };
  replacePlan({ ...plan, activities, history: [...plan.history, ...stamp(viewer.userId, changes)] });
  return { ok: true, planId };
}

/** Exclusão lógica · o plano some da tabela e fica guardado com o histórico pro Admin. */
export function deleteActionPlan(planId: string, viewer: ActionPlanViewer): ActionPlanMutationResult {
  const found = lookupActionPlan(plans, planId, viewer);
  if (found.status === 'not-found') return { ok: false, reason: 'not-found' };
  if (found.status === 'denied' || !found.permissions.canDelete) return denied();
  const { plan } = found;
  const [deletion] = stamp(viewer.userId, [{ kind: 'deleted' }]);
  replacePlan({ ...plan, deletedAt: deletion.at, history: [...plan.history, deletion] });
  return { ok: true, planId };
}

export interface ActionPlanTransfer {
  responsibleId: string;
}

/**
 * Transferir o plano · troca só o responsável (criador e Admin). A chave
 * "Responsável pode editar o plano" é do plano e passa pro novo responsável; o
 * criador não muda. O histórico fica inteiro.
 */
export function transferActionPlan(
  planId: string,
  transfer: ActionPlanTransfer,
  viewer: ActionPlanViewer,
): ActionPlanMutationResult {
  const found = lookupActionPlan(plans, planId, viewer);
  if (found.status === 'not-found') return { ok: false, reason: 'not-found' };
  if (found.status === 'denied' || !found.permissions.canChangeResponsible) return denied();
  const { plan } = found;

  if (transfer.responsibleId === plan.responsibleId) return { ok: true, planId };
  const allowed = assignableResponsibles(viewer, ACTION_PLAN_PEOPLE).some((person) => person.id === transfer.responsibleId);
  if (!allowed) return denied();
  const changes: ActionPlanChange[] = [
    { kind: 'responsible-changed', fromId: plan.responsibleId, toId: transfer.responsibleId },
  ];
  replacePlan({
    ...plan,
    responsibleId: transfer.responsibleId,
    history: [...plan.history, ...stamp(viewer.userId, changes)],
  });
  return { ok: true, planId };
}
