/**
 * Mock da dashboard da avaliação (Resultados > Overview) · DESCARTA no port (vira
 * a resposta da API). Um conjunto só, usado por qualquer avaliação da lista, com
 * três recortes: o ciclo inteiro (admin), a equipe da gestora Marina Couto e o
 * colaborador Rafael Nunes. Nomes fictícios.
 */
import type { DashboardProfile } from '../rules/dashboard-visibility';

/** Uma linha do Progresso detalhado agrupado por Avaliador. */
export interface EvaluatorProgress {
  id: string;
  name: string;
  jobRole: string;
  area: string;
  unit: string;
  board: string;
  region: string;
  jobLevel: string;
  isLeader: boolean;
  managerId: string | null;
  /** Avaliações que a pessoa precisa fazer no ciclo. */
  assigned: number;
  finished: number;
  inProgress: number;
}

export interface StepProgressRow {
  id: string;
  name: string;
  expected: number;
  completed: number;
}

export type StageTone = 'brand' | 'gray' | 'warning' | 'success';

/** Próxima ação do avaliador sobre uma pessoa (Pendências no ciclo > Minhas). */
export type PendingAction = 'start' | 'continue' | 'register' | 'sign' | 'done';

export interface PendingActionRow {
  id: string;
  name: string;
  jobRole: string;
  relation: string;
  stage: string;
  stageTone: StageTone;
  action: PendingAction;
  /** Etapa ainda não liberada ou prazo vencido · o botão fica desabilitado. */
  blockedReason?: string;
}

/** Pessoa da equipe com avaliações a fazer (Pendências no ciclo > Minha equipe). */
export interface TeamPendingRow {
  id: string;
  name: string;
  jobRole: string;
  done: number;
  total: number;
  inactive?: boolean;
}

export interface TrendBucket {
  label: string;
  /** Finalizadas acumuladas até o fim do período, em percentual do ciclo. */
  cumulativePercent: number;
  cumulative: number;
  added: number;
}

export interface CalibrationRow {
  id: string;
  name: string;
  /** Notas dadas por faixa da escala, na ordem de `CALIBRATION_BANDS`. */
  bands: readonly number[];
  givenAverage: number;
}

export interface TerminatedRow {
  id: string;
  name: string;
  jobRole: string;
  area: string;
  terminatedAt: string | null;
  reason?: string;
  finished: number;
  total: number;
}

export interface ScopeSummary {
  evaluatedCount: number;
  averagePercent: number | null;
  steps: StepProgressRow[];
}

/**
 * O que o módulo tem de dado (dashboard único de Formal e Massa). Bloco cujo dado
 * o módulo não tem não aparece, nem vazio, nem na configuração de visibilidade.
 */
export interface DashboardCapabilities {
  /** Workflow com mais de uma etapa · Progresso por etapa. */
  steps: boolean;
  /** Desligamento de avaliador e avaliado · Desligados no ciclo. */
  terminated: boolean;
}

export interface EvaluationDashboardData {
  startDate: string;
  endDate: string | null;
  capabilities: DashboardCapabilities;
  evaluators: EvaluatorProgress[];
  scopes: Record<DashboardProfile, ScopeSummary>;
  /** Recortes do gestor no seletor do topo · `scopes.leader` é o "Todos". */
  leaderScopes: Record<'mine' | 'team', ScopeSummary>;
  trend: { week: TrendBucket[]; month: TrendBucket[] };
  pending: { leader: PendingActionRow[]; collaborator: PendingActionRow[] };
  team: TeamPendingRow[];
  calibration: { cycleAverage: number; rows: CalibrationRow[] };
  terminated: { evaluators: TerminatedRow[]; evaluated: TerminatedRow[] };
}

/** Quem é a gestora e quem é o colaborador quando a dashboard é vista como eles. */
export const VIEWER_IDS = { leader: 'p03', collaborator: 'p07' } as const;

export const CALIBRATION_BANDS = ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'] as const;

const EVALUATORS: EvaluatorProgress[] = [
  { id: 'p01', name: 'Ana Beatriz Souza', jobRole: 'Diretora de Operações', area: 'Operações', unit: 'São Paulo', board: 'Operações', region: 'Sudeste', jobLevel: 'Diretoria', isLeader: true, managerId: null, assigned: 6, finished: 6, inProgress: 0 },
  { id: 'p02', name: 'Bruno Carvalho', jobRole: 'Gerente Comercial', area: 'Comercial', unit: 'Rio de Janeiro', board: 'Comercial', region: 'Sudeste', jobLevel: 'Gerência', isLeader: true, managerId: 'p01', assigned: 8, finished: 5, inProgress: 2 },
  { id: 'p03', name: 'Marina Couto', jobRole: 'Coordenadora de Produto', area: 'Produto', unit: 'São Paulo', board: 'Tecnologia', region: 'Sudeste', jobLevel: 'Coordenação', isLeader: true, managerId: 'p01', assigned: 7, finished: 4, inProgress: 2 },
  { id: 'p04', name: 'Carlos Mendes', jobRole: 'Analista Comercial', area: 'Comercial', unit: 'Rio de Janeiro', board: 'Comercial', region: 'Sudeste', jobLevel: 'Pleno', isLeader: false, managerId: 'p02', assigned: 3, finished: 1, inProgress: 1 },
  { id: 'p05', name: 'Daniela Rocha', jobRole: 'Analista de RH', area: 'Gente e Gestão', unit: 'Belo Horizonte', board: 'Gente e Gestão', region: 'Sudeste', jobLevel: 'Pleno', isLeader: false, managerId: 'p01', assigned: 2, finished: 2, inProgress: 0 },
  { id: 'p06', name: 'Eduardo Prado', jobRole: 'Desenvolvedor', area: 'Produto', unit: 'São Paulo', board: 'Tecnologia', region: 'Sudeste', jobLevel: 'Sênior', isLeader: false, managerId: 'p03', assigned: 3, finished: 3, inProgress: 0 },
  { id: 'p07', name: 'Rafael Nunes', jobRole: 'Designer de Produto', area: 'Produto', unit: 'Curitiba', board: 'Tecnologia', region: 'Sul', jobLevel: 'Pleno', isLeader: false, managerId: 'p03', assigned: 3, finished: 1, inProgress: 1 },
  { id: 'p08', name: 'Fernanda Alves', jobRole: 'Analista de Dados', area: 'Produto', unit: 'São Paulo', board: 'Tecnologia', region: 'Sudeste', jobLevel: 'Júnior', isLeader: false, managerId: 'p03', assigned: 2, finished: 0, inProgress: 1 },
  { id: 'p09', name: 'Gustavo Pires', jobRole: 'Supervisor de Loja', area: 'Operações', unit: 'Porto Alegre', board: 'Operações', region: 'Sul', jobLevel: 'Supervisão', isLeader: true, managerId: 'p01', assigned: 6, finished: 2, inProgress: 2 },
  { id: 'p10', name: 'Helena Duarte', jobRole: 'Vendedora', area: 'Operações', unit: 'Porto Alegre', board: 'Operações', region: 'Sul', jobLevel: 'Júnior', isLeader: false, managerId: 'p09', assigned: 2, finished: 0, inProgress: 0 },
  { id: 'p11', name: 'Igor Santana', jobRole: 'Vendedor', area: 'Operações', unit: 'Porto Alegre', board: 'Operações', region: 'Sul', jobLevel: 'Júnior', isLeader: false, managerId: 'p09', assigned: 2, finished: 2, inProgress: 0 },
  { id: 'p12', name: 'Juliana Freitas', jobRole: 'Executiva de Contas', area: 'Comercial', unit: 'Recife', board: 'Comercial', region: 'Nordeste', jobLevel: 'Sênior', isLeader: false, managerId: 'p02', assigned: 3, finished: 0, inProgress: 1 },
  { id: 'p13', name: 'Lucas Teixeira', jobRole: 'Analista de QA', area: 'Produto', unit: 'Curitiba', board: 'Tecnologia', region: 'Sul', jobLevel: 'Pleno', isLeader: false, managerId: 'p03', assigned: 2, finished: 2, inProgress: 0 },
  { id: 'p14', name: 'Patrícia Gomes', jobRole: 'Analista Financeira', area: 'Financeiro', unit: 'São Paulo', board: 'Financeiro', region: 'Sudeste', jobLevel: 'Pleno', isLeader: false, managerId: 'p01', assigned: 3, finished: 1, inProgress: 0 },
];

const DASHBOARD: EvaluationDashboardData = {
  startDate: '2026-09-15',
  endDate: '2026-10-31',
  capabilities: { steps: true, terminated: true },
  evaluators: EVALUATORS,
  scopes: {
    admin: {
      evaluatedCount: 18,
      averagePercent: 78.45,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 14, completed: 12 },
        { id: 'manager', name: 'Avaliação do gestor', expected: 14, completed: 8 },
        { id: 'peers', name: 'Avaliação de pares', expected: 12, completed: 5 },
        { id: 'consensus', name: 'Consenso', expected: 12, completed: 4 },
      ],
    },
    leader: {
      evaluatedCount: 6,
      averagePercent: 81.2,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 5, completed: 4 },
        { id: 'manager', name: 'Avaliação do gestor', expected: 5, completed: 3 },
        { id: 'peers', name: 'Avaliação de pares', expected: 4, completed: 2 },
        { id: 'consensus', name: 'Consenso', expected: 3, completed: 1 },
      ],
    },
    collaborator: {
      evaluatedCount: 3,
      averagePercent: 76,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 1, completed: 1 },
        { id: 'peers', name: 'Avaliação de pares', expected: 2, completed: 0 },
      ],
    },
  },
  leaderScopes: {
    /* Avaliações que a própria gestora faz. */
    mine: {
      evaluatedCount: 5,
      averagePercent: 79.4,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 1, completed: 1 },
        { id: 'manager', name: 'Avaliação do gestor', expected: 3, completed: 2 },
        { id: 'peers', name: 'Avaliação de pares', expected: 2, completed: 1 },
        { id: 'consensus', name: 'Consenso', expected: 1, completed: 0 },
      ],
    },
    /* Avaliações feitas pela equipe direta dela. */
    team: {
      evaluatedCount: 5,
      averagePercent: 82.6,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 4, completed: 3 },
        { id: 'manager', name: 'Avaliação do gestor', expected: 2, completed: 1 },
        { id: 'peers', name: 'Avaliação de pares', expected: 2, completed: 1 },
        { id: 'consensus', name: 'Consenso', expected: 2, completed: 1 },
      ],
    },
  },
  trend: {
    week: [
      { label: '15/09', cumulativePercent: 8, cumulative: 4, added: 4 },
      { label: '22/09', cumulativePercent: 21, cumulative: 11, added: 7 },
      { label: '29/09', cumulativePercent: 38, cumulative: 20, added: 9 },
      { label: '06/10', cumulativePercent: 56, cumulative: 29, added: 9 },
    ],
    month: [
      { label: 'set/26', cumulativePercent: 38, cumulative: 20, added: 20 },
      { label: 'out/26', cumulativePercent: 56, cumulative: 29, added: 9 },
    ],
  },
  pending: {
    leader: [
      { id: 'pl-1', name: 'Marina Couto', jobRole: 'Coordenadora de Produto', relation: 'Autoavaliação', stage: 'Autoavaliação', stageTone: 'brand', action: 'continue' },
      { id: 'pl-2', name: 'Rafael Nunes', jobRole: 'Designer de Produto', relation: 'Como gestor', stage: 'Avaliação do gestor', stageTone: 'brand', action: 'start' },
      { id: 'pl-3', name: 'Fernanda Alves', jobRole: 'Analista de Dados', relation: 'Como gestor', stage: 'Assinatura pendente', stageTone: 'warning', action: 'sign' },
      { id: 'pl-4', name: 'Bruno Carvalho', jobRole: 'Gerente Comercial', relation: 'Par', stage: 'Avaliação de pares', stageTone: 'gray', action: 'start', blockedReason: 'Etapa ainda não liberada' },
      { id: 'pl-5', name: 'Eduardo Prado', jobRole: 'Desenvolvedor', relation: 'Como gestor', stage: 'Concluído', stageTone: 'success', action: 'done' },
    ],
    collaborator: [
      { id: 'pc-1', name: 'Rafael Nunes', jobRole: 'Designer de Produto', relation: 'Autoavaliação', stage: 'Concluído', stageTone: 'success', action: 'done' },
      { id: 'pc-2', name: 'Lucas Teixeira', jobRole: 'Analista de QA', relation: 'Par', stage: 'Avaliação de pares', stageTone: 'brand', action: 'start' },
      { id: 'pc-3', name: 'Fernanda Alves', jobRole: 'Analista de Dados', relation: 'Par', stage: 'Avaliação de pares', stageTone: 'brand', action: 'continue' },
    ],
  },
  team: [
    { id: 'p06', name: 'Eduardo Prado', jobRole: 'Desenvolvedor', done: 3, total: 3 },
    { id: 'p07', name: 'Rafael Nunes', jobRole: 'Designer de Produto', done: 1, total: 3 },
    { id: 'p08', name: 'Fernanda Alves', jobRole: 'Analista de Dados', done: 0, total: 2 },
    { id: 'p13', name: 'Lucas Teixeira', jobRole: 'Analista de QA', done: 2, total: 2 },
  ],
  calibration: {
    cycleAverage: 76.3,
    rows: [
      { id: 'p01', name: 'Ana Beatriz Souza', bands: [0, 0, 1, 3, 2], givenAverage: 72.4 },
      { id: 'p02', name: 'Bruno Carvalho', bands: [0, 0, 0, 1, 4], givenAverage: 89.1 },
      { id: 'p03', name: 'Marina Couto', bands: [0, 0, 1, 2, 1], givenAverage: 74.8 },
      { id: 'p09', name: 'Gustavo Pires', bands: [0, 1, 1, 0, 0], givenAverage: 48.5 },
      { id: 'p05', name: 'Daniela Rocha', bands: [0, 0, 0, 1, 1], givenAverage: 80.2 },
      { id: 'p06', name: 'Eduardo Prado', bands: [0, 0, 0, 2, 1], givenAverage: 77.9 },
      { id: 'p13', name: 'Lucas Teixeira', bands: [0, 0, 1, 1, 0], givenAverage: 61 },
      { id: 'p11', name: 'Igor Santana', bands: [0, 0, 0, 0, 2], givenAverage: 92 },
      { id: 'p14', name: 'Patrícia Gomes', bands: [0, 0, 0, 1, 0], givenAverage: 70 },
    ],
  },
  terminated: {
    evaluators: [
      { id: 't-1', name: 'Otávio Ramos', jobRole: 'Vendedor', area: 'Operações', terminatedAt: '2026-09-28', reason: 'Pedido de demissão', finished: 1, total: 3 },
      { id: 't-2', name: 'Sílvia Moraes', jobRole: 'Analista de Marketing', area: 'Marketing', terminatedAt: null, finished: 0, total: 2 },
    ],
    evaluated: [
      { id: 't-3', name: 'Tiago Barros', jobRole: 'Estagiário', area: 'Produto', terminatedAt: '2026-10-02', reason: 'Fim de contrato', finished: 2, total: 4 },
      { id: 't-4', name: 'Vera Lopes', jobRole: 'Assistente Administrativa', area: 'Financeiro', terminatedAt: '2026-09-20', reason: 'Dispensa', finished: 3, total: 3 },
    ],
  },
};

export function getEvaluationDashboard(): EvaluationDashboardData {
  return DASHBOARD;
}
