/**
 * Mock da dashboard da avaliação (Resultados > Overview) · DESCARTA no port (vira
 * a resposta da API). Um conjunto só, usado por qualquer avaliação da lista, com
 * três recortes: o ciclo inteiro (admin), a equipe da gestora Marina Couto e o
 * colaborador Rafael Nunes. Nomes fictícios.
 */
import { ALL_CAPABILITIES, type DashboardCapabilities, type DashboardProfile } from '../rules/dashboard-visibility';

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
  /** Nome do gestor quando ele não está entre os avaliadores (agrupamento por Líder). */
  managerName?: string;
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
  /** Média dos resultados por competência (US-03) · `null` sem resultado. */
  competencePercent: number | null;
  /** Média dos resultados por comportamento (US-03) · `null` sem resultado ou sem comportamentos. */
  behaviorPercent: number | null;
  steps: StepProgressRow[];
}

/** Indicadores de um ciclo já encerrado, no mesmo recorte · base da variação (US-03). */
export interface CycleSnapshot {
  /**
   * Avaliações finalizadas ÷ avaliações, em % (engajamento), no mesmo ponto do
   * prazo em que o ciclo atual está · o final, se o atual já encerrou.
   */
  finishedPercent: number | null;
  averagePercent: number | null;
  competencePercent: number | null;
  behaviorPercent: number | null;
}

/**
 * Ciclo anterior (US-03): a avaliação mais recente do mesmo módulo, já
 * encerrada, que terminou antes do início desta. Mesmos recortes de perfil e de
 * filtro do ciclo atual, senão a variação compara populações diferentes.
 */
export interface PreviousCycle {
  name: string;
  endDate: string | null;
  scopes: Record<DashboardProfile, CycleSnapshot>;
  leaderScopes: Record<'mine' | 'team', CycleSnapshot>;
}

/**
 * Um ciclo no Histórico entre ciclos (US-07/08) · indicadores finais (o atual,
 * os de agora), nos mesmos recortes de perfil e filtros da dashboard.
 */
export interface HistoryCycle {
  id: string;
  name: string;
  startDate: string;
  endDate: string | null;
  scopes: Record<DashboardProfile, CycleSnapshot>;
  leaderScopes: Record<'mine' | 'team', CycleSnapshot>;
}

export interface CycleHistory {
  current: HistoryCycle;
  /** Ciclos finalizados do módulo, do mais recente ao mais antigo · o que o seletor lista. */
  finished: HistoryCycle[];
}

/** Médias de referência do Comparativo entre segmentos (US-06), na ordem do PDF consolidado. */
export type SegmentDimension = 'jobRole' | 'area' | 'unit' | 'board';

export interface SegmentDimensionAverage {
  dimension: SegmentDimension;
  /** Valor da dimensão quando o segmento cabe em um só (ex.: a área "Produção"). */
  group: string | null;
  /** Quantos valores o segmento abrange nesta dimensão · mais de 1 não tem média única. */
  groupCount: number;
  /** Média de todos os avaliados do grupo, não só do segmento · `null` sem grupo único ou sem resultado. */
  averagePercent: number | null;
}

/** Dimensões do "Comparar por" · um ranking com os grupos de cada uma. */
export type ComparisonDimension = 'area' | 'jobRole' | 'unit' | 'board' | 'regional' | 'leader';

/** Abaixo disso o grupo não mostra resultado · com 1 ou 2 avaliados a média identifica a pessoa (US-05). */
export const MIN_GROUP_SIZE = 3;

export interface SegmentGroupResult {
  group: string;
  /** Avaliados do grupo dentro do recorte. */
  count: number;
  /** `null` sem resultado ou quando o grupo é pequeno demais (`count < MIN_GROUP_SIZE`). */
  averagePercent: number | null;
}

/**
 * Comparativo entre segmentos (US-06). A média da empresa é sempre da avaliação
 * inteira, com ou sem filtro. Sem filtro, não há segmento único, mas o ranking
 * por dimensão (`groups`) existe sempre e respeita o filtro, como o resto da dashboard.
 */
export interface SegmentComparison {
  /** Descrição do filtro aplicado · `null` sem filtro. */
  segmentLabel: string | null;
  segmentPercent: number | null;
  segmentCount: number;
  companyPercent: number | null;
  dimensions: SegmentDimensionAverage[];
  groups: Record<ComparisonDimension, SegmentGroupResult[]>;
}

export interface EvaluationDashboardData {
  startDate: string;
  endDate: string | null;
  /** Blocos que o módulo pode mostrar · `ALL_CAPABILITIES` na Formal. */
  capabilities: DashboardCapabilities;
  evaluators: EvaluatorProgress[];
  scopes: Record<DashboardProfile, ScopeSummary>;
  /** Recortes do gestor no seletor do topo · `scopes.leader` é o "Todos". */
  leaderScopes: Record<'mine' | 'team', ScopeSummary>;
  /** `null` quando não há ciclo anterior encerrado · os cards dizem que não há com o que comparar. */
  previousCycle: PreviousCycle | null;
  /** `null` no módulo sem segmentação (`capabilities.segments`). */
  segmentComparison: SegmentComparison | null;
  cycleHistory: CycleHistory;
  trend: { week: TrendBucket[]; month: TrendBucket[] };
  pending: { leader: PendingActionRow[]; collaborator: PendingActionRow[] };
  team: TeamPendingRow[];
  calibration: { cycleAverage: number; rows: CalibrationRow[] };
  terminated: { evaluators: TerminatedRow[]; evaluated: TerminatedRow[] };
  /** Recorte com menos de `MIN_GROUP_SIZE` avaliados (US-05) · notas e percentuais ocultos (`hideResults`). */
  resultsHidden?: boolean;
}

/** Quem é a gestora e quem é o colaborador quando a dashboard é vista como eles. */
export const VIEWER_IDS = { leader: 'p03', collaborator: 'p07' } as const;

export const CALIBRATION_BANDS = ['0–20%', '20–40%', '40–60%', '60–80%', '80–100%'] as const;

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

/** O filtro da Formal na `main` ainda é só visual · sem segmento para comparar. A aba Avaliado com notas é da Massa. */
export const FORMAL_CAPABILITIES: DashboardCapabilities = { ...ALL_CAPABILITIES, segments: false, evaluatedTab: false };

const DASHBOARD: EvaluationDashboardData = {
  startDate: '2026-09-15',
  endDate: '2026-10-31',
  capabilities: FORMAL_CAPABILITIES,
  segmentComparison: null,
  cycleHistory: {
    current: {
      id: 'current',
      name: 'Avaliação anual de desempenho dos colaboradores',
      startDate: '2026-09-15',
      endDate: '2026-10-31',
      scopes: {
        admin: { finishedPercent: 56, averagePercent: 78.45, competencePercent: 74.2, behaviorPercent: 71.8 },
        leader: { finishedPercent: 60, averagePercent: 81.2, competencePercent: 79.6, behaviorPercent: 77.1 },
        collaborator: { finishedPercent: 33, averagePercent: 76, competencePercent: 74.5, behaviorPercent: 72 },
      },
      leaderScopes: {
        mine: { finishedPercent: 57, averagePercent: 79.4, competencePercent: 77.9, behaviorPercent: 75 },
        team: { finishedPercent: 64, averagePercent: 82.6, competencePercent: 81.4, behaviorPercent: 80.2 },
      },
    },
    finished: [
      {
        id: 'h-2026-1',
        name: 'Avaliação de Desempenho 2026 · 1º semestre',
        startDate: '2026-03-02',
        endDate: '2026-06-30',
        scopes: {
          admin: { finishedPercent: 96, averagePercent: 75.1, competencePercent: 72.6, behaviorPercent: 73.4 },
          leader: { finishedPercent: 100, averagePercent: 78.3, competencePercent: 80.9, behaviorPercent: 76.2 },
          collaborator: { finishedPercent: 100, averagePercent: 79, competencePercent: 74.5, behaviorPercent: 75.8 },
        },
        leaderScopes: {
          mine: { finishedPercent: 100, averagePercent: 77.2, competencePercent: 76.4, behaviorPercent: 74.1 },
          team: { finishedPercent: 100, averagePercent: 80.5, competencePercent: 82.7, behaviorPercent: 79.9 },
        },
      },
      {
        id: 'h-2025-2',
        name: 'Avaliação de Desempenho 2025 · 2º semestre',
        startDate: '2025-09-01',
        endDate: '2025-12-12',
        scopes: {
          admin: { finishedPercent: 91, averagePercent: 72.4, competencePercent: 70.1, behaviorPercent: 69.8 },
          leader: { finishedPercent: 95, averagePercent: 74.9, competencePercent: 76.2, behaviorPercent: 72.5 },
          collaborator: { finishedPercent: 100, averagePercent: 73.5, competencePercent: 71, behaviorPercent: 72.2 },
        },
        leaderScopes: {
          mine: { finishedPercent: 100, averagePercent: 73.8, competencePercent: 74.4, behaviorPercent: 70.9 },
          team: { finishedPercent: 92, averagePercent: 76.1, competencePercent: 78.3, behaviorPercent: 74.6 },
        },
      },
      {
        id: 'h-2025-1',
        name: 'Avaliação de Desempenho 2025 · 1º semestre',
        startDate: '2025-03-03',
        endDate: '2025-06-27',
        scopes: {
          admin: { finishedPercent: 88, averagePercent: 70.2, competencePercent: 68.5, behaviorPercent: 67.9 },
          leader: { finishedPercent: 90, averagePercent: 72.1, competencePercent: 73.3, behaviorPercent: 70.4 },
          collaborator: { finishedPercent: 100, averagePercent: 71.2, competencePercent: 69.4, behaviorPercent: 70.1 },
        },
        leaderScopes: {
          mine: { finishedPercent: 100, averagePercent: 71.5, competencePercent: 72.2, behaviorPercent: 69 },
          team: { finishedPercent: 85, averagePercent: 73, competencePercent: 74.8, behaviorPercent: 71.7 },
        },
      },
    ],
  },
  evaluators: EVALUATORS,
  scopes: {
    admin: {
      evaluatedCount: 18,
      averagePercent: 78.45,
      competencePercent: 74.2,
      behaviorPercent: 71.8,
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
      competencePercent: 79.6,
      behaviorPercent: 77.1,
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
      competencePercent: 74.5,
      behaviorPercent: 72.0,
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
      competencePercent: 77.9,
      behaviorPercent: 75.0,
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
      competencePercent: 81.4,
      behaviorPercent: 80.2,
      steps: [
        { id: 'self', name: 'Autoavaliação', expected: 4, completed: 3 },
        { id: 'manager', name: 'Avaliação do gestor', expected: 2, completed: 1 },
        { id: 'peers', name: 'Avaliação de pares', expected: 2, completed: 1 },
        { id: 'consensus', name: 'Consenso', expected: 2, completed: 1 },
      ],
    },
  },
  /* Engajamento no mesmo ponto do prazo do ciclo anterior; resultados finais. */
  previousCycle: {
    name: 'Avaliação de Desempenho 2026 · 1º semestre',
    endDate: '2026-06-30',
    scopes: {
      admin: { finishedPercent: 61, averagePercent: 75.1, competencePercent: 72.6, behaviorPercent: 73.4 },
      leader: { finishedPercent: 66, averagePercent: 78.3, competencePercent: 80.9, behaviorPercent: 76.2 },
      collaborator: { finishedPercent: 67, averagePercent: 79, competencePercent: 74.5, behaviorPercent: 75.8 },
    },
    leaderScopes: {
      mine: { finishedPercent: 75, averagePercent: 77.2, competencePercent: 76.4, behaviorPercent: 74.1 },
      team: { finishedPercent: 58, averagePercent: 80.5, competencePercent: 82.7, behaviorPercent: 79.9 },
    },
  },
  trend: {
    /* Sete semanas do ciclo · o gráfico mostra quatro por vez e as setas andam pelos períodos. */
    week: [
      { label: '15/09', cumulativePercent: 4, cumulative: 2, added: 2 },
      { label: '22/09', cumulativePercent: 10, cumulative: 5, added: 3 },
      { label: '29/09', cumulativePercent: 17, cumulative: 9, added: 4 },
      { label: '06/10', cumulativePercent: 27, cumulative: 14, added: 5 },
      { label: '13/10', cumulativePercent: 38, cumulative: 20, added: 6 },
      { label: '20/10', cumulativePercent: 48, cumulative: 25, added: 5 },
      { label: '27/10', cumulativePercent: 56, cumulative: 29, added: 4 },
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

/** O mock é o mesmo para toda Formal · o id e o nome do ciclo atual vêm da avaliação aberta
    (o id, senão a escolha do histórico, salva por id, vazaria entre avaliações; o nome, para a
    legenda "(atual)" do Histórico não mostrar o nome fixo do mock). */
export function getEvaluationDashboard(evaluationId: string, evaluationName: string): EvaluationDashboardData {
  const { cycleHistory } = DASHBOARD;
  return {
    ...DASHBOARD,
    cycleHistory: { ...cycleHistory, current: { ...cycleHistory.current, id: evaluationId, name: evaluationName } },
  };
}
