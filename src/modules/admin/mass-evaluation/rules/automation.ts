import type { Employee, EvaluatorGroup, Relationship } from '../types';

/* Automação de avaliadores e avaliados · o que o `POST participants/generate`
   da produção faz no backend, reproduzido em TS puro sobre o quadro mock. */

export type RelationKind =
  | 'leader-team'
  | 'self'
  | 'team-leader'
  | 'n2'
  | 'leader-leader'
  | 'coleader-coled'
  | 'coled-coleader'
  | 'peers';

export const RELATION_KINDS: { id: RelationKind; label: string; groupName: string }[] = [
  { id: 'leader-team', label: 'Líder > Equipe', groupName: 'Gestor' },
  { id: 'self', label: 'Autoavaliação', groupName: 'Autoavaliação' },
  { id: 'team-leader', label: 'Equipe > Líder', groupName: 'Equipe' },
  { id: 'n2', label: 'N2', groupName: 'N2' },
  { id: 'leader-leader', label: 'Líder > Líder', groupName: 'Pares' },
  { id: 'coleader-coled', label: 'Colíderes > Coliderados', groupName: 'Colíder' },
  { id: 'coled-coleader', label: 'Coliderados > Colíderes', groupName: 'Coliderado' },
  { id: 'peers', label: 'Pares > Pares', groupName: 'Pares' },
];

export type FilterTarget = 'evaluator' | 'evaluated' | 'both';

export type StructureField = 'unit' | 'board' | 'regional' | 'department' | 'jobRole' | 'jobLevel';

export const STRUCTURE_FIELDS: { id: StructureField; label: string; plural: string }[] = [
  { id: 'unit', label: 'Unidade', plural: 'Unidades' },
  { id: 'board', label: 'Diretoria', plural: 'Diretorias' },
  { id: 'regional', label: 'Regional', plural: 'Regionais' },
  { id: 'department', label: 'Área', plural: 'Áreas' },
  { id: 'jobRole', label: 'Cargo', plural: 'Cargos' },
  { id: 'jobLevel', label: 'Nível de Cargo', plural: 'Níveis de Cargo' },
];

export type StructureFilters = Record<StructureField, string[]>;

export function emptyFilters(): StructureFilters {
  return { unit: [], board: [], regional: [], department: [], jobRole: [], jobLevel: [] };
}

export type RuleField = StructureField | 'tenure';

export type RuleOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';

export const RULE_OPERATORS: { id: RuleOperator; label: string; numericOnly: boolean }[] = [
  { id: 'eq', label: 'igual a', numericOnly: false },
  { id: 'neq', label: 'diferente de', numericOnly: false },
  { id: 'gt', label: 'maior que', numericOnly: true },
  { id: 'gte', label: 'maior ou igual que', numericOnly: true },
  { id: 'lt', label: 'menor que', numericOnly: true },
  { id: 'lte', label: 'menor ou igual que', numericOnly: true },
];

export type TenureUnit = 'day' | 'month' | 'year';

/** "Onde [campo] [operador] [valores]" · regras de um mesmo lado se somam com E. */
export interface EligibilityRule {
  id: string;
  field: RuleField;
  operator: RuleOperator;
  values: string[];
  tenure: { amount: number; unit: TenureUnit };
}

export interface EligibilityRules {
  evaluator: EligibilityRule[];
  evaluated: EligibilityRule[];
}

export interface AutomationSettings {
  kinds: RelationKind[];
  target: FilterTarget;
  filters: StructureFilters;
  rules: EligibilityRules;
}

export function emptyAutomation(): AutomationSettings {
  return { kinds: [], target: 'both', filters: emptyFilters(), rules: { evaluator: [], evaluated: [] } };
}

/** Valores distintos de um campo no quadro · alimenta os multi-selects. */
export function optionsFor(employees: Employee[], field: StructureField): string[] {
  const values = new Set<string>();
  for (const e of employees) {
    const value = e[field];
    if (value) values.add(value);
  }
  return [...values].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

const DAY_MS = 24 * 60 * 60 * 1000;

function tenureInDays(employee: Employee, now: Date): number {
  const [y, m, d] = employee.admissionDate.split('-').map(Number);
  return Math.floor((now.getTime() - new Date(y, m - 1, d).getTime()) / DAY_MS);
}

function toDays(amount: number, unit: TenureUnit): number {
  if (unit === 'year') return amount * 365;
  if (unit === 'month') return amount * 30;
  return amount;
}

function compare(actual: number, operator: RuleOperator, expected: number): boolean {
  switch (operator) {
    case 'eq':
      return actual === expected;
    case 'neq':
      return actual !== expected;
    case 'gt':
      return actual > expected;
    case 'gte':
      return actual >= expected;
    case 'lt':
      return actual < expected;
    case 'lte':
      return actual <= expected;
  }
}

export function matchesRule(employee: Employee, rule: EligibilityRule, now: Date = new Date()): boolean {
  if (rule.field === 'tenure') {
    return compare(tenureInDays(employee, now), rule.operator, toDays(rule.tenure.amount, rule.tenure.unit));
  }
  if (rule.values.length === 0) return true;
  const value = employee[rule.field] ?? '';
  const included = rule.values.includes(value);
  return rule.operator === 'neq' ? !included : included;
}

function matchesFilters(employee: Employee, filters: StructureFilters): boolean {
  return STRUCTURE_FIELDS.every(({ id }) => {
    const selected = filters[id];
    if (selected.length === 0) return true;
    const value = employee[id];
    return value !== null && selected.includes(value);
  });
}

function eligible(employee: Employee, rules: EligibilityRule[]): boolean {
  return rules.every((rule) => matchesRule(employee, rule));
}

function pairsFor(kind: RelationKind, employees: Employee[]): [Employee, Employee][] {
  const byId = new Map(employees.map((e) => [e.id, e]));
  const reportsOf = (id: string) => employees.filter((e) => e.leaderId === id);
  const isLeader = (e: Employee) => employees.some((other) => other.leaderId === e.id);

  switch (kind) {
    case 'self':
      return employees.map((e) => [e, e]);
    case 'leader-team':
      return employees.flatMap((e) => {
        const leader = e.leaderId ? byId.get(e.leaderId) : undefined;
        return leader ? [[leader, e] as [Employee, Employee]] : [];
      });
    case 'team-leader':
      return employees.flatMap((e) => {
        const leader = e.leaderId ? byId.get(e.leaderId) : undefined;
        return leader ? [[e, leader] as [Employee, Employee]] : [];
      });
    case 'n2':
      return employees.flatMap((e) => {
        const leader = e.leaderId ? byId.get(e.leaderId) : undefined;
        const n2 = leader?.leaderId ? byId.get(leader.leaderId) : undefined;
        return n2 ? [[n2, e] as [Employee, Employee]] : [];
      });
    case 'peers':
    case 'leader-leader':
      return employees.flatMap((e) => {
        if (!e.leaderId) return [];
        const peers = reportsOf(e.leaderId).filter((p) => p.id !== e.id);
        const scoped = kind === 'leader-leader' ? peers.filter(isLeader) : peers;
        if (kind === 'leader-leader' && !isLeader(e)) return [];
        return scoped.map((p) => [e, p] as [Employee, Employee]);
      });
    case 'coleader-coled':
    case 'coled-coleader':
      /* O quadro mock não tem coliderança · na produção vem do cadastro. */
      return [];
  }
}

export interface GenerateResult {
  relationships: Relationship[];
  added: number;
}

/** Gera as relações e junta com as existentes, sem duplicar avaliador × avaliado. */
export function generateRelationships(
  settings: AutomationSettings,
  employees: Employee[],
  groups: EvaluatorGroup[],
  existing: Relationship[],
): GenerateResult {
  const keyOf = (r: Pick<Relationship, 'evaluatorId' | 'evaluatedId'>) => `${r.evaluatorId}>${r.evaluatedId}`;
  const seen = new Set(existing.map(keyOf));
  const next = [...existing];

  const passesEvaluator = (e: Employee) =>
    (settings.target === 'evaluated' || matchesFilters(e, settings.filters)) && eligible(e, settings.rules.evaluator);
  const passesEvaluated = (e: Employee) =>
    (settings.target === 'evaluator' || matchesFilters(e, settings.filters)) && eligible(e, settings.rules.evaluated);

  for (const kind of settings.kinds) {
    const meta = RELATION_KINDS.find((k) => k.id === kind);
    const group = groups.find((g) => g.isActive && g.name === meta?.groupName);
    if (!group) continue;
    for (const [evaluator, evaluated] of pairsFor(kind, employees)) {
      if (!passesEvaluator(evaluator) || !passesEvaluated(evaluated)) continue;
      const relationship = { evaluatorId: evaluator.id, evaluatedId: evaluated.id, groupId: group.id };
      const key = keyOf(relationship);
      if (seen.has(key)) continue;
      seen.add(key);
      next.push(relationship);
    }
  }
  return { relationships: next, added: next.length - existing.length };
}
