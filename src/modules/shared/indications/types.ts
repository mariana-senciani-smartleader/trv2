/**
 * Indicações da Avaliação Formal · o avaliado indica quem gostaria que o
 * avaliasse e o líder (ou o admin) valida. Espelha `evaluation_indications` +
 * `evaluation_indication_items` do api-smartleader. Datas em ISO (`AAAA-MM-DD`).
 */

/** Pessoa do cliente · a lista de indicáveis é o cliente inteiro, não só participantes. */
export interface Person {
  id: string;
  name: string;
  jobRole: string;
  department: string;
  /** Unidade (filial) · ajuda a distinguir homônimos na validação. */
  unit: string;
  email: string;
  /** Matrícula. */
  registration: string;
  avatarUrl?: string;
  leaderId: string | null;
  admissionDate: string;
}

/** `who_choose_evaluator` · 0 líderes e admins, 1 só admins. */
export type IndicationValidator = 'leaders-and-admins' | 'admins';

/** `who_can_indicate` · 1 avaliados, 2 avaliadores, 3 ambos. */
export type IndicationAuthor = 'evaluated' | 'evaluators' | 'both';

export type TenureUnit = 'day' | 'month' | 'year';

/** Regras da aba Indicações da avaliação (só a parte que as telas de indicar e validar leem). */
export interface IndicationConfig {
  indicationStart: string | null;
  indicationEnd: string | null;
  validationStart: string | null;
  validationEnd: string | null;
  validatedBy: IndicationValidator;
  employeeCanIndicate: boolean;
  leaderCanIndicate: boolean;
  whoCanIndicate: IndicationAuthor;
  /** `min_evaluators` · indicações obrigatórias. */
  required: number;
  /** `max_evaluators` · obrigatórias + opcionais, ou 0 quando opcionais ficou vazio. */
  maxIndications: number;
  /** Elegibilidade por tempo de casa · só vale com `value > 0`. */
  tenure: { compare: 'less' | 'more'; value: number; unit: TenureUnit };
  /** Quantas vezes um mesmo avaliador pode ser aceito como indicado. */
  maxTimesAccepted: number;
}

export type IndicationStatus = 'accepted' | 'rejected';

/**
 * Trilha de auditoria de um indicado (card 86abjq1m4, "Visão do Sistema") ·
 * cada mudança de status fica registrada com quem e quando.
 */
export type IndicationEventKind = 'indicated' | 'accepted' | 'rejected' | 'acknowledged' | 'undone' | 'rejection-undone';

export interface IndicationEvent {
  kind: IndicationEventKind;
  by: string;
  /** ISO com hora (`AAAA-MM-DDTHH:MM`). */
  at: string;
}

/** Um indicado · `status` nulo = aguardando validação. */
export interface IndicationItem {
  indicatedId: string;
  status: IndicationStatus | null;
  /** O avaliado clicou em "Entendi" na rejeição · some dos círculos e fica bloqueado na lista. */
  unallowed: boolean;
  /** Nome de quem rejeitou. */
  rejectedBy: string | null;
  /** Carimbo "Validado em {data hora} por {nome}" · ISO com hora. */
  resolvedAt: string | null;
  resolvedBy: string | null;
  /** Do mais antigo para o mais recente. */
  history: IndicationEvent[];
}

/** Uma linha por pessoa que indicou (o avaliado). */
export interface Indication {
  id: string;
  evaluatedId: string;
  /** Mensagem do botão "Notificar" · uma por pessoa que indicou, não por indicado. */
  notification: string;
  items: IndicationItem[];
}

/** Par avaliador × avaliado da avaliação. */
export interface EvaluatorPair {
  evaluatorId: string;
  evaluatedId: string;
  /** Par criado (ou sobrescrito) pelo aceite de uma indicação · `is_indication`. */
  viaIndication: boolean;
  /** O par já existia antes do aceite · desfazer devolve o par regular em vez de apagar. */
  regular: boolean;
}

/** Tudo o que uma avaliação com indicações guarda. */
export interface EvaluationIndications {
  evaluationId: string;
  config: IndicationConfig;
  indications: Indication[];
  pairs: EvaluatorPair[];
}
