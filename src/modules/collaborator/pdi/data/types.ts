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

/** Card de sugestão de ação gerado pela CIA/SIA. */
export interface AiActionSuggestion {
  id: string;
  competencyId: string;
  competencyName: string;
  title: string;
  develop: string;
  training?: string;
  deadlineOffsetDays: number;
  competencies: string[];
}

/** Estado de uma ação de PDI criada/salva. */
export interface PdiAction {
  id: string;
  visibleToCollaborator: boolean;
  visibleToLeader: boolean;
  category: string;
  action: string;
  develop: string;
  deadline: string;
  training: string;
  competencies: string[];
  /** Responsável pela ação · default = avaliado. */
  responsible: string;
  notes: string;
}

/** Respostas do formulário de autoavaliação · indicatorId -> optionValue. */
export type SelfAssessmentAnswers = Record<string, string>;

/** Justificativas · indicatorId -> texto. */
export type SelfAssessmentJustifications = Record<string, string>;
