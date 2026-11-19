/* Modelo do módulo de Metas · aba Plano de metas.

   Os nomes seguem o invariante 13 (identificadores em EN, copy em PT-BR): o
   módulo é `goals`, a aba é `plan`, e "meta" vira `goal` em todo lugar. */

/** Estado do plano do colaborador · coluna "Plano:" da listagem. */
export type PlanStatus =
  | 'approved'
  | 'awaiting-validation'
  | 'returned'
  | 'started'
  | 'not-started';

/** Estado da apuração · coluna "Apuração:" da listagem. Nem toda linha tem. */
export type AppraisalStatus = 'approved' | 'validate' | 'pending' | 'none';

/**
 * Estado da meta dentro do plano.
 *
 * `closed` é o estado que o card 86ak6ehbg introduz: a meta para de apurar a
 * partir do mês de referência, o resultado até ali é preservado e o peso é
 * liberado pro plano.
 */
export type GoalState = 'active' | 'closed';

/**
 * Um evento no histórico da meta · é o log que o DoD do card 86ak6ehbg pede
 * ("registrados em log com autor, data e mês de referência").
 *
 * Fica na meta, e não numa tabela à parte, porque no protótipo não há backend ·
 * na implementação real isto vem de um endpoint de log.
 */
export interface GoalLogEntry {
  id: string;
  /** ISO. */
  at: string;
  author: string;
  action: 'closed' | 'reactivated' | 'created' | 'appraised';
  /** Frase pronta · o que aconteceu, em linguagem de usuário. */
  detail: string;
  /** Quando o evento é de um mês específico · filtra o histórico da linha. */
  monthIndex?: number;
}

/** Registro do encerramento · alimenta o selo e o log de rastreabilidade. */
export interface GoalClosure {
  /** Mês de referência no formato `YYYY-MM` · limitado ao ciclo vigente. */
  referenceMonth: string;
  reason: string;
  authorName: string;
  /** ISO date da ação. */
  closedAt: string;
}

/**
 * A meta · `goals_advanced` na API.
 *
 * É UM modelo só, de propósito. O plano e o acompanhamento são duas telas da
 * mesma entidade, e mantê-las em modelos separados criava dois donos para peso,
 * título e estado · encerrar a meta no plano não tinha efeito nenhum na
 * apuração dela, que é justamente o que o DoD proíbe.
 */
export interface PlanGoal {
  id: string;
  /** Rótulo sequencial exibido no card ("Meta 01"). */
  code: string;
  title: string;
  weightPercent: number;
  state: GoalState;
  /** Só existe quando `state === 'closed'`. */
  closure?: GoalClosure;
  /**
   * Marca as metas cadastradas DEPOIS de algum encerramento no plano. É o que
   * bloqueia a reativação (cenário 7 do card) · uma vez que exista meta nova,
   * a meta encerrada não volta.
   */
  createdAfterClosure?: boolean;

  /* ---- Lado do acompanhamento · mesma entidade, outra tela ---- */

  /** Unidade de medida · UN, US$, R$. */
  unit: string;
  /** Faixa de atingimento aceita. */
  minPercent: number;
  maxPercent: number;
  /** Data limite do ciclo, já formatada. */
  dueDateLabel: string;
  annualResultPercent: number;
  /** Se a meta melhora subindo ou descendo · define a leitura do desvio. */
  direction: 'up' | 'down';
  /**
   * Como os meses se acumulam · `calc_month_type` na API (`'s'` soma, `'m'`
   * média). Definido na CRIAÇÃO da meta, junto com o objetivo e o período, e
   * não na apuração.
   */
  calcMonthType: 'sum' | 'average';
  /** `goals_counting` · a apuração mês a mês. */
  months: MonthlyAppraisal[];
  /** Histórico de eventos · mais recente primeiro. */
  log: GoalLogEntry[];
}

export interface PlanPerson {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string;
  /** Iniciais + cor quando não há foto. */
  avatarColor?: string;
  isNew?: boolean;
  planStatus: PlanStatus;
  appraisalStatus: AppraisalStatus;
  goals: PlanGoal[];
}

/* ---------- Configurações do plano de metas ---------- */

export type PlanConfigStatus = 'active' | 'draft';

export interface PlanConfig {
  id: string;
  name: string;
  year: number;
  peopleCount: number;
  cycleCount: number;
  status: PlanConfigStatus;
}

/** Regra numérica com liga/desliga próprio (mínimo e máximo de metas). */
export interface NumericRule {
  enabled: boolean;
  value: number;
}

/**
 * Seção "Regras do plano de metas" do formulário de configuração.
 *
 * Espelha colunas de `goal_plan` na API · ver `rules/api-contract.ts` para o
 * nome exato de cada uma. Campo novo aqui só com coluna correspondente lá.
 */
export interface PlanRules {
  /** `allow_minimum_goal_count` + `minimum_goal_count` */
  minGoals: NumericRule;
  /** `allow_maximum_goal_count` + `maximum_goal_count` */
  maxGoals: NumericRule;
  /** `goals_weights_must_total_100` */
  weightsMustTotal100: boolean;
  /** `allow_one_time_goals` */
  allowOneTimeGoals: boolean;
  /**
   * Flag do card 86ak6ehbg · libera Encerrar/Reativar meta no plano.
   * Coluna a criar: `goal_plan.allow_goal_closure`.
   */
  allowClosingGoals: boolean;
  /**
   * Switch do card 86ak6tjyf · exige pelo menos um arquivo de evidência para
   * salvar a apuração de QUALQUER meta do plano (hoje o anexo só existe em meta
   * SMART, e opcional).
   * Coluna a criar: `goal_plan.require_appraisal_evidence`.
   */
  evidenceRequired: boolean;
}

/** Seção "Regras do range de metas" · também colunas de `goal_plan`. */
export interface RangeRules {
  /** `use_default_range`, com `default_min_range` e `default_max_range`. */
  defaultRange: boolean;
  /** `editable_fields` · a API guarda a lista de campos, não um booleano. */
  fieldVisibility: boolean;
}

export interface PlanConfigDraft {
  name: string;
  year: number;
  rules: PlanRules;
  rangeRules: RangeRules;
}

/* ---------- Navegação interna do módulo ---------- */

/** Aba de nível 2 · folder tab conectada ao painel branco. */
export interface FolderTab {
  id: string;
  label: string;
  path: string;
}

/* ---------- Acompanhamento de metas ---------- */

/**
 * Farol do mês, lido contra a FAIXA da meta (mínimo/máximo), não contra o
 * planejado: `below` = abaixo do mínimo, `within` = dentro da faixa,
 * `above` = acima do máximo. É o que explica o print de referência, onde 85% e
 * 90% são ambos vermelhos porque o mínimo da meta é 100%.
 */
export type Farol = 'below' | 'within' | 'above';

/* Mesmo shape do `UploadedFile` do DS (id/name/size em bytes), pra alimentar o
   FileUpload sem tradução. Sem `progress`/`status`: o protótipo não sobe nada,
   o arquivo escolhido já entra como completo.
   Persiste como `goals_attachment`, vinculado a `goals_counting_id`. */
export interface AppraisalAttachment {
  id: string;
  name: string;
  /** Tamanho em bytes. */
  size: number;
  type?: string;
}

/** Uma linha da tabela de apuração · um mês do ciclo. */
/**
 * Números que o SERVIDOR calcula e envia em `months_statistics`.
 *
 * Existe como tipo próprio para deixar explícito que o front é leitor, não
 * autor, destes valores. Recalcular no cliente produz um segundo número para a
 * mesma pergunta, e os dois divergem no arredondamento (a API trunca em 6
 * casas). `null` quando o mês não foi apurado.
 */
export interface MonthStatistics {
  /** `percentage` · atingimento do mês. */
  percentage: number | null;
  /** `diff` · desvio do mês. */
  deviation: number | null;
  /** `real_amount_target` · planejado ACUMULADO até o mês. */
  accumulatedPlanned: number | null;
  /** `real_amount_actual` · realizado ACUMULADO até o mês. */
  accumulatedActual: number | null;
}

/** Uma linha de `goals_counting` · a apuração de um mês. */
export interface MonthlyAppraisal {
  /** 0 = Janeiro. A API usa `target_month` de 1 a 12 · converter na fronteira. */
  monthIndex: number;
  /** `goals_counting.target_situation` */
  planned: number | null;
  /** `goals_counting.actual_situation` */
  actual: number | null;
  /**
   * O que veio do servidor para este mês. `null` enquanto não há apuração
   * salva · nesse caso a tela usa as funções `preview*`, nunca inventa um
   * número e o apresenta como se fosse apurado.
   */
  statistics: MonthStatistics | null;
  attachments: AppraisalAttachment[];
  actionPlanCount: number;
  noteCount: number;
  /**
   * Apuração salva ANTES da ativação do switch de evidência. O card é explícito:
   * a obrigatoriedade não é retroativa, então estas não viram pendência nem são
   * reabertas (cenário 5).
   */
  savedBeforeEvidenceRule?: boolean;
}

/**
 * A meta vista pelo Acompanhamento · a mesma `PlanGoal`, acrescida de quem é o
 * dono e de qual plano ela veio.
 *
 * Derivada, nunca armazenada: o Acompanhamento lista as metas de todas as
 * pessoas do plano, então esses dois campos vêm da pessoa, não da meta.
 */
export interface TrackedGoal extends PlanGoal {
  ownerName: string;
  planName: string;
  /** Id da pessoa dona · necessário para voltar ao plano dela. */
  ownerId: string;
}
