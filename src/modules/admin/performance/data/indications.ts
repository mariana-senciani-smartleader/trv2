/**
 * Mock da Validação das Indicações · DESCARTA no port (vira a API). Um modelo só
 * de pessoas, relações e indicações, copiado para cada avaliação na primeira
 * abertura e guardado em memória do módulo (vale pela sessão, inclusive fechando
 * e abrindo a tela de novo).
 *
 * Os dois primeiros avaliados reproduzem o print do Smartleader atual; os outros
 * existem para mostrar cada caso da HU (card 86ajjhzty):
 * - Beyoncé → better stack: cruzamento por indicação já aceita (better stack
 *   indicou Beyoncé e foi aceito);
 * - Beyoncé ⇄ Bruce Wayne: os dois se indicaram, ambas pendentes;
 * - Diana → Peter Parker: cruzamento por hierarquia (Diana é líder do Peter);
 * - Diana → Tony Stark: só o aviso antigo, "já é avaliador";
 * - Diana → Natasha Romanoff: os dois avisos ao mesmo tempo;
 * - Clark → Lois Lane: relação de OUTRO ciclo, sem alerta;
 * - Clark: nenhum cruzamento, "Aceitar todos" segue sem confirmação.
 */
import type {
  CrossAcceptedEvent,
  CyclePerson,
  CycleRelation,
  Indication,
  IndicationStatus,
} from '../rules/indications';

/** Quem está validando no protótipo (carimbo "Validado em ... por"). */
export const CURRENT_VALIDATOR = 'Victor Stati';

export const CYCLE_PEOPLE: readonly CyclePerson[] = [
  { id: 'p-better', name: 'better stack', jobRole: 'Analista de RH', department: 'Administrativo', leaderId: 'p-diana', photo: '/assets/avatars/elijah-johnson.jpg' },
  { id: 'p-beyonce', name: 'Beyoncé Carter', jobRole: 'Administrador', department: 'Administrativo', leaderId: 'p-diana', photo: '/assets/avatars/ava-wright.jpg' },
  { id: 'p-bruce', name: 'Bruce Wayne', jobRole: 'Auditor Sr', department: 'Administrativo 2', leaderId: 'p-diana' },
  { id: 'p-aninha', name: 'Aninha', jobRole: 'Administrador', department: 'Admin', leaderId: 'p-diana' },
  { id: 'p-diana', name: 'Diana Prince', jobRole: 'Gerente de Operações', department: 'Operações', leaderId: null, photo: '/assets/avatars/mia-ward.jpg' },
  { id: 'p-peter', name: 'Peter Parker', jobRole: 'Analista de Operações', department: 'Operações', leaderId: 'p-diana' },
  { id: 'p-tony', name: 'Tony Stark', jobRole: 'Coordenador de Projetos', department: 'Operações', leaderId: null },
  { id: 'p-natasha', name: 'Natasha Romanoff', jobRole: 'Analista de Qualidade', department: 'Operações', leaderId: 'p-tony' },
  { id: 'p-clark', name: 'Clark Kent', jobRole: 'Analista Financeiro', department: 'Financeiro', leaderId: 'p-tony', photo: '/assets/avatars/nikolas-gibbons.jpg' },
  { id: 'p-lois', name: 'Lois Lane', jobRole: 'Analista de Comunicação', department: 'Marketing', leaderId: 'p-tony' },
];

export const CYCLE_PEOPLE_BY_ID: ReadonlyMap<string, CyclePerson> = new Map(
  CYCLE_PEOPLE.map((person) => [person.id, person]),
);

/** Ciclo fora da lista · só existe para provar que relação antiga não alerta. */
const PREVIOUS_CYCLE_ID = 'cycle-2025-1';

/** Relações que não nasceram de indicação · `CURRENT` vira o id da avaliação aberta. */
const CURRENT = '__current__';

const RELATION_TEMPLATE: readonly CycleRelation[] = [
  /* Diana é líder do Peter, então já o avalia. */
  { evaluationId: CURRENT, evaluatorId: 'p-diana', evaluatedId: 'p-peter', relation: 'Gestor', source: 'hierarchy' },
  /* Tony já avalia a Diana · indicar o Tony dispara só o aviso antigo. */
  { evaluationId: CURRENT, evaluatorId: 'p-tony', evaluatedId: 'p-diana', relation: 'Pares', source: 'cycle-config' },
  /* Natasha e Diana já se avaliam pela configuração · indicar a Natasha dispara os dois avisos. */
  { evaluationId: CURRENT, evaluatorId: 'p-natasha', evaluatedId: 'p-diana', relation: 'Pares', source: 'cycle-config' },
  { evaluationId: CURRENT, evaluatorId: 'p-diana', evaluatedId: 'p-natasha', relation: 'Pares', source: 'cycle-config' },
  /* Clark avaliou a Lois no ciclo passado · não conta no atual. */
  { evaluationId: PREVIOUS_CYCLE_ID, evaluatorId: 'p-clark', evaluatedId: 'p-lois', relation: 'Pares', source: 'cycle-config' },
];

interface IndicationSeed {
  evaluatedId: string;
  indicatedId: string;
  relation: string;
  status: IndicationStatus;
  resolvedAt?: string;
}

const INDICATION_TEMPLATE: readonly IndicationSeed[] = [
  /* Print do Smartleader atual. */
  { evaluatedId: 'p-better', indicatedId: 'p-beyonce', relation: 'Pares', status: 'accepted', resolvedAt: '2026-10-09T13:18' },
  { evaluatedId: 'p-better', indicatedId: 'p-aninha', relation: 'Pares', status: 'rejected', resolvedAt: '2026-10-09T13:19' },
  { evaluatedId: 'p-beyonce', indicatedId: 'p-bruce', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-beyonce', indicatedId: 'p-aninha', relation: 'Pares', status: 'pending' },
  /* Casos da HU. */
  { evaluatedId: 'p-beyonce', indicatedId: 'p-better', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-bruce', indicatedId: 'p-beyonce', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-bruce', indicatedId: 'p-clark', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-diana', indicatedId: 'p-peter', relation: 'Cliente interno', status: 'pending' },
  { evaluatedId: 'p-diana', indicatedId: 'p-tony', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-diana', indicatedId: 'p-natasha', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-clark', indicatedId: 'p-lois', relation: 'Pares', status: 'pending' },
  { evaluatedId: 'p-clark', indicatedId: 'p-aninha', relation: 'Pares', status: 'pending' },
];

/** Avaliados com indicação no modelo · é o número da coluna Indicações da lista. */
export const NOMINATED_EVALUATED_COUNT = new Set(INDICATION_TEMPLATE.map((seed) => seed.evaluatedId)).size;

export function cycleRelations(evaluationId: string): CycleRelation[] {
  return RELATION_TEMPLATE.map((relation) =>
    relation.evaluationId === CURRENT ? { ...relation, evaluationId } : relation,
  );
}

function seedIndications(evaluationId: string): Indication[] {
  return INDICATION_TEMPLATE.map((seed, index) => ({
    id: `${evaluationId}-ind-${index + 1}`,
    evaluationId,
    evaluatedId: seed.evaluatedId,
    indicatedId: seed.indicatedId,
    relation: seed.relation,
    status: seed.status,
    resolvedAt: seed.resolvedAt ?? null,
    resolvedBy: seed.resolvedAt ? CURRENT_VALIDATOR : null,
  }));
}

const saved = new Map<string, Indication[]>();

export function loadIndications(evaluationId: string): Indication[] {
  return saved.get(evaluationId) ?? seedIndications(evaluationId);
}

export function saveIndications(evaluationId: string, indications: Indication[]): void {
  saved.set(evaluationId, indications);
}

const recorded: CrossAcceptedEvent[] = [];

/** Log mock · guarda os eventos em memória, na ordem em que dispararam. */
export function recordCrossAcceptedEvents(events: readonly CrossAcceptedEvent[]): void {
  recorded.push(...events);
}

export function recordedCrossAcceptedEvents(): readonly CrossAcceptedEvent[] {
  return recorded;
}

/** `AAAA-MM-DDTHH:mm` no fuso local · carimbo das validações feitas na tela. */
export function nowLocalIso(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
