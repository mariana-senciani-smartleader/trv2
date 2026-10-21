/** Filtro de período do dashboard · meses de 1 a 12, inclusivos. */
export interface TurnoverPeriod {
  year: number;
  startMonth: number;
  endMonth: number;
}

/** Agrupamento do gráfico "Comparativo de status dos colaboradores no período". */
export type ComparisonGrouping = 'period' | 'tenure' | 'age-range';

/** "Ver por" do agrupamento Período. */
export type PeriodGranularity = 'month' | 'year';

/** Uma das três contagens do turnover. */
export type StatusSeriesKey = 'active' | 'entries' | 'exits';

/** Resposta de `turnover/total-counting-graph`. */
export interface TotalCounting {
  active: number;
  entries: number;
  exits: number;
  /** Já em %, com duas casas · calculado no servidor (ver `rules/rate.ts`). */
  turnoverRate: number;
}

/**
 * Resposta de `turnover/comparition-graph`. `null` = sem dado naquele ponto
 * (período que ainda não começou ou anterior ao histórico), diferente de 0.
 * `active` só vem nos agrupamentos Tempo de casa e Faixa etária.
 */
export interface StatusComparison {
  labels: string[];
  active?: Array<number | null>;
  entries: Array<number | null>;
  exits: Array<number | null>;
}

/** Motivos de inativação · ids do legado (`turnover-reasons.mixin.js`). */
export type TurnoverReasonId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface ReasonCount {
  reasonId: TurnoverReasonId;
  count: number;
}

/** Resposta de `turnover/reasons-graph`. */
export interface InactivationsByReason {
  reasons: ReasonCount[];
  totalInactivePeriod: number;
  totalInactiveCompanyWide: number;
}

/** Lista da "Tabela de usuários". */
export type EmployeeListType = 'inactive' | 'active';

export interface TurnoverEmployee {
  id: string;
  name: string;
  jobRole: string;
  email: string;
  /** CPF só com dígitos · a busca aceita com ou sem máscara. */
  document: string;
  avatarUrl?: string;
  /** ISO `YYYY-MM-DD`. */
  entryDate: string;
  /** ISO `YYYY-MM-DD` · só inativos. */
  exitDate?: string;
  /** Só inativos. */
  reasonId?: TurnoverReasonId;
  department?: string;
  subsidiary?: string;
  board?: string;
  sectional?: string;
  cell?: string;
}

/** `allocation` = coluna Lotação (Área, Unidade, Diretoria, Regional e Célula juntas). */
export type EmployeeSortKey = 'name' | 'reason' | 'exitDate' | 'entryDate' | 'allocation';

export type SortDirection = 'asc' | 'desc';

export interface EmployeeSort {
  key: EmployeeSortKey;
  direction: SortDirection;
}

/** Perfil de quem abre a tela · decide o acesso (`rules/access.ts`).
 *
 * `admin-unit` (Administrador comum) entrou com o perfil novo · ele usa o MESMO
 * menu do Admin (`navigation/index.ts`), então Turnover já aparece pra ele e
 * negar o acesso deixaria item morto no menu.
 *
 * ⚠️ **O dado aqui NÃO é recortado por unidade** · o módulo não tem essa noção
 * em lugar nenhum. Ou seja, o Administrador comum enxerga o turnover da conta
 * inteira, e não só o da unidade dele · ao contrário do que vale pra ele no
 * resto do produto. Recortar exige unidade no modelo de dados do Turnover.
 * Pendência do time dono do módulo. */
export type TurnoverViewerProfile = 'superadmin' | 'admin' | 'admin-unit' | 'leader' | 'collaborator';
