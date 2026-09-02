/* Contrato da API · nomes reais de tabela e coluna do `api-smartleader`.
 *
 * PORTÁVEL · zero React.
 *
 * Existe por um motivo específico: os tipos do domínio (`../types.ts`) foram
 * modelados a partir dos prints, e batem na FORMA mas não nos nomes. Sem este
 * arquivo, quem implementa de verdade traduz o modelo duas vezes · uma para ler
 * o protótipo, outra para descobrir o payload.
 *
 * Verificado em 02/09/2026 lendo os models Eloquent. Se a API mudar, este é o
 * arquivo que fica errado primeiro · trate como espelho, não como fonte. */

/** `goal_plan` · a configuração do plano. Origem das Regras do plano de metas. */
export interface GoalPlanPayload {
  id: number;
  name: string;
  current_year: number;
  customer_id: number;
  goal_plan_status_id: number;

  /** Par liga/desliga + valor · é a forma que o `NumericRule` espelha. */
  allow_minimum_goal_count: boolean;
  minimum_goal_count: number;
  allow_maximum_goal_count: boolean;
  maximum_goal_count: number;

  goals_weights_must_total_100: boolean;
  allow_one_time_goals: boolean;

  use_default_range: boolean;
  default_min_range: number;
  default_max_range: number;
  /** Visibilidade de campos de range · a API guarda a lista, não um booleano. */
  editable_fields: string[] | null;

  /**
   * COLUNAS QUE AINDA NÃO EXISTEM · os dois cards em questão.
   *
   * Ficam aqui, e não em `goal_plan_cycle_rules`, porque aquela tabela guarda
   * JANELAS de ciclo (assignment, review, evaluation), com `start_date` e
   * `end_date`. Estas duas são chaves de comportamento do plano, irmãs de
   * `allow_one_time_goals`.
   */
  allow_goal_closure?: boolean;
  require_appraisal_evidence?: boolean;
}

/** `goals_advanced` · a meta em si. */
export interface GoalPayload {
  id: number;
  /** Unidade de medida por código · `6` tem tratamento especial no cronograma. */
  measurement_unit: number;
}

/** `goals_counting` · a apuração de UM mês. É o que a tela de Apurar edita. */
export interface GoalsCountingPayload {
  id: number;
  goals_advanced_id: number;
  /** 1 a 12 · atenção, o protótipo usa índice 0 a 11. */
  target_month: number;
  target_year: number;
  /** Planejado no mês. */
  target_situation: number | null;
  /** Realizado no mês. */
  actual_situation: number | null;
  under_review_situation: number | null;
  status_id: number;
}

/**
 * `goals_attachment` · a evidência do card 86ak6tjyf.
 *
 * O vínculo com `goals_counting_id` é o que o DoD pede ("vinculada à meta e ao
 * período apurado") e ele **já existe** no banco. O que falta é a validação de
 * obrigatoriedade, não a estrutura.
 */
export interface GoalsAttachmentPayload {
  id: number;
  file: string;
  name: string;
  created_date: string;
  created_by: number;
  goals_advanced_id: number;
  goals_counting_id: number | null;
}

/* ---------- Conversões de fronteira ---------- */

/** A API conta mês de 1 a 12; o protótipo indexa de 0 a 11. */
export function monthIndexFromApi(targetMonth: number): number {
  return targetMonth - 1;
}

export function monthIndexToApi(monthIndex: number): number {
  return monthIndex + 1;
}
