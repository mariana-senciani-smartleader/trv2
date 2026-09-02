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

/** Registro do encerramento · alimenta o selo e o log de rastreabilidade. */
export interface GoalClosure {
  /** Mês de referência no formato `YYYY-MM` · limitado ao ciclo vigente. */
  referenceMonth: string;
  reason: string;
  authorName: string;
  /** ISO date da ação. */
  closedAt: string;
}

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

/** Seção "Regras do plano de metas" do formulário de configuração. */
export interface PlanRules {
  minGoals: NumericRule;
  maxGoals: NumericRule;
  weightsMustTotal100: boolean;
  allowOneOffGoals: boolean;
  /** Flag do card 86ak6ehbg · libera Encerrar/Reativar meta no plano. */
  allowClosingGoals: boolean;
  /**
   * Switch do card 86ak6tjyf · exige pelo menos um arquivo de evidência para
   * salvar a apuração de QUALQUER meta do plano (hoje o anexo só existe em meta
   * SMART, e opcional).
   */
  evidenceRequired: boolean;
}

/** Seção "Regras do range de metas". */
export interface RangeRules {
  defaultRange: boolean;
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
   o arquivo escolhido já entra como completo. */
export interface AppraisalAttachment {
  id: string;
  name: string;
  /** Tamanho em bytes. */
  size: number;
  type?: string;
}

/** Uma linha da tabela de apuração · um mês do ciclo. */
export interface MonthlyAppraisal {
  /** 0 = Janeiro. */
  monthIndex: number;
  planned: number | null;
  actual: number | null;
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

export interface TrackedGoal {
  id: string;
  title: string;
  ownerName: string;
  /** Unidade de medida · UN, US$, R$. */
  unit: string;
  weight: number;
  planName: string;
  /** Faixa de atingimento aceita (mínimo e máximo). */
  minPercent: number;
  maxPercent: number;
  /** Data limite do ciclo, já formatada. */
  dueDateLabel: string;
  annualResultPercent: number;
  /** Se a meta melhora subindo ou descendo · define a leitura do desvio. */
  direction: 'up' | 'down';
  months: MonthlyAppraisal[];
}
