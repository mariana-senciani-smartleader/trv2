/* Domínio do fluxo de Avaliação Formal + PDI (colaborador). */

export interface Person {
  name: string;
  role: string;
  avatarUrl: string;
}

export type EvaluationStatus = 'liberada' | 'em-andamento' | 'finalizada';

export interface EvaluationSummary {
  id: string;
  title: string;
  releasePeriod: string;
  closePeriod: string;
  status: EvaluationStatus;
  progressLabel: string;
  progressPercent: number;
}

/** Escolha possível em cada indicador de competência. */
export interface IndicatorOption {
  value: string;
  label: string;
  /** Peso 0..1 usado só pra dar cor/semântica (não afeta a nota mockada). */
  weight: number;
}

export interface Indicator {
  id: string;
  description: string;
  /** Cor da borda lateral · token de tom da SIA. */
  accent: 'blue' | 'green' | 'orange' | 'violet' | 'gray';
}

export interface Competency {
  id: string;
  name: string;
  description: string;
  /** Ícone representativo da categoria (nome do Icon do DS). */
  icon: import('@smartleader/ui').IconName;
  indicators: Indicator[];
  /** Nota final mockada da competência (0..3). */
  score: number;
  /** Meta da competência (0..3). */
  target: number;
}

export interface EvaluationMetrics {
  finalScore: number;
  percent: number;
  scaleLabel: string;
  companyDeviation: number;
  teamDeviation: number;
}

/** Metodologia de cada tarefa · 70:20:10, sem metodologia ou personalizada. */
export type TaskMethodology = 'pratica' | 'social' | 'formal' | 'none' | 'custom';

/** Tarefa sugerida pela SIA dentro de uma ação. */
export interface SuggestedTask {
  title: string;
  methodology: TaskMethodology;
  offsetDays: number;
  /** Trechos-chave da ação a destacar em negrito (ex.: "Agendar 1:1"). */
  highlight?: string[];
}

/** Conteúdo (treinamento) recomendado do catálogo. */
export interface RecommendedContent {
  title: string;
  meta: string;
}

/** Card de sugestão de ação gerado pela CIA/SIA. */
export interface AiActionSuggestion {
  id: string;
  competencyId: string;
  competencyName: string;
  title: string;
  develop: string;
  /** Por que a ação importa agora (justificativa da SIA). */
  why?: string;
  /** Competência principal (rótulo). */
  mainCompetency?: string;
  training?: string;
  deadlineOffsetDays: number;
  competencies: string[];
  /** Tarefas sugeridas (70:20:10). */
  tasks?: SuggestedTask[];
  /** Conteúdo recomendado do catálogo. */
  recommendedContent?: RecommendedContent;
}

/** Competência agrupada num combo, com a nota da avaliação (dá peso à sugestão). */
export interface ComboCompetency {
  name: string;
  /** Nota final da avaliação (0..3). */
  score: number;
  /** Meta da competência (0..3). */
  target: number;
}

/** Sugestão de desenvolvimento gerada pela SIA · agrupa competências próximas
   sob um mesmo tema, com as atividades que atendem o grupo como foco da solução.
   A quantidade de combos escala com o número de competências a desenvolver. */
export interface PdiCombo {
  id: string;
  /** Nome da sugestão (tema do agrupamento). */
  name: string;
  icon: import('@smartleader/ui').IconName;
  /** Tom de acento · chave de ACCENT_VAR. */
  accent: 'blue' | 'green' | 'orange' | 'violet' | 'gray';
  /** Competências agrupadas (com nota) que a sugestão atende. */
  competencies: ComboCompetency[];
  /** Solução-título da sugestão. */
  title: string;
  /** Por que essa sugestão importa agora. */
  why: string;
  /** Atividades foco da solução (70:20:10). */
  activities: SuggestedTask[];
  /** Trilha/treinamento sugerido (herdado da competência principal). */
  training?: string;
  /** Conteúdo recomendado do catálogo (herdado da competência principal). */
  recommendedContent?: RecommendedContent;
  /** Prazo sugerido (offset em dias a partir de hoje). */
  deadlineOffsetDays: number;
}

/** Tarefa concreta de um plano de desenvolvimento. */
export interface PdiTask {
  id: string;
  title: string;
  methodology: TaskMethodology;
  /** Rótulo quando methodology = 'custom'. */
  customLabel?: string;
  /** Prazo da tarefa (dd/mm/aaaa). */
  date: string;
  done: boolean;
}

/** Estado de uma ação de PDI criada/salva. */
export interface PdiAction {
  id: string;
  visibleToCollaborator: boolean;
  visibleToLeader: boolean;
  category: string;
  action: string;
  develop: string;
  /** Por que isso importa agora. */
  why: string;
  deadline: string;
  training: string;
  /** Conteúdo recomendado do catálogo · restaurado ao editar o PDI. */
  recommendedContentTitle?: string;
  recommendedContentMeta?: string;
  competencies: string[];
  /** Competência principal (rótulo). */
  mainCompetency: string;
  /** Tarefas do plano (metodologia 70:20:10). */
  tasks: PdiTask[];
  /** Responsável pela ação · default = avaliado. */
  responsible: string;
  notes: string;
}

/** Respostas do formulário de autoavaliação · indicatorId -> optionValue. */
export type SelfAssessmentAnswers = Record<string, string>;

/** Justificativas · indicatorId -> texto. */
export type SelfAssessmentJustifications = Record<string, string>;
