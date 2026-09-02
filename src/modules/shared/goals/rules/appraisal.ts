import type { Farol, MonthStatistics, MonthlyAppraisal, TrackedGoal } from '../types';

/* Regras da apuração mensal · cards 86ak6ehbg e 86ak6tjyf.
 *
 * PORTÁVEL · zero React.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * QUEM É O DONO DA CONTA
 *
 * O servidor calcula atingimento, desvio e acumulado, e os envia em
 * `months_statistics` (ver `api-contract.ts`). O front é LEITOR desses números.
 *
 * As funções aqui estão divididas por essa fronteira, e o nome declara a
 * intenção de propósito · misturar as duas é o erro que produz dois números
 * para a mesma pergunta, divergentes no arredondamento:
 *
 *   saved*    lê o que o servidor apurou. É a verdade.
 *   preview*  calcula localmente. Serve APENAS para refletir edição ainda não
 *             salva, que o servidor não tem como conhecer.
 *
 * Nada em `preview*` deve ser exibido como resultado apurado, nem persistido.
 * ───────────────────────────────────────────────────────────────────────────── */

/* ---------- Leitura · o servidor é o dono ---------- */

export function savedPercent(month: MonthlyAppraisal): number | null {
  return month.statistics?.percentage ?? null;
}

export function savedDeviation(month: MonthlyAppraisal): number | null {
  return month.statistics?.deviation ?? null;
}

/** Acumulado até o mês, como o servidor mandou. */
export function savedAccumulated(
  month: MonthlyAppraisal,
): { planned: number; actual: number; deviation: number } | null {
  const stats = month.statistics;
  if (!stats || stats.accumulatedPlanned === null || stats.accumulatedActual === null) return null;
  return {
    planned: stats.accumulatedPlanned,
    actual: stats.accumulatedActual,
    deviation: stats.accumulatedActual - stats.accumulatedPlanned,
  };
}

/* ---------- Pré-visualização · só para edição não salva ---------- */

export function previewPercent(planned: number | null, actual: number | null): number | null {
  if (planned === null || actual === null || planned === 0) return null;
  return (actual / planned) * 100;
}

export function previewDeviation(planned: number | null, actual: number | null): number | null {
  if (planned === null || actual === null) return null;
  return actual - planned;
}

/** Um mês em edição · o que a tela tem antes de salvar. */
export interface MonthEdit {
  monthIndex: number;
  planned: number | null;
  actual: number | null;
}

/**
 * Acumulado até o mês considerando as edições em tela.
 *
 * Só existe porque a tabela de apuração mostra o acumulado reagindo ao que o
 * usuário digita. Depois de salvar, quem manda é `savedAccumulated`.
 */
export function previewAccumulated(goal: TrackedGoal, upToIndex: number, edits: MonthEdit[]) {
  const byIndex = new Map(edits.map((edit) => [edit.monthIndex, edit]));
  let planned = 0;
  let actual = 0;
  for (const month of goal.months) {
    if (month.monthIndex > upToIndex) break;
    const edit = byIndex.get(month.monthIndex);
    planned += (edit ? edit.planned : month.planned) ?? 0;
    actual += (edit ? edit.actual : month.actual) ?? 0;
  }
  return { planned, actual, deviation: actual - planned };
}

/* ---------- Farol ---------- */

/**
 * Farol lido contra a FAIXA da meta (mínimo/máximo), não contra o planejado.
 *
 * É o que explica os prints de referência, onde 85% e 90% são ambos vermelhos
 * porque o mínimo da meta é 100%. Qualquer regra baseada em "% do planejado"
 * erra esse caso.
 *
 * Recebe o percentual em vez do mês, para servir tanto ao valor apurado quanto
 * à pré-visualização · e para não decidir sozinho de qual das duas fontes ler.
 *
 * A CONFERIR na implementação real: `months_statistics.status { id, label }`
 * pode já ser o farol do servidor. Se for, esta função vira fallback de
 * pré-visualização, como as `preview*`.
 */
export function farolFor(
  percent: number | null,
  goal: Pick<TrackedGoal, 'minPercent' | 'maxPercent'>,
): Farol | null {
  if (percent === null) return null;
  if (percent < goal.minPercent) return 'below';
  if (percent > goal.maxPercent) return 'above';
  return 'within';
}

/* ---------- Meses e evidência ---------- */

/**
 * Meses que a tela abre para apuração · TODOS os do ciclo.
 *
 * Não se "acrescenta" lançamento: as doze linhas de `goals_counting` nascem
 * junto com a meta, e apurar é preencher `actual_situation` numa linha que já
 * existe. A resposta do endpoint de countings devolve as doze, com
 * `actual_situation: null` nas ainda não apuradas.
 *
 * A versão anterior derivava as linhas de onde havia dado, o que deixava a meta
 * sem apuração com um mês só e tornava impossível lançar num mês novo.
 */
export function appraisableMonths(goal: TrackedGoal): MonthlyAppraisal[] {
  return goal.months;
}

/**
 * O mês aceita lançamento?
 *
 * Meta encerrada congela os meses posteriores ao de referência · eles continuam
 * na tabela, porque o histórico não some, mas não recebem edição.
 */
export function isMonthEditable(goal: TrackedGoal, monthIndex: number): boolean {
  if (goal.state !== 'closed' || !goal.closure) return true;
  const referenceIndex = Number(goal.closure.referenceMonth.split('-')[1]) - 1;
  return monthIndex <= referenceIndex;
}

/** Estado de um mês em edição · o que a tela sabe antes de salvar. */
export interface AppraisalDraft {
  attachments: unknown[];
  /** Apuração salva antes da ativação do switch de evidência. */
  savedBeforeEvidenceRule: boolean;
}

/**
 * Evidência é exigida nesta linha? · card 86ak6tjyf.
 *
 * A obrigatoriedade **não é retroativa**: apuração salva antes da ativação do
 * switch segue válida e não vira pendência (cenário 5). Só o que for lançado a
 * partir da ativação precisa de arquivo.
 */
export function needsEvidence(draft: AppraisalDraft, evidenceRequired: boolean): boolean {
  if (!evidenceRequired) return false;
  if (draft.savedBeforeEvidenceRule) return false;
  return draft.attachments.length === 0;
}

/** A apuração inteira está travada? · qualquer linha sem a evidência exigida. */
export function isAppraisalBlocked(
  drafts: AppraisalDraft[],
  evidenceRequired: boolean,
): boolean {
  return drafts.some((draft) => needsEvidence(draft, evidenceRequired));
}

/**
 * Monta o que o SERVIDOR devolveria para um mês recém-salvo.
 *
 * Vive aqui, e não no store, porque é a definição de cada número · mas é
 * andaime do protótipo: na implementação real, estes valores chegam na resposta
 * do salvamento e esta função deixa de existir.
 */
export function simulateServerStatistics(
  goal: TrackedGoal,
  monthIndex: number,
  edits: MonthEdit[],
): MonthStatistics {
  const edit = edits.find((e) => e.monthIndex === monthIndex);
  const planned = edit?.planned ?? goal.months[monthIndex].planned;
  const actual = edit?.actual ?? goal.months[monthIndex].actual;
  const acc = previewAccumulated(goal, monthIndex, edits);
  return {
    percentage: previewPercent(planned, actual),
    deviation: previewDeviation(planned, actual),
    accumulatedPlanned: acc.planned,
    accumulatedActual: acc.actual,
  };
}
