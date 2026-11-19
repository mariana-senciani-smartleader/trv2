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
  /** String, não id · vem de `goalPlanStatus->name`. DRAFT=1, ACTIVE=2. */
  status: string;
  /** Contagens que a listagem de configurações exibe. */
  employee_count: number | null;
  cycle_count: number | null;
  is_current_plan: boolean;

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
  /**
   * Como os meses se acumulam · `'s'` soma, `'m'` média.
   *
   * Definido na CRIAÇÃO da meta, junto com objetivo e período. O `planejado` de
   * cada mês vem daí, e por isso a tela de apuração **não** o edita · lá só se
   * lança o realizado.
   *
   * Campo com histórico de bug no produto: existe um comando
   * `FixGoalPlanCountingsCalcMonthType` no backend para corrigir metas criadas
   * com valor errado. Tratar com cuidado.
   */
  calc_month_type: 's' | 'm';
}

/* ---------- Como a apuração nasce ----------
 *
 * Verificado em `storage/api-docs/goal/goals/countings/get.md`, com resposta
 * real de exemplo. Duas coisas que o protótipo tinha errado:
 *
 * 1. **As doze linhas já existem.** `GET /goals/{id}/countings/{year}/show`
 *    devolve as doze, e as ainda não apuradas vêm com `actual_situation: null`.
 *    Não se cria lançamento · apurar é preencher uma linha que já nasceu com a
 *    meta.
 *
 * 2. **Os meses seguem o ANO FISCAL, não o calendário.** No exemplo da doc,
 *    `month_number: 1` é *Abril*. O mês inicial vem de `CustomerConfigValue`
 *    (config 2), e o `GoalPlanResources` usa o mesmo valor para calcular o ano
 *    fiscal corrente. O protótipo assume Jan-Dez · a grade e a tabela precisam
 *    dessa configuração antes de valerem para todo cliente.
 */

/** `goals_counting` · a TABELA da apuração de um mês. */
export interface GoalsCountingRow {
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
 * O que o FRONT realmente recebe por mês · `months_statistics`.
 *
 * NÃO é a tabela. É um array calculado por `GoalHelper::monthsStatistics()` e
 * embutido no recurso da meta. Verificado em `app/Helpers/Goal/GoalHelper.php`.
 *
 * Três coisas aqui contradizem o protótipo, e valem mais que o resto deste
 * arquivo:
 *
 * 1. `percentage` e `diff` **já vêm calculados** do servidor. As funções
 *    `monthPercent()` e `monthDeviation()` de `rules/appraisal.ts` recomputam
 *    isso no front · na implementação real, consumir o campo em vez de
 *    recalcular, senão as duas contas divergem no arredondamento.
 * 2. `amount_*` vêm como **string já formatada em pt-BR** ("1.000,00"), com um
 *    gêmeo `real_amount_*` numérico para export. Aplicar `decimal2()` em cima
 *    formata duas vezes.
 * 3. `percentage` tem **6 casas decimais** · é a origem do `10.000000%` dos
 *    cards de resultado, que eu havia tratado como escolha de exibição.
 */
export interface MonthStatisticsPayload {
  goals_counting_id: number;
  /** 1 a 12. */
  target_month: number;
  /** Atingimento do mês, 6 casas, como string. Não recalcular no front. */
  percentage: string;
  /** Formatado pt-BR para exibição. */
  amount_actual: string;
  amount_target: string;
  /** Numérico cru · use este para qualquer conta. */
  real_amount_actual: number;
  real_amount_target: number;
  actual_situation: string | null;
  target_situation: number | null;
  /** Desvio, já calculado. */
  diff: string;
  amount_diff: string;
  real_amount_diff: number;
  amount_child_month: number;
  /**
   * Plano de ação · Fato, Causa, Ação. É a coluna "Plano de ação" da tela de
   * apuração, que o protótipo renderiza como contador. `null` quando vazio.
   */
  fca: unknown[] | null;
  /** Metas de escala usam item em vez de valor · tipo que o protótipo não cobre. */
  scale_actual: unknown;
  scale_target: unknown;
  /**
   * Status do mês. Provável origem do FAROL da tela · o protótipo deriva o
   * farol da faixa da meta, e isto precisa ser conferido contra uma resposta
   * real antes de implementar.
   */
  status: { id: number; label: string } | null;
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
  /** Nome do arquivo no storage. */
  file: string;
  name: string;
  /**
   * URL assinada e **TEMPORÁRIA · 60 minutos** (`Storage::temporaryUrl`).
   * Tela aberta por mais de uma hora fica com link morto · precisa recarregar
   * a lista, não guardar a URL.
   */
  url: string;
  created_date: string;
  created_by: number;
  goals_advanced_id: number;
  goals_counting_id: number | null;
  /* NÃO existe `size`. O `FileUpload` do DS pede tamanho em bytes, então ou a
     tela deixa de exibir o tamanho, ou a API passa a devolver. */
}

/* ---------- Conversões de fronteira ---------- */

/** A API conta mês de 1 a 12; o protótipo indexa de 0 a 11. */
export function monthIndexFromApi(targetMonth: number): number {
  return targetMonth - 1;
}

export function monthIndexToApi(monthIndex: number): number {
  return monthIndex + 1;
}
