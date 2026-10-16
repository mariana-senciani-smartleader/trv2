import type {
  AiActionSuggestion,
  Competency,
  EvaluationMetrics,
  EvaluationSummary,
  Indicator,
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
  {
    /* Exemplo de competência avaliada direto (sem comportamentos) · simula um
       formulário diverso: `indicators` vazio faz a escala aparecer no nível da
       própria competência. */
    id: 'inovacao',
    name: 'Inovação',
    description: 'Propõe melhorias e busca soluções criativas para os desafios do dia a dia.',
    icon: 'lightbulb-02',
    score: 2.5,
    target: 3.0,
    indicators: [],
  },
];

/** Itens avaliáveis de uma competência · os comportamentos (indicadores) ou, se
   não houver, a própria competência (form diverso · avaliação no nível dela). O
   item sintético reusa o shape de Indicator, então a mesma UI de escala serve
   pros dois casos, keyed por `competency.id`. */
export function competencyItems(competency: Competency): Indicator[] {
  if (competency.indicators.length > 0) return competency.indicators;
  /* Item sintético sem descrição · a competência é avaliada direto (a escala
     aparece sem o prompt colorido, o cabeçalho da competência já dá o contexto). */
  return [{ id: competency.id, description: '', accent: 'blue' }];
}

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

/* Análise textual gerada pela SIA (mock). No produto viria da API, com base
   na avaliação corrente + feedbacks recentes do avaliado. A primeira palavra
   ({name}) é preenchida com o primeiro nome do avaliado na view. */
/* Trechos entre **...** são destacados em negrito na view (leitura dinâmica). */
export const SIA_ANALYSIS =
  'apresenta **excelência técnica consistente** e boa colaboração com o time, mas ' +
  'acumula **gaps críticos em comunicação** com stakeholders não-técnicos, **liderança ' +
  'e visão estratégica**. O delta negativo em comunicação combinado com feedbacks ' +
  'qualitativos convergentes indica que este é o **principal bloqueador para a ' +
  'evolução de carreira**. As ações abaixo foram priorizadas para o próximo ciclo.';

/* Sugestões geradas pela SIA · máx. 5. No produto viriam da API com base na
   avaliação corrente + histórico do avaliado, vinculadas à chave
   avaliação × avaliador × avaliado (só regenera pra nova combinação). */
export const AI_SUGGESTIONS: AiActionSuggestion[] = [
  {
    id: 'ai-gp',
    competencyId: 'gestao-pessoas',
    competencyName: 'Gestão de Pessoas',
    mainCompetency: 'Gestão de Pessoas',
    title: 'Estabelecer rotina de 1:1 quinzenal com o time',
    develop:
      'Criar uma cadência de conversas individuais pra dar feedback contínuo, entender bloqueios e apoiar o desenvolvimento de cada pessoa.',
    why:
      'A liderança direta é o principal alavancador de engajamento do time. Uma cadência estruturada de 1:1s cria espaço seguro pra feedback contínuo, antecipa bloqueios e acelera o desenvolvimento individual — reduzindo turnover e retrabalho.',
    training: 'Trilha · Liderança de Pessoas na prática',
    deadlineOffsetDays: 60,
    competencies: ['Gestão de Pessoas', 'Comunicação'],
    tasks: [
      { title: 'Agendar 1:1 quinzenal recorrente com cada pessoa do time', methodology: 'pratica', offsetDays: 15, highlight: ['Agendar 1:1 quinzenal'] },
      { title: 'Compartilhar o roteiro de 1:1 com um par e colher feedback', methodology: 'social', offsetDays: 30, highlight: ['Compartilhar o roteiro', 'colher feedback'] },
      { title: 'Concluir a trilha "Liderança de Pessoas na prática"', methodology: 'formal', offsetDays: 60, highlight: ['Concluir a trilha'] },
    ],
    recommendedContent: { title: 'Liderança de Pessoas na prática', meta: 'Trilha · 6h · disponível no catálogo' },
  },
  {
    id: 'ai-com',
    competencyId: 'comunicacao',
    competencyName: 'Comunicação',
    mainCompetency: 'Comunicação',
    title: 'Praticar escuta ativa em reuniões de área',
    develop:
      'Aplicar técnicas de escuta ativa (parafrasear, perguntar antes de concluir) pra melhorar clareza e alinhamento nas reuniões.',
    why:
      'O delta negativo em comunicação combinado com feedbacks recentes indica que ruídos de alinhamento vêm impactando as entregas. Desenvolver escuta ativa melhora clareza, reduz retrabalho e fortalece a confiança com stakeholders não-técnicos.',
    training: 'Conteúdo · Comunicação assertiva',
    deadlineOffsetDays: 90,
    competencies: ['Comunicação'],
    tasks: [
      { title: 'Aplicar escuta ativa (parafrasear/confirmar) em 1 reunião por semana', methodology: 'pratica', offsetDays: 20, highlight: ['Aplicar escuta ativa'] },
      { title: 'Pedir feedback ao gestor após apresentações-chave', methodology: 'social', offsetDays: 45, highlight: ['Pedir feedback'] },
      { title: 'Fazer o conteúdo "Comunicação assertiva"', methodology: 'formal', offsetDays: 90, highlight: ['Fazer o conteúdo'] },
    ],
    recommendedContent: { title: 'Comunicação assertiva para líderes técnicos', meta: 'Curso · 4h · disponível no catálogo' },
  },
  {
    id: 'ai-org',
    competencyId: 'organizacao',
    competencyName: 'Organização',
    mainCompetency: 'Organização',
    title: 'Implementar ritual semanal de priorização',
    develop:
      'Adotar um método de priorização (ex.: matriz de impacto × esforço) pra organizar entregas e reduzir retrabalho entre áreas.',
    why:
      'A ausência de um ritual de priorização gera retrabalho e entregas fora de sequência. Um método simples e recorrente traz previsibilidade, foco no que gera mais impacto e melhora a coordenação entre áreas.',
    training: 'Conteúdo · Gestão de tempo e prioridades',
    deadlineOffsetDays: 30,
    competencies: ['Organização'],
    tasks: [
      { title: 'Rodar uma matriz impacto × esforço toda segunda-feira', methodology: 'pratica', offsetDays: 15, highlight: ['Rodar uma matriz impacto × esforço'] },
      { title: 'Validar as prioridades da semana com o time em 15 min', methodology: 'social', offsetDays: 30, highlight: ['Validar as prioridades'] },
      { title: 'Assistir "Gestão de tempo e prioridades"', methodology: 'formal', offsetDays: 45, highlight: ['Assistir'] },
    ],
    recommendedContent: { title: 'Gestão de tempo e prioridades', meta: 'Curso · 2h · disponível no catálogo' },
  },
  {
    id: 'ai-lid',
    competencyId: 'lideranca',
    competencyName: 'Liderança',
    mainCompetency: 'Liderança',
    title: 'Dar reconhecimento estruturado às entregas do time',
    develop:
      'Criar o hábito de reconhecer publicamente boas entregas, conectando o reconhecimento a comportamentos e valores da empresa.',
    why:
      'Reconhecimento consistente reforça os comportamentos que a empresa valoriza e sustenta a motivação do time. Estruturar esse hábito conecta desempenho a propósito e fortalece a cultura de alta performance.',
    deadlineOffsetDays: 60,
    competencies: ['Liderança', 'Gestão de Pessoas'],
    tasks: [
      { title: 'Reconhecer publicamente uma entrega por semana na daily/canal', methodology: 'pratica', offsetDays: 15, highlight: ['Reconhecer publicamente'] },
      { title: 'Combinar com pares um padrão de reconhecimento entre áreas', methodology: 'social', offsetDays: 40, highlight: ['Combinar com pares'] },
      { title: 'Estudar frameworks de reconhecimento e cultura', methodology: 'formal', offsetDays: 60, highlight: ['Estudar frameworks'] },
    ],
  },
  {
    id: 'ai-vs',
    competencyId: 'visao-sistemica',
    competencyName: 'Visão Sistêmica',
    mainCompetency: 'Visão Sistêmica',
    title: 'Mapear impactos das decisões nas outras áreas',
    develop:
      'Antes de decisões relevantes, mapear stakeholders e impactos em áreas adjacentes pra fortalecer a visão de ponta a ponta.',
    why:
      'Decisões tomadas sem visão sistêmica geram efeitos colaterais em áreas vizinhas. Mapear stakeholders e impactos antes de decidir amplia a visão de ponta a ponta e reduz conflitos e retrabalho entre times.',
    deadlineOffsetDays: 90,
    competencies: ['Visão Sistêmica', 'Organização'],
    tasks: [
      { title: 'Mapear stakeholders e impactos antes de cada decisão relevante', methodology: 'pratica', offsetDays: 20, highlight: ['Mapear stakeholders e impactos'] },
      { title: 'Rodar um alinhamento com áreas adjacentes a cada decisão-chave', methodology: 'social', offsetDays: 50, highlight: ['Rodar um alinhamento'] },
      { title: 'Estudar pensamento sistêmico aplicado a produto', methodology: 'formal', offsetDays: 90, highlight: ['Estudar pensamento sistêmico'] },
    ],
  },
];

/* Clusters de afinidade · competências "próximas" sob uma mesma frente de
   desenvolvimento. A SIA agrupa as competências a desenvolver nessas frentes e
   a quantidade de combos gerados respeita a escala (1 / 2 / 3). No produto os
   agrupamentos e a copy viriam da API. */
export interface ComboCluster {
  id: string;
  name: string;
  icon: import('@smartleader/ui').IconName;
  accent: 'blue' | 'green' | 'orange' | 'violet' | 'gray';
  /** Competências (ids) que pertencem a esta frente, por afinidade. */
  competencyIds: string[];
  /** Solução-título da frente. */
  title: string;
  /** Por que a frente importa (justificativa do agrupamento). */
  why: string;
  /** Ângulos alternativos usados ao regerar a sugestão (mesmo agrupamento, outra abordagem). */
  alternates: { title: string; why: string }[];
}

export const COMBO_CLUSTERS: ComboCluster[] = [
  {
    id: 'pessoas-lideranca',
    name: 'Liderança & Pessoas',
    icon: 'users-01',
    accent: 'violet',
    competencyIds: ['gestao-pessoas', 'lideranca', 'comunicacao'],
    title: 'Fortalecer liderança de pessoas e comunicação',
    why:
      'Gestão de pessoas e comunicação andam juntas: uma cadência de 1:1s somada à escuta ativa cria espaço pra feedback contínuo, destrava a equipe e reduz ruídos de alinhamento. Tratar as duas na mesma frente acelera o ganho.',
    alternates: [
      {
        title: 'Criar um ritmo de feedback e escuta com o time',
        why:
          'Em vez de tratar liderança e comunicação separadas, ancore as duas num único ritmo de feedback: rounds curtos de escuta ativa nas reuniões e 1:1s objetivos. O hábito sustenta a evolução sem depender de esforço pontual.',
      },
      {
        title: 'Desenvolver influência e clareza como líder',
        why:
          'Foque em como suas mensagens chegam: estruture decisões com clareza pra stakeholders não-técnicos e use os 1:1s pra calibrar. Influência e comunicação crescem juntas quando praticadas no dia a dia.',
      },
    ],
  },
  {
    id: 'organizacao-execucao',
    name: 'Organização & Execução',
    icon: 'clipboard-check',
    accent: 'orange',
    competencyIds: ['organizacao', 'inovacao'],
    title: 'Estruturar priorização e execução com foco',
    why:
      'Organização e inovação se reforçam: um ritual de priorização traz previsibilidade e abre espaço mental pra propor melhorias. A mesma frente reduz retrabalho e libera foco pro que gera mais impacto.',
    alternates: [
      {
        title: 'Reduzir retrabalho com um sistema de prioridades',
        why:
          'Ataque a raiz do retrabalho: um sistema simples de prioridades (impacto × esforço) revisado semanalmente. Com a execução previsível, sobra energia pra experimentar e inovar sem virar caos.',
      },
    ],
  },
  {
    id: 'visao-estrategia',
    name: 'Visão & Estratégia',
    icon: 'globe-02',
    accent: 'gray',
    competencyIds: ['visao-sistemica'],
    title: 'Ampliar a visão sistêmica nas decisões',
    why:
      'Decisões com visão de ponta a ponta reduzem efeitos colaterais entre áreas. Mapear stakeholders e impactos antes de decidir fortalece a coordenação e a estratégia.',
    alternates: [
      {
        title: 'Antecipar impactos antes de decidir',
        why:
          'Transforme visão sistêmica em prática: antes de cada decisão relevante, um checklist rápido de stakeholders e impactos em áreas vizinhas. Pequeno esforço, grande redução de conflito e retrabalho depois.',
      },
    ],
  },
];

/** Metodologia 70:20:10 · rótulo, tom, proporção-alvo e descrição de cada tipo. */
export const METHODOLOGY_OPTIONS = [
  {
    value: 'pratica',
    label: 'Prática',
    title: 'Experiência prática',
    hint: 'Aprender fazendo, no dia a dia',
    color: 'var(--sl-warning-500)',
    weight: 70,
  },
  {
    value: 'social',
    label: 'Social',
    title: 'Aprendizado social',
    hint: 'Com mentores, pares e feedback',
    color: 'var(--sl-brand-600)',
    weight: 20,
  },
  {
    value: 'formal',
    label: 'Formal',
    title: 'Educação formal',
    hint: 'Cursos, leituras, conteúdos',
    color: 'var(--sl-success-500)',
    weight: 10,
  },
] as const;

/** Resultado geral por origem (medidores 0..10) exibido no painel. */
export const CYCLE_LABEL = 'Ciclo 2026.1';

export interface CycleScore {
  key: string;
  label: string;
  value: number;
}

export const CYCLE_SCORES: CycleScore[] = [
  { key: 'auto', label: 'Autoavaliação', value: 9.3 },
  { key: 'gestor', label: 'Gestor', value: 8.0 },
  { key: 'pares', label: 'Pares', value: 7.4 },
  { key: 'consenso', label: 'Consenso', value: 8.2 },
];

/** Competências avaliadas (nota 0..10 + variação vs. ciclo anterior). */
export interface CompetencyScore {
  name: string;
  score: number;
  delta: number;
}

export const COMPETENCY_SCORES: CompetencyScore[] = [
  { name: 'Qualidade técnica', score: 9.2, delta: 0.8 },
  { name: 'Entrega e prazo', score: 8.5, delta: 0.3 },
  { name: 'Comunicação', score: 6.8, delta: -0.5 },
  { name: 'Liderança', score: 6.2, delta: 0.0 },
  { name: 'Colaboração', score: 8.0, delta: 1.1 },
  { name: 'Visão estratégica', score: 5.8, delta: -0.2 },
];

/** Resultados por ano/ciclo · trocar o ano regenera os números no painel. */
export interface YearResults {
  cycleLabel: string;
  scores: CycleScore[];
  competencies: CompetencyScore[];
}

export const YEAR_OPTIONS = ['2026', '2025'] as const;

export const RESULTS_BY_YEAR: Record<string, YearResults> = {
  '2026': {
    cycleLabel: CYCLE_LABEL,
    scores: CYCLE_SCORES,
    competencies: COMPETENCY_SCORES,
  },
  '2025': {
    cycleLabel: 'Ciclo 2025.2',
    scores: [
      { key: 'auto', label: 'Autoavaliação', value: 8.7 },
      { key: 'gestor', label: 'Gestor', value: 7.2 },
      { key: 'pares', label: 'Pares', value: 6.9 },
      { key: 'consenso', label: 'Consenso', value: 7.5 },
    ],
    competencies: [
      { name: 'Qualidade técnica', score: 8.4, delta: 0.4 },
      { name: 'Entrega e prazo', score: 8.2, delta: 0.6 },
      { name: 'Comunicação', score: 7.3, delta: 0.2 },
      { name: 'Liderança', score: 6.5, delta: -0.1 },
      { name: 'Colaboração', score: 6.9, delta: 0.5 },
      { name: 'Visão estratégica', score: 6.0, delta: 0.3 },
    ],
  },
};

/** Feedback qualitativo (citação) exibido no painel do avaliado. `{name}` é
   substituído pelo primeiro nome do avaliado na renderização. */
export interface QualitativeFeedback {
  quote: string;
  author: string;
  role: string;
}

export const QUALITATIVE_FEEDBACKS: QualitativeFeedback[] = [
  {
    quote:
      '{name} entrega código de altíssima qualidade e raramente volta atrás em decisões técnicas. O maior gap está em comunicar suas decisões para o time não-técnico e para stakeholders.',
    author: 'Rafael Lima',
    role: 'Gerente de Engenharia',
  },
  {
    quote:
      'Muito boa de trabalhar junto em pair programming. Poderia ser mais proativa em reuniões de planejamento e trazer mais contexto de negócio para suas estimativas.',
    author: 'Carla Souza',
    role: 'Desenvolvedora Sênior (par)',
  },
  {
    quote:
      'Gostaria que ela assumisse mais iniciativas de mentoria com o time júnior. Tem muito a ensinar mas precisa desenvolver a disposição para isso.',
    author: 'Rafael Lima',
    role: 'Gerente de Engenharia',
  },
];

/** Chips de tema pra "compor" o prompt da SIA · cada um insere uma frase de
   contexto no textarea, dando senso do conteúdo que será gerado. */
export const SIA_PROMPT_CHIPS: {
  label: string;
  icon: import('@smartleader/ui').IconName;
  prompt: string;
  improve: string;
  expand: string;
  tone: 'warning' | 'error' | 'brand' | 'success';
}[] = [
  {
    label: 'Gap técnico',
    icon: 'alert-triangle',
    tone: 'warning',
    prompt: 'Tem apresentado lacunas técnicas que reduzem a autonomia nas entregas e geram dependência do time.',
    improve:
      'Lacunas técnicas limitam autonomia nas entregas e aumentam dependência do time — foco em fortalecer fundamentos e documentação.',
    expand:
      'Tem apresentado lacunas técnicas recorrentes que reduzem autonomia nas entregas, aumentam retrabalho e geram dependência do time. Priorizar desenvolvimento de competências técnicas centrais, pair programming e documentação para ganhar previsibilidade nas entregas.',
  },
  {
    label: 'Atrasos',
    icon: 'clock',
    tone: 'error',
    prompt: 'Tem atrasado entregas com frequência e isso está impactando o planejamento e a confiança do time.',
    improve:
      'Atrasos frequentes nas entregas impactam planejamento e confiança do time — reforçar estimativas, priorização e comunicação de riscos.',
    expand:
      'Tem atrasado entregas com frequência, o que desorganiza o planejamento do time e reduz a confiança dos stakeholders. Trabalhar estimativas mais realistas, quebra de tarefas, priorização explícita e aviso antecipado quando surgirem impedimentos.',
  },
  {
    label: 'Comunicação',
    icon: 'message-smile-circle',
    tone: 'brand',
    prompt: 'Precisa comunicar decisões técnicas de forma mais clara para áreas e stakeholders não-técnicos.',
    improve:
      'Comunicar decisões técnicas com mais clareza para stakeholders não-técnicos, usando linguagem acessível e exemplos concretos.',
    expand:
      'Precisa comunicar decisões técnicas de forma mais clara para áreas e stakeholders não-técnicos. Desenvolver escuta ativa, sínteses objetivas, exemplos do impacto no negócio e alinhamento prévio antes de mudanças que afetem outras equipes.',
  },
  {
    label: 'Liderança',
    icon: 'user-01',
    tone: 'success',
    prompt: 'Está assumindo mais responsabilidades de liderança e precisa desenvolver repertório para conduzir o time.',
    improve:
      'Assumindo mais responsabilidades de liderança — desenvolver repertório para conduzir o time, delegar e dar feedback.',
    expand:
      'Está assumindo mais responsabilidades de liderança e precisa desenvolver repertório para conduzir o time. Focar em delegação efetiva, feedback construtivo, alinhamento de expectativas e criação de ambiente seguro para o time evoluir.',
  },
];

/** Presets de prazo do plano ("Até quando") · dias a partir de hoje. */
export const PLAN_DEADLINE_PRESETS = [
  { value: '30', label: '30 dias', days: 30 },
  { value: '90', label: '90 dias', days: 90 },
  { value: '180', label: '6 meses', days: 180 },
] as const;

export type PlanDeadlinePreset = (typeof PLAN_DEADLINE_PRESETS)[number]['value'] | 'custom';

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
