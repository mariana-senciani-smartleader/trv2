/**
 * Mock da Central de Relatórios da Avaliação Formal · DESCARTA no port (vira os
 * endpoints `evaluation/reports/overview/{id}/…` do ng-app). Determinístico: as
 * mesmas pessoas da dashboard (`getEvaluationDashboard().evaluators`), com as
 * relações, etapas e notas derivadas do id, para a tela não mudar a cada render.
 */
import { getEvaluationDashboard, type EvaluatorProgress } from './dashboard';

export type EvaluationStatus = 'not_started' | 'in_progress' | 'finished';

export interface ReportPerson {
  id: string;
  name: string;
  jobRole: string;
  area: string;
  unit: string;
  board: string;
  region: string;
  jobLevel: string;
  managerId: string | null;
  active: boolean;
  document: string;
  registry: string;
}

export interface ReportStep {
  id: string;
  name: string;
  /** Cor da bolinha da etapa · token do DS. */
  color: string;
}

export interface EvaluationRow {
  id: string;
  evaluated: ReportPerson;
  evaluator: ReportPerson;
  relation: string;
  step: ReportStep;
  status: EvaluationStatus;
  /** Nota deste avaliador (1 a 5) · null enquanto não finalizou. */
  note: number | null;
  /** Consolidado do avaliado · repete em todas as linhas dele. */
  finalNote: number | null;
  signed: boolean;
  startedAt: string | null;
  finishedAt: string | null;
}

export interface BehaviorResult {
  id: string;
  title: string;
  description: string;
  note: number;
}

export interface CompetencyResult {
  id: string;
  name: string;
  behaviors: BehaviorResult[];
  /** Notas recebidas (uma por avaliação finalizada) · base da distribuição. */
  notes: number[];
}

export interface SignatureRow {
  id: string;
  scope: 'individual' | 'consolidated';
  signer: ReportPerson;
  evaluated: ReportPerson;
  signedAt: string;
}

export interface ParticipantsAuditRow {
  id: string;
  kind:
    | 'evaluateds_inserted'
    | 'evaluateds_removed'
    | 'evaluators_inserted'
    | 'evaluators_removed'
    | 'transfer'
    | 'relation';
  actionLabel: string;
  author: { name: string; email: string };
  origin: string;
  createdAt: string;
  summary: string;
  people: { person: string; evaluator: string; relation: string; change: string }[];
}

export interface ConfigAuditRow {
  id: string;
  type: number;
  actionLabel: string;
  author: { name: string; email: string };
  origin: string;
  createdAt: string;
  changes: { label: string; from: string; to: string }[];
}

export interface StepAuditRow {
  id: string;
  evaluator: ReportPerson;
  evaluated: ReportPerson;
  step: ReportStep;
  from: EvaluationStatus;
  to: EvaluationStatus;
  createdAt: string;
  origin: 'user' | 'admin' | 'system';
}

export const REPORT_STEPS: readonly ReportStep[] = [
  { id: 'self', name: 'Autoavaliação', color: 'var(--sl-brand-500)' },
  { id: 'manager', name: 'Avaliação do gestor', color: 'var(--sl-success-500)' },
  { id: 'peers', name: 'Avaliação de pares', color: 'var(--sl-warning-500)' },
  { id: 'consensus', name: 'Consenso', color: 'var(--sl-error-500)' },
];

/** Hash estável do texto · decide relação, status e nota sem aleatoriedade. */
function seed(text: string): number {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  return hash;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

function toPerson(evaluator: EvaluatorProgress, index: number): ReportPerson {
  return {
    id: evaluator.id,
    name: evaluator.name,
    jobRole: evaluator.jobRole,
    area: evaluator.area,
    unit: evaluator.unit,
    board: evaluator.board,
    region: evaluator.region,
    jobLevel: evaluator.jobLevel,
    managerId: evaluator.managerId,
    /* Duas pessoas inativas para o filtro Colaborador ter efeito. */
    active: index !== 9 && index !== 13,
    document: `${String(100 + index * 37).padStart(3, '0')}.${String(200 + index * 11).padStart(3, '0')}.${String(300 + index * 7).padStart(3, '0')}-${String(10 + index).padStart(2, '0')}`,
    registry: `MAT-${String(1040 + index * 3)}`,
  };
}

export const REPORT_PEOPLE: readonly ReportPerson[] = getEvaluationDashboard().evaluators.map(toPerson);

const byId = new Map(REPORT_PEOPLE.map((person) => [person.id, person]));

function statusFor(key: string): EvaluationStatus {
  const value = seed(key) % 10;
  return value < 5 ? 'finished' : value < 8 ? 'in_progress' : 'not_started';
}

function noteFor(key: string): number {
  return round2(2 + (seed(`${key}-note`) % 300) / 100);
}

function dayOf(key: string, base: number): string {
  const day = base + (seed(key) % 12);
  return `2026-10-${String(day).padStart(2, '0')}`;
}

function buildEvaluations(): EvaluationRow[] {
  const raw: Omit<EvaluationRow, 'finalNote'>[] = [];
  REPORT_PEOPLE.forEach((evaluated, index) => {
    const peer = REPORT_PEOPLE[(index + 3) % REPORT_PEOPLE.length];
    const manager = evaluated.managerId ? byId.get(evaluated.managerId) : undefined;
    const pairs: [ReportPerson, string, ReportStep][] = [
      [evaluated, 'Autoavaliação', REPORT_STEPS[0]],
      ...(manager ? ([[manager, 'Gestor', REPORT_STEPS[1]]] as [ReportPerson, string, ReportStep][]) : []),
      [peer, 'Pares', REPORT_STEPS[2]],
    ];
    for (const [evaluator, relation, step] of pairs) {
      const id = `${evaluated.id}-${evaluator.id}`;
      const status = statusFor(id);
      raw.push({
        id,
        evaluated,
        evaluator,
        relation,
        step: status === 'finished' && relation === 'Gestor' && seed(id) % 2 === 0 ? REPORT_STEPS[3] : step,
        status,
        note: status === 'finished' ? noteFor(id) : null,
        signed: status === 'finished' && seed(`${id}-sign`) % 3 !== 0,
        startedAt: status === 'not_started' ? null : `${dayOf(id, 1)} 09:${String(seed(id) % 60).padStart(2, '0')}`,
        finishedAt:
          status === 'finished' ? `${dayOf(id, 14)} 17:${String(seed(`${id}f`) % 60).padStart(2, '0')}` : null,
      });
    }
  });
  const finalOf = new Map<string, number | null>();
  for (const person of REPORT_PEOPLE) {
    const notes = raw.filter((row) => row.evaluated.id === person.id && row.note !== null).map((row) => row.note ?? 0);
    finalOf.set(person.id, notes.length ? round2(notes.reduce((sum, note) => sum + note, 0) / notes.length) : null);
  }
  return raw.map((row) => ({ ...row, finalNote: finalOf.get(row.evaluated.id) ?? null }));
}

export const REPORT_EVALUATIONS: readonly EvaluationRow[] = buildEvaluations();

const COMPETENCIES: { id: string; name: string; behaviors: [string, string][] }[] = [
  {
    id: 'c1',
    name: 'Foco no cliente',
    behaviors: [
      ['Entende a necessidade antes de propor', 'Pergunta, escuta e confirma o problema do cliente.'],
      ['Acompanha a entrega até o fim', 'Não considera concluído antes de o cliente receber.'],
      ['Usa o retorno do cliente para melhorar', '-'],
    ],
  },
  {
    id: 'c2',
    name: 'Trabalho em equipe',
    behaviors: [
      ['Compartilha informação com o time', '-'],
      ['Apoia colegas em momentos de pico', 'Oferece ajuda sem ser pedido.'],
      ['Respeita acordos coletivos', '-'],
    ],
  },
  {
    id: 'c3',
    name: 'Comunicação',
    behaviors: [
      ['Escreve com clareza e objetividade', '-'],
      ['Dá e recebe feedback com respeito', 'Fala do fato, não da pessoa.'],
      ['Adapta a mensagem ao público', '-'],
    ],
  },
  {
    id: 'c4',
    name: 'Orientação a resultados',
    behaviors: [
      ['Define metas claras para o próprio trabalho', '-'],
      ['Prioriza o que gera mais impacto', '-'],
      ['Cumpre prazos combinados', 'Avisa com antecedência quando há risco.'],
    ],
  },
  {
    id: 'c5',
    name: 'Inovação',
    behaviors: [
      ['Propõe melhorias no processo', '-'],
      ['Testa ideias antes de escalar', '-'],
      ['Aprende com os erros', '-'],
    ],
  },
  {
    id: 'c6',
    name: 'Liderança',
    behaviors: [
      ['Dá direção clara ao time', '-'],
      ['Desenvolve as pessoas', 'Cria oportunidades de crescimento.'],
      ['Toma decisões no tempo certo', '-'],
    ],
  },
];

export const REPORT_COMPETENCIES: readonly CompetencyResult[] = COMPETENCIES.map((competency, index) => {
  const finished = REPORT_EVALUATIONS.filter((row) => row.note !== null);
  /* Cada competência desloca as notas um pouco, para o ranking ter ordem. */
  const shift = [-0.6, 0.2, -0.2, 0.4, -0.9, 0.1][index];
  const notes = finished.map((row) =>
    Math.min(5, Math.max(1, round2((row.note ?? 0) + shift + ((seed(`${row.id}${competency.id}`) % 60) - 30) / 100))),
  );
  const average = notes.reduce((sum, note) => sum + note, 0) / Math.max(1, notes.length);
  return {
    id: competency.id,
    name: competency.name,
    notes,
    behaviors: competency.behaviors.map(([title, description], behaviorIndex) => ({
      id: `${competency.id}-b${behaviorIndex + 1}`,
      title,
      description,
      note: Math.min(5, round2(average + [-0.35, 0.15, 0.25][behaviorIndex])),
    })),
  };
});

export const REPORT_SIGNATURES: readonly SignatureRow[] = [
  ...REPORT_EVALUATIONS.filter((row) => row.signed).map((row) => ({
    id: `s-${row.id}`,
    scope: 'individual' as const,
    signer: row.evaluator,
    evaluated: row.evaluated,
    signedAt: `${dayOf(`${row.id}s`, 15)} 10:${String(seed(`${row.id}s`) % 60).padStart(2, '0')}`,
  })),
  ...REPORT_PEOPLE.filter((person) => {
    const rows = REPORT_EVALUATIONS.filter((row) => row.evaluated.id === person.id);
    return rows.length > 0 && rows.every((row) => row.signed);
  }).map((person) => ({
    id: `sc-${person.id}`,
    scope: 'consolidated' as const,
    signer: person,
    evaluated: person,
    signedAt: `${dayOf(`${person.id}c`, 18)} 14:${String(seed(`${person.id}c`) % 60).padStart(2, '0')}`,
  })),
];

const ADMIN = { name: 'Bianca Cavalcante', email: 'bianca.cavalcante@empresa.com.br' };
const ADMIN_2 = { name: 'Diogo Ramos', email: 'diogo.ramos@empresa.com.br' };

export const PARTICIPANTS_AUDIT: readonly ParticipantsAuditRow[] = [
  {
    id: 'pa1',
    kind: 'evaluateds_inserted',
    actionLabel: 'Avaliados incluídos',
    author: ADMIN,
    origin: '189.6.12.40 · São Paulo, BR',
    createdAt: '2026-09-15 09:12',
    summary: '14 avaliados incluídos na criação do ciclo',
    people: REPORT_PEOPLE.slice(0, 6).map((person) => ({
      person: person.name,
      evaluator: '-',
      relation: 'Autoavaliação',
      change: 'Avaliado incluído',
    })),
  },
  {
    id: 'pa2',
    kind: 'evaluators_inserted',
    actionLabel: 'Avaliadores incluídos',
    author: ADMIN,
    origin: '189.6.12.40 · São Paulo, BR',
    createdAt: '2026-09-15 09:20',
    summary: '3 avaliadores de pares incluídos',
    people: REPORT_PEOPLE.slice(3, 6).map((person, index) => ({
      person: REPORT_PEOPLE[index].name,
      evaluator: person.name,
      relation: 'Pares',
      change: 'Avaliador incluído',
    })),
  },
  {
    id: 'pa3',
    kind: 'transfer',
    actionLabel: 'Transferência de avaliador',
    author: ADMIN_2,
    origin: '200.18.4.7 · Rio de Janeiro, BR',
    createdAt: '2026-10-02 15:44',
    summary: 'Avaliações de Helena Duarte transferidas para Gustavo Pires',
    people: [
      { person: 'Helena Duarte', evaluator: 'Gustavo Pires', relation: 'Gestor', change: 'Transferência de avaliador' },
    ],
  },
  {
    id: 'pa4',
    kind: 'evaluators_removed',
    actionLabel: 'Avaliadores removidos',
    author: ADMIN_2,
    origin: '200.18.4.7 · Rio de Janeiro, BR',
    createdAt: '2026-10-06 11:03',
    summary: '1 avaliador removido',
    people: [{ person: 'Igor Santana', evaluator: 'Juliana Freitas', relation: 'Pares', change: 'Avaliador removido' }],
  },
  {
    id: 'pa5',
    kind: 'relation',
    actionLabel: 'Relação alterada',
    author: ADMIN,
    origin: '189.6.12.40 · São Paulo, BR',
    createdAt: '2026-10-09 16:27',
    summary: 'Relação de Carlos Mendes alterada de Pares para Gestor',
    people: [{ person: 'Fernanda Alves', evaluator: 'Carlos Mendes', relation: 'Gestor', change: 'Relação alterada' }],
  },
];

export const CONFIG_AUDIT: readonly ConfigAuditRow[] = [
  {
    id: 'ca1',
    type: 0,
    actionLabel: 'Avaliação criada',
    author: ADMIN,
    origin: '189.6.12.40 · São Paulo, BR',
    createdAt: '2026-09-15 09:05',
    changes: [],
  },
  {
    id: 'ca2',
    type: 1,
    actionLabel: 'Configurações alteradas',
    author: ADMIN,
    origin: '189.6.12.40 · São Paulo, BR',
    createdAt: '2026-09-20 10:31',
    changes: [
      { label: 'Data de encerramento', from: '24/10/2026', to: '31/10/2026' },
      { label: 'Meta da avaliação', from: '70%', to: '75%' },
    ],
  },
  {
    id: 'ca3',
    type: 16,
    actionLabel: 'Visibilidade de consenso',
    author: ADMIN_2,
    origin: '200.18.4.7 · Rio de Janeiro, BR',
    createdAt: '2026-10-01 08:50',
    changes: [{ label: 'Avaliado vê o consenso', from: 'Não', to: 'Sim' }],
  },
  {
    id: 'ca4',
    type: 4,
    actionLabel: 'Avaliação ativada',
    author: ADMIN_2,
    origin: '200.18.4.7 · Rio de Janeiro, BR',
    createdAt: '2026-10-01 09:00',
    changes: [{ label: 'Situação', from: 'Inativa', to: 'Ativa' }],
  },
];

export const STEP_AUDIT: readonly StepAuditRow[] = REPORT_EVALUATIONS.filter(
  (row) => row.status !== 'not_started',
).flatMap((row) => {
  const origin = (['user', 'user', 'admin', 'system'] as const)[seed(`${row.id}o`) % 4];
  const started: StepAuditRow = {
    id: `${row.id}-a`,
    evaluator: row.evaluator,
    evaluated: row.evaluated,
    step: row.step,
    from: 'not_started',
    to: 'in_progress',
    createdAt: row.startedAt ?? '',
    origin,
  };
  if (row.status !== 'finished') return [started];
  return [
    started,
    { ...started, id: `${row.id}-b`, from: 'in_progress', to: 'finished', createdAt: row.finishedAt ?? '' },
  ];
});
