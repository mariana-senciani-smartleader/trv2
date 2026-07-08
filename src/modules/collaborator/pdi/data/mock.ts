import type {
  AiActionSuggestion,
  Competency,
  EvaluationMetrics,
  EvaluationSummary,
  IndicatorOption,
  Person,
} from './types';

const JULIA_AVATAR = 'https://i.pravatar.cc/160?img=45';

export const JULIA: Person = {
  name: 'Julia Roberts',
  role: 'CEO, Administrativo',
  avatarUrl: JULIA_AVATAR,
};

/** Opções canônicas de cada indicador (escala de 4 pontos). */
export const INDICATOR_OPTIONS: IndicatorOption[] = [
  { value: 'model', label: 'É um modelo a ser seguido', weight: 1 },
  { value: 'frequent', label: 'Pratica o valor frequentemente', weight: 0.75 },
  { value: 'partial', label: 'Pratica o valor parcialmente', weight: 0.5 },
  { value: 'none', label: 'Não pratica o valor', weight: 0 },
];

export const EVALUATIONS: EvaluationSummary[] = [
  {
    id: '7650',
    title: 'Avaliação de Desempenho Semestral 2026',
    releasePeriod: 'Período de Avaliação · 01 abr 2026',
    closePeriod: 'Período de Avaliação · Aberto',
    status: 'liberada',
    progressLabel: '1/4',
    progressPercent: 25,
  },
];

export const COMPETENCIES: Competency[] = [
  {
    id: 'lideranca',
    name: 'Liderança',
    description: 'Lidera pelo exemplo, estimulando motivação e reconhecendo o trabalho bem feito.',
    icon: 'flag-01',
    score: 3.0,
    target: 3.0,
    indicators: [
      { id: 'lid-1', description: 'Lidera pelo exemplo, demonstrando atitudes positivas.', accent: 'blue' },
      { id: 'lid-2', description: 'Reconhece e valoriza o trabalho bem feito da equipe.', accent: 'blue' },
    ],
  },
  {
    id: 'comunicacao',
    name: 'Comunicação',
    description: 'Comunica-se de forma clara, ouvindo ativamente e adaptando a mensagem ao público.',
    icon: 'message-chat-circle',
    score: 2.0,
    target: 3.0,
    indicators: [
      { id: 'com-1', description: 'Expressa ideias com clareza e objetividade.', accent: 'green' },
      { id: 'com-2', description: 'Pratica a escuta ativa em conversas e reuniões.', accent: 'green' },
    ],
  },
  {
    id: 'organizacao',
    name: 'Organização',
    description: 'Estrutura o trabalho, define prioridades e cumpre prazos com consistência.',
    icon: 'clipboard-check',
    score: 2.5,
    target: 3.0,
    indicators: [
      { id: 'org-1', description: 'Define prioridades e organiza o próprio tempo.', accent: 'orange' },
      { id: 'org-2', description: 'Preocupa-se com o impacto de suas atividades no trabalho das outras áreas.', accent: 'orange' },
    ],
  },
  {
    id: 'gestao-pessoas',
    name: 'Gestão de Pessoas',
    description: 'Desenvolve, engaja e dá suporte às pessoas do time.',
    icon: 'users-01',
    score: 1.5,
    target: 3.0,
    indicators: [
      { id: 'gp-1', description: 'Apoia o desenvolvimento e o crescimento da equipe.', accent: 'violet' },
      { id: 'gp-2', description: 'Dá feedbacks contínuos e constrói um ambiente de confiança.', accent: 'violet' },
    ],
  },
  {
    id: 'visao-sistemica',
    name: 'Visão Sistêmica',
    description: 'Entende o negócio de ponta a ponta e conecta decisões ao todo.',
    icon: 'globe-02',
    score: 3.0,
    target: 3.0,
    indicators: [
      { id: 'vs-1', description: 'Conecta suas decisões aos objetivos da empresa.', accent: 'gray' },
      { id: 'vs-2', description: 'Antecipa impactos das suas escolhas em outras áreas.', accent: 'gray' },
    ],
  },
];

export const METRICS: EvaluationMetrics = {
  finalScore: 2.4,
  percent: 60,
  scaleLabel: 'Pratica o valor parcialmente',
  companyDeviation: -5.86,
  teamDeviation: -10.0,
};

/* ── Fluxo do Gestor (visão Líder) ─────────────────────────────── */

/** Avaliador (líder logado). */
export const EVALUATOR: Person = JULIA;

/** Avaliado (membro da equipe) no fluxo do gestor. */
export const TEAM_MEMBER: Person = {
  name: 'Angelina Jolie',
  role: 'Diretor de RH, Comercial',
  avatarUrl: 'https://i.pravatar.cc/160?img=47',
};

/** Métricas do relatório consolidado do líder (desvios próprios). */
export const LEADER_METRICS: EvaluationMetrics = {
  finalScore: 2.4,
  percent: 60,
  scaleLabel: 'Pratica o valor parcialmente',
  companyDeviation: -4.93,
  teamDeviation: -6.67,
};

/** Escala (0..4) a partir do percentual (nota/4). */
export function scaleLabelForPercent(percent: number): string {
  if (percent >= 90) return 'É um modelo a ser seguido';
  if (percent >= 70) return 'Pratica o valor frequentemente';
  if (percent >= 45) return 'Pratica o valor parcialmente';
  return 'Não pratica o valor';
}

export interface SelfAssessmentIndicator {
  description: string;
  nota: number;
}

export interface SelfAssessmentRow {
  competency: string;
  nota: number;
  indicators: SelfAssessmentIndicator[];
}

/** Resultado da autoavaliação do avaliado (drawer "Ver Autoavaliação"). Escala 0..4. */
export const SELF_ASSESSMENT: SelfAssessmentRow[] = [
  {
    competency: 'Liderança',
    nota: 2.5,
    indicators: [
      { description: 'Lidera pelo exemplo, demonstrando atitudes positivas.', nota: 2.0 },
      { description: 'Estimula a motivação, em busca de altos padrões de desempenho.', nota: 3.0 },
    ],
  },
  {
    competency: 'Comunicação',
    nota: 3.0,
    indicators: [
      { description: 'Expressa ideias com clareza e objetividade.', nota: 3.0 },
      { description: 'Pratica a escuta ativa em conversas e reuniões.', nota: 3.0 },
    ],
  },
  {
    competency: 'Organização',
    nota: 3.0,
    indicators: [
      { description: 'Define prioridades e organiza o próprio tempo.', nota: 3.0 },
      { description: 'Preocupa-se com o impacto no trabalho das outras áreas.', nota: 3.0 },
    ],
  },
  {
    competency: 'Gestão de Pessoas',
    nota: 3.5,
    indicators: [
      { description: 'Apoia o desenvolvimento e o crescimento da equipe.', nota: 3.5 },
      { description: 'Dá feedbacks contínuos e constrói um ambiente de confiança.', nota: 3.5 },
    ],
  },
  {
    competency: 'Visão Sistêmica',
    nota: 3.0,
    indicators: [
      { description: 'Conecta suas decisões aos objetivos da empresa.', nota: 3.0 },
      { description: 'Antecipa impactos das suas escolhas em outras áreas.', nota: 3.0 },
    ],
  },
];

/** Categorias de feedback (etapa Feedback do gestor). */
export interface FeedbackCategory {
  value: string;
  label: string;
  icon: import('@smartleader/ui').IconName;
  tone: 'orange' | 'success' | 'blue';
  hint: string;
}

export const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  { value: 'melhoria', label: 'Melhoria', icon: 'alert-triangle', tone: 'orange', hint: 'Ideal pra apontar pontos de desenvolvimento com respeito.' },
  { value: 'favoravel', label: 'Favorável', icon: 'thumbs-up', tone: 'success', hint: 'Esta opção é ideal para registrar feedbacks favoráveis do dia a dia.' },
  { value: 'especial', label: 'Especial', icon: 'gift-01', tone: 'blue', hint: 'Pra reconhecer conquistas e marcos especiais.' },
];

export const FEEDBACK_TECHNIQUES = [
  { value: 'comentar', label: 'Apenas comentar' },
  { value: 'sci', label: 'Técnica SCI' },
];

/** Responsável default no fluxo do gestor = o avaliado. */
export const DEFAULT_RESPONSIBLE_LEADER = 'angelina';

/* Sugestões geradas pela SIA · máx. 5. No produto viriam da API com base na
   avaliação corrente + histórico do avaliado, vinculadas à chave
   avaliação × avaliador × avaliado (só regenera pra nova combinação). */
export const AI_SUGGESTIONS: AiActionSuggestion[] = [
  {
    id: 'ai-gp',
    competencyId: 'gestao-pessoas',
    competencyName: 'Gestão de Pessoas',
    title: 'Estabelecer rotina de 1:1 quinzenal com o time',
    develop:
      'Criar uma cadência de conversas individuais pra dar feedback contínuo, entender bloqueios e apoiar o desenvolvimento de cada pessoa.',
    training: 'Trilha · Liderança de Pessoas na prática',
    deadlineOffsetDays: 60,
    competencies: ['Gestão de Pessoas', 'Comunicação'],
  },
  {
    id: 'ai-com',
    competencyId: 'comunicacao',
    competencyName: 'Comunicação',
    title: 'Praticar escuta ativa em reuniões de área',
    develop:
      'Aplicar técnicas de escuta ativa (parafrasear, perguntar antes de concluir) pra melhorar clareza e alinhamento nas reuniões.',
    training: 'Conteúdo · Comunicação assertiva',
    deadlineOffsetDays: 90,
    competencies: ['Comunicação'],
  },
  {
    id: 'ai-org',
    competencyId: 'organizacao',
    competencyName: 'Organização',
    title: 'Implementar ritual semanal de priorização',
    develop:
      'Adotar um método de priorização (ex.: matriz de impacto × esforço) pra organizar entregas e reduzir retrabalho entre áreas.',
    training: 'Conteúdo · Gestão de tempo e prioridades',
    deadlineOffsetDays: 30,
    competencies: ['Organização'],
  },
  {
    id: 'ai-lid',
    competencyId: 'lideranca',
    competencyName: 'Liderança',
    title: 'Dar reconhecimento estruturado às entregas do time',
    develop:
      'Criar o hábito de reconhecer publicamente boas entregas, conectando o reconhecimento a comportamentos e valores da empresa.',
    deadlineOffsetDays: 60,
    competencies: ['Liderança', 'Gestão de Pessoas'],
  },
  {
    id: 'ai-vs',
    competencyId: 'visao-sistemica',
    competencyName: 'Visão Sistêmica',
    title: 'Mapear impactos das decisões nas outras áreas',
    develop:
      'Antes de decisões relevantes, mapear stakeholders e impactos em áreas adjacentes pra fortalecer a visão de ponta a ponta.',
    deadlineOffsetDays: 90,
    competencies: ['Visão Sistêmica', 'Organização'],
  },
];

export const PDI_CATEGORIES = [
  { value: 'tecnica', label: 'Competência técnica' },
  { value: 'comportamental', label: 'Competência comportamental' },
  { value: 'lideranca', label: 'Liderança' },
  { value: 'carreira', label: 'Carreira e sucessão' },
];

export const COMPETENCY_OPTIONS = COMPETENCIES.map((c) => ({ value: c.id, label: c.name }));

/** Responsável pela ação · default = avaliado (autoavaliação → o próprio colaborador). */
export const RESPONSIBLE_OPTIONS = [
  { value: 'julia', label: 'Julia Roberts' },
  { value: 'adam', label: 'Adam Sandler' },
  { value: 'angelina', label: 'Angelina Jolie' },
];

/** Responsável default (o avaliado). */
export const DEFAULT_RESPONSIBLE = 'julia';

/** Presets de prazo (dias) · além de "Personalizado" (data livre). */
export const DEADLINE_PRESETS = [
  { value: '30', label: '30 dias' },
  { value: '60', label: '60 dias' },
  { value: '90', label: '90 dias' },
  { value: 'custom', label: 'Personalizado' },
] as const;

export type DeadlinePreset = (typeof DEADLINE_PRESETS)[number]['value'];

/** Pessoas na coluna "Realizar Avaliação" do kanban (Tela 2). */
export const KANBAN_TODO: Array<Person & { badge?: string }> = [
  { name: 'Adam Sandler', role: 'Diretor Comercial, Comercial', avatarUrl: 'https://i.pravatar.cc/160?img=12', badge: 'Equipe' },
  { name: 'Julia Roberts', role: 'CEO, Administrativo', avatarUrl: JULIA_AVATAR, badge: 'Autoavaliação' },
  { name: 'Angelina Jolie', role: 'Diretor de RH, Comercial', avatarUrl: 'https://i.pravatar.cc/160?img=47', badge: 'Equipe' },
];

export const KANBAN_DONE: Array<Person & { badge?: string }> = [
  { name: 'Brad Pitt', role: 'Diretor de Produção, Produção', avatarUrl: 'https://i.pravatar.cc/160?img=33', badge: 'Equipe' },
];
