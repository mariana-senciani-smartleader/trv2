import { PEOPLE, personById, type Person } from '../data/people';

/**
 * Regras do compartilhamento da matriz · modelo da produção (uma linha por
 * avaliado, flags por papel), lido do ponto de vista de quem recebe o acesso.
 */

/** Acesso de um papel ao resultado de um avaliado. "Calibrar" inclui ver. */
export type Access = 'none' | 'view' | 'calibrate';

/** O próprio avaliado só vê · não calibra a si mesmo. */
export type SelfAccess = 'none' | 'view';

export type ShareRole = 'self' | 'leader' | 'coleader' | 'indirect';

/** Os papéis na ordem da tela · fonte única para iterar sem `Object.keys` + cast. */
export const SHARE_ROLES: readonly ShareRole[] = ['self', 'leader', 'coleader', 'indirect'];

export interface ShareRow {
  self: SelfAccess;
  leader: Access;
  coleader: Access;
  indirect: Access;
}

export interface AdminShare {
  view: boolean;
  edit: boolean;
  calibrate: boolean;
}

export const ROLE_LABELS: Record<ShareRole, string> = {
  self: 'O próprio avaliado',
  leader: 'Líder direto',
  coleader: 'Colíder',
  indirect: 'Líder indireto',
};

/** Rótulo do vínculo na leitura por pessoa ("vê como …"). */
export const RELATION_LABELS: Record<ShareRole, string> = {
  self: 'O próprio avaliado',
  leader: 'Líder direto',
  coleader: 'Colíder',
  indirect: 'Líder indireto',
};

export const ACCESS_LABELS: Record<Access, string> = {
  none: 'Sem acesso',
  view: 'Visualiza',
  calibrate: 'Calibra',
};

/** Quantos níveis acima do líder direto contam como indireto. */
export const INDIRECT_DEPTH = 3;

/** Quem ocupa cada papel em relação ao avaliado. */
export function relationsOf(evaluatee: Person): Record<ShareRole, Person[]> {
  const leader = evaluatee.leaderId ? personById(evaluatee.leaderId) : undefined;
  const indirect: Person[] = [];
  let cursor = leader?.leaderId ? personById(leader.leaderId) : undefined;
  while (cursor && indirect.length < INDIRECT_DEPTH) {
    indirect.push(cursor);
    cursor = cursor.leaderId ? personById(cursor.leaderId) : undefined;
  }
  return {
    self: [evaluatee],
    leader: leader ? [leader] : [],
    coleader: (evaluatee.coleaderIds ?? []).flatMap((id) => {
      const person = personById(id);
      return person ? [person] : [];
    }),
    indirect,
  };
}

const RANK: Record<Access, number> = { none: 0, view: 1, calibrate: 2 };

function maxAccess(a: Access, b: Access): Access {
  return RANK[a] >= RANK[b] ? a : b;
}

/** Um acesso efetivo · pessoa → avaliado, com os papéis que o concedem. */
export interface Grant {
  personId: string;
  evaluateeId: string;
  access: Access;
  via: ShareRole[];
}

export interface ShareOptions {
  /** Avaliados sem resultado ficam fora do compartilhamento. */
  skipWithoutResult: boolean;
}

/** Todos os acessos efetivos · a soma dos papéis, sempre o maior nível. */
export function computeGrants(rows: Record<string, ShareRow>, options: ShareOptions): Map<string, Grant> {
  const grants = new Map<string, Grant>();
  for (const evaluatee of PEOPLE) {
    if (options.skipWithoutResult && !evaluatee.hasResult) continue;
    const row = rows[evaluatee.id];
    if (!row) continue;
    const relations = relationsOf(evaluatee);
    SHARE_ROLES.forEach((role) => {
      const access: Access = row[role];
      if (access === 'none') return;
      for (const person of relations[role]) {
        const key = `${person.id}:${evaluatee.id}`;
        const current = grants.get(key);
        grants.set(key, {
          personId: person.id,
          evaluateeId: evaluatee.id,
          access: current ? maxAccess(current.access, access) : access,
          via: current ? [...current.via, role] : [role],
        });
      }
    });
  }
  return grants;
}

export interface PersonAccessSummary {
  person: Person;
  grants: Grant[];
  viewCount: number;
  calibrateCount: number;
}

/** Leitura inversa · quem vê o quê, ordenado por quem vê mais. */
export function summarizeByPerson(grants: Map<string, Grant>): PersonAccessSummary[] {
  const byPerson = new Map<string, Grant[]>();
  for (const grant of grants.values()) {
    const list = byPerson.get(grant.personId) ?? [];
    list.push(grant);
    byPerson.set(grant.personId, list);
  }
  return [...byPerson.entries()]
    .flatMap(([personId, list]) => {
      const person = personById(personId);
      if (!person) return [];
      return [
        {
          person,
          grants: list,
          viewCount: list.length,
          calibrateCount: list.filter((grant) => grant.access === 'calibrate').length,
        },
      ];
    })
    .sort((a, b) => b.viewCount - a.viewCount || a.person.name.localeCompare(b.person.name));
}

export interface AccessChange {
  person: Person;
  evaluatee: Person;
  before: Access;
  after: Access;
}

/** O que muda entre o salvo e o rascunho, por pessoa e avaliado. */
export function diffGrants(before: Map<string, Grant>, after: Map<string, Grant>): AccessChange[] {
  const keys = new Set([...before.keys(), ...after.keys()]);
  const changes: AccessChange[] = [];
  for (const key of keys) {
    const prev = before.get(key)?.access ?? 'none';
    const next = after.get(key)?.access ?? 'none';
    if (prev === next) continue;
    const [personId, evaluateeId] = key.split(':');
    const person = personById(personId);
    const evaluatee = personById(evaluateeId);
    if (person && evaluatee) changes.push({ person, evaluatee, before: prev, after: next });
  }
  return changes.sort(
    (a, b) => a.person.name.localeCompare(b.person.name) || a.evaluatee.name.localeCompare(b.evaluatee.name),
  );
}

/** Cascata da aba Administradores · editar ou calibrar exige ver. */
export function applyAdminFlag(current: AdminShare, flag: keyof AdminShare, value: boolean): AdminShare {
  if (flag === 'view' && !value) return { view: false, edit: false, calibrate: false };
  if (flag !== 'view' && value) return { ...current, [flag]: true, view: true };
  return { ...current, [flag]: value };
}

export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/* --- Regra por papel + exceções ------------------------------------------- */

/** Um papel dentro da exceção, com o acesso dele. */
export interface ExceptionEntry {
  role: ShareRole;
  access: Access;
}

/**
 * Exceção · papéis de um avaliado com acesso diferente da regra, cada papel com
 * o próprio acesso. O próprio avaliado nunca passa de Vê. Lista vazia =
 * recém-adicionada.
 */
export interface ShareException {
  id: string;
  evaluateeId: string;
  entries: ExceptionEntry[];
  /** Entrou pelo Filtro Smart · sai da lista quando o filtro muda ou é limpo,
   *  enquanto não tiver papel alterado. Só do rascunho, não vai para o salvo. */
  source?: 'filter';
}

/** Acesso sugerido ao marcar um papel na exceção · o nível seguinte ao da regra. */
export function suggestedAccess(role: ShareRole, ruleAccess: Access): Access {
  if (role === 'self') return ruleAccess === 'none' ? 'view' : 'none';
  if (ruleAccess === 'none') return 'view';
  if (ruleAccess === 'view') return 'calibrate';
  return 'view';
}

/** A regra vale para todos; cada exceção sobrescreve um papel de um avaliado. */
export function expandRows(rule: ShareRow, exceptions: ShareException[]): Record<string, ShareRow> {
  const rows: Record<string, ShareRow> = {};
  for (const person of PEOPLE) rows[person.id] = { ...rule };
  for (const exception of exceptions) {
    const row = rows[exception.evaluateeId];
    if (!row) continue;
    for (const { role, access } of exception.entries) {
      if (role === 'self') row.self = access === 'none' ? 'none' : 'view';
      else row[role] = access;
    }
  }
  return rows;
}

export interface RoleCoverage {
  holders: Person[];
  evaluateeCount: number;
}

/** Quem ocupa o papel e quantos avaliados ele cobre, respeitando quem fica de fora. */
export function roleCoverage(role: ShareRole, options: ShareOptions): RoleCoverage {
  const holders = new Map<string, Person>();
  let evaluateeCount = 0;
  for (const evaluatee of PEOPLE) {
    if (options.skipWithoutResult && !evaluatee.hasResult) continue;
    const people = relationsOf(evaluatee)[role];
    if (people.length === 0) continue;
    evaluateeCount += 1;
    for (const person of people) holders.set(person.id, person);
  }
  return { holders: [...holders.values()], evaluateeCount };
}
