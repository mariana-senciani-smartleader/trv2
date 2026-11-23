/* Contratos do protótipo de Avaliação em Massa.

   Espelham o que a produção (ng-app · `bulk-evaluation/*`) manda e recebe, com
   nomes em inglês e camelCase. O de-para campo a campo com a API está no
   PORT.md do módulo. */

/** Códigos da produção: DRAFT 1 · RELEASED 2 · COMPLETED 3 · ARCHIVED 4. */
export type EvaluationStatus = 'draft' | 'released' | 'completed' | 'archived';

/** Faixa da escala final · `min`/`max` só valem com `hasScaleRange` ligado. */
export interface ScaleLevel {
  id: string;
  name: string;
  value: number;
  min: number;
  max: number;
  /** Só a Nova edita · `false` tira a obrigatoriedade da justificativa nesta faixa mesmo com
   *  `isJustificationMandatory` ligado. Ausente = obrigatória (como na produção). */
  requiresJustification?: boolean;
  /** Só a Nova edita · `false` tira o campo de justificativa desta faixa. Ausente = com campo. */
  hasJustification?: boolean;
}

/** Grupo de avaliadores (relação) · os padrões não podem ser renomeados nem excluídos. */
export interface EvaluatorGroup {
  id: string;
  name: string;
  weight: number;
  isActive: boolean;
  isDefault: boolean;
}

export interface Behavior {
  id: string;
  name: string;
  description: string;
  weight: number;
}

export interface Competence {
  id: string;
  name: string;
  description: string;
  weight: number;
  /** Escalas que tornam a justificativa obrigatória nesta competência. */
  mandatoryJustificationScaleIds: string[];
  behaviors: Behavior[];
}

export type VisibilityTiming = 'any-moment' | 'after-evaluating';
export type ShowHide = 'hide' | 'show';
export type EmployeeVisibility = 'hide' | 'show' | 'leader-only';

export interface VisibilitySettings {
  leaderCanViewSelf: boolean;
  leaderCanViewSelfTiming: VisibilityTiming;
  leaderCanViewAllEmployeeEvaluations: boolean;
  leaderCanViewAllEmployeeEvaluationsVisibility: ShowHide;
  employeesCanViewOwnEvaluations: boolean;
  employeesCanViewOwnEvaluationsVisibility: EmployeeVisibility;
  leaderCanViewHierarchy: boolean;
  leaderCanViewConsolidatedReport: boolean;
  leaderCanViewConsolidatedReportVisibility: ShowHide;
  evaluatedCanViewOwnConsolidatedReport: boolean;
  evaluatedCanViewOwnConsolidatedReportVisibility: EmployeeVisibility;
  evaluatorCanSign: boolean;
  evaluatedCanSign: boolean;
}

export interface ReportAudienceSettings {
  individualReport: boolean;
  scaleAnswers: boolean;
  openFieldAnswers: boolean;
}

export interface ReportSettings {
  leader: ReportAudienceSettings;
  employee: ReportAudienceSettings;
}

export type NotificationPeriod = 'weekly' | 'biweekly' | 'monthly';

export interface NotificationSettings {
  subject: string;
  content: string;
  isAutomatic: boolean;
  period: NotificationPeriod;
}

export type TranslationLocale = 'en' | 'es';

/** Chave é o caminho da propriedade (`name`, `scale.<id>`, `competence.<id>.name`...). */
export type Translations = Record<TranslationLocale, Record<string, string>>;

export interface Employee {
  id: string;
  name: string;
  jobRole: string;
  jobLevel: string;
  department: string;
  unit: string | null;
  board: string;
  regional: string;
  admissionDate: string;
  leaderId: string | null;
  avatarColor: string;
  /** Foto do avatar · bancos de fotos do DS (`public/assets/avatars/`, Figma user library DS 4). */
  avatarUrl?: string;
}

/** Um avaliador avalia um avaliado dentro de um grupo (relação). */
export interface Relationship {
  evaluatorId: string;
  evaluatedId: string;
  groupId: string;
}

/** Chave da etapa · `competenceId` ou `competenceId:behaviorId` quando a competência tem comportamentos. */
export type StepKey = string;

/** Respostas de um avaliador numa avaliação. */
export interface EvaluatorAnswers {
  evaluatorId: string;
  /** etapa → avaliado → faixa da escala. */
  allocations: Record<StepKey, Record<string, string>>;
  /** etapa → faixa da escala → justificativa. */
  justifications: Record<StepKey, Record<string, string>>;
  /** Primeira alocação · alimenta a curva "Em progresso" do dashboard. */
  startedAt: string | null;
  finishedAt: string | null;
}

/** Período extra concedido a um avaliador depois do término (ou perto dele). */
export interface ExtraPeriod {
  startDate: string;
  endDate: string;
}

export interface MassEvaluation {
  id: string;
  name: string;
  introduction: string;
  /** ISO `YYYY-MM-DD`. */
  startDate: string;
  endDate: string | null;
  /** Meta esperada de resultado, 0 a 100 %. */
  goal: number;
  status: EvaluationStatus;
  isScoreReleased: boolean;
  createdAt: string;
  hasScaleRange: boolean;
  scales: ScaleLevel[];
  isJustificationEnabled: boolean;
  isJustificationMandatory: boolean;
  /** Só a Nova liga · justificativa obrigatória precisa cumprir `rules/justification.ts`. Ausente = desligada (produção). */
  isMinimumJustificationEnabled?: boolean;
  isCompetenceWeightEnabled: boolean;
  groups: EvaluatorGroup[];
  competences: Competence[];
  visibility: VisibilitySettings;
  report: ReportSettings;
  notification: NotificationSettings;
  translations: Translations;
  relationships: Relationship[];
  answers: EvaluatorAnswers[];
  /** avaliador → período extra. */
  extraPeriods: Record<string, ExtraPeriod>;
  /** Nova · modelo de origem (de mercado ou salvo), quando criada a partir de um. */
  templateId?: string | null;
}

/** Dados do primeiro passo do modal de criação. */
export interface EvaluationBasics {
  name: string;
  introduction: string;
  startDate: string;
  endDate: string | null;
}

/** Escrita no rascunho do formulário · sempre por função, para não perder edição concorrente entre cards. */
export type DraftUpdater = (update: (current: MassEvaluation) => MassEvaluation) => void;

/** Modelo de avaliação · a configuração reutilizável, sem período, participantes nem respostas. */
export interface EvaluationTemplate {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  /** Avaliação de onde o modelo saiu, quando salvo a partir de uma. */
  sourceEvaluationId: string | null;
  config: TemplateConfig;
  /** Presente só nos modelos de mercado (prontos, não editáveis). */
  market?: MarketTemplateInfo;
}

/** Modelo de mercado · rótulo curto e o que ele já define, para a Revisão. */
export interface MarketTemplateInfo {
  badge: string;
  highlights: string[];
}

export type TemplateConfig = Pick<
  MassEvaluation,
  | 'introduction'
  | 'goal'
  | 'hasScaleRange'
  | 'scales'
  | 'isJustificationEnabled'
  | 'isJustificationMandatory'
  | 'isMinimumJustificationEnabled'
  | 'isCompetenceWeightEnabled'
  | 'groups'
  | 'competences'
  | 'visibility'
  | 'report'
  | 'notification'
  | 'translations'
>;
