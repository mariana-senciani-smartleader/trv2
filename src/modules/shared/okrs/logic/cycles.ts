import type { Cycle, CycleStatus } from '../types';

/**
 * Antecipação máxima do início de um ciclo em relação ao fim do anterior (card OKR V2 ·
 * Criação de Ciclo). Limite de CRIAÇÃO · a janela de ajuste depois do fim é derivada por
 * mês de calendário (ver `getAdjustmentDeadline`).
 */
export const CYCLE_TRANSITION_DAYS = 30;
/** Máximo de ciclos ativos simultâneos. */
export const MAX_ACTIVE_CYCLES = 2;
const DAY_MS = 86_400_000;

export type CycleValidationMode = 'create' | 'copy' | 'edit';

export interface CycleDateInput {
  /** ISO string. */
  startDate: string;
  /** ISO string. */
  endDate: string;
}

/**
 * Valida as regras de coexistência de ciclos do card OKR V2 (Criação de Ciclo).
 * Retorna a mensagem do **primeiro** erro na ordem 5.1 → 5.2 → 5.3, ou `null` se válido.
 *
 * Premissas (alinhadas com o PO):
 * - `existingCycles` já deve excluir ciclos soft-deleted e vir com o status EFETIVO
 *   aplicado (ver `withEffectiveStatus`), então ciclos em standby (início futuro) já não
 *   contam como ativos · exatamente o que o Cenário 17 do card pede.
 * - `mode === 'edit'` aplica só a consistência de datas (5.1); máximo-2-ativos e janela
 *   de transição são regras de criação, não de edição de metadados.
 * - A janela de transição conta contra o ciclo de **maior data de fim** já cadastrado.
 */
export function validateCycleDates(
  input: CycleDateInput,
  existingCycles: Cycle[],
  mode: CycleValidationMode,
): string | null {
  const start = new Date(input.startDate).getTime();
  const end = new Date(input.endDate).getTime();

  // 5.1 · data de encerramento posterior à de início (vale para create, copy e edit).
  if (end <= start) {
    return 'A data de encerramento deve ser posterior à data de início.';
  }

  // Meses redondos (regra de negócio · não numerada no card): o ciclo cobre meses
  // INTEIROS, começando no dia 1 e terminando no último dia do mês. Independe da duração
  // configurada pelo cliente · mensal, bimestral, trimestral, quadrimestral, semestral ou
  // anual · e é o que sustenta as outras regras: a janela de ajuste é um mês de calendário
  // (`getAdjustmentDeadline`), então ciclo que termina no meio do mês deixaria o ajuste do
  // sucessor pela metade. Vale para create, copy e edit · é a forma do ciclo, não metadado.
  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);
  if (startDate.getDate() !== 1 || !isLastDayOfMonth(endDate)) {
    const suggestedStart = firstDayOfMonth(startDate);
    const suggestedEnd = lastDayOfMonth(endDate);
    return `O ciclo deve cobrir meses inteiros: início no dia 1 e fim no último dia do mês. Para o período escolhido, use ${formatDate(suggestedStart.getTime())} a ${formatDate(suggestedEnd.getTime())}.`;
  }

  // Edição mexe só em metadados · não recai sobre máximo-ativos nem janela.
  if (mode === 'edit') return null;

  // 5.2 · no máximo 2 ciclos ativos SIMULTANEAMENTE (sobreposição temporal).
  // Não é contagem de quantos ciclos existem · a sobreposição planejada (último mês
  // do ciclo anterior com o primeiro do novo) é esperada e gera 2 ativos ao mesmo
  // tempo, o que é permitido. Bloqueia só se em ALGUM instante houver 3+ sobrepostos.
  // Encerrados/excluídos não contam (`status === 'active'` apenas).
  const activeIntervals = existingCycles
    .filter(c => c.status === 'active')
    .map(c => ({ start: new Date(c.startDate).getTime(), end: new Date(c.endDate).getTime() }));
  activeIntervals.push({ start, end });
  if (maxConcurrent(activeIntervals) > MAX_ACTIVE_CYCLES) {
    return `Limite de ${MAX_ACTIVE_CYCLES} ciclos ativos simultâneos atingido. A nova configuração de datas faria ${MAX_ACTIVE_CYCLES + 1} ciclos coexistirem ao mesmo tempo.`;
  }

  // 5.3 · janela de início contra o ciclo de maior data de fim.
  // O teto é refEnd + 1 dia (ciclo CONTÍGUO), não refEnd: o sucessor natural começa no dia
  // seguinte ao fim do anterior, seja o ciclo mensal, trimestral, semestral ou anual (ex.
  // trimestral: fim 30/09 → sucessor 01/10). Sem esse +1 dia era impossível criar o ciclo
  // seguinte · a regra só aceitava início com sobreposição de datas, e o usuário compensava
  // esticando o ciclo na mão (o "trimestre" de 4 meses). A sobreposição de 1 mês da regra
  // de negócio continua existindo, mas como janela de AJUSTE derivada (ver
  // `getAdjustmentDeadline`), não como data.
  // O piso de 30 dias antes segue valendo · quem quiser antecipar o início ainda pode.
  if (existingCycles.length > 0) {
    const ref = existingCycles.reduce((latest, c) =>
      new Date(c.endDate).getTime() > new Date(latest.endDate).getTime() ? c : latest,
    );
    const refEnd = new Date(ref.endDate).getTime();
    /* A conta da janela saiu daqui pra `getCycleStartWindow` · é a MESMA regra que o
       formulário usa pra desabilitar o que não serve, e duas cópias dela divergiriam
       na primeira vez que alguém mexesse no prazo. */
    const { from, to } = getCycleStartWindow(ref.endDate);
    const windowStart = from.getTime();
    const windowEnd = to.getTime();
    if (start > windowEnd || start < windowStart) {
      return `O novo ciclo deve iniciar entre ${formatDate(windowStart)} e ${formatDate(windowEnd)}. O ciclo anterior (${ref.name}) termina em ${formatDate(refEnd)}, e o período de transição máximo é de ${CYCLE_TRANSITION_DAYS} dias.`;
    }
  }

  return null;
}

/**
 * Janela em que um ciclo novo pode COMEÇAR, contra o ciclo de maior data de fim.
 *
 * Do fim do anterior menos `CYCLE_TRANSITION_DAYS` (antecipar é permitido) até o dia
 * seguinte a ele (o sucessor contíguo). Exportada porque é a mesma pergunta que o
 * formulário faz pra desabilitar o que não serve · sem isso, a regra só aparece como
 * erro DEPOIS do Salvar, e o usuário descobre o limite errando.
 */
export function getCycleStartWindow(referenceEndDate: string): { from: Date; to: Date } {
  const refEnd = new Date(referenceEndDate).getTime();
  return {
    from: new Date(refEnd - CYCLE_TRANSITION_DAYS * DAY_MS),
    to: new Date(refEnd + DAY_MS),
  };
}

/**
 * A mesma janela em MESES inteiros · o seletor de período commita o dia 1 do mês, então
 * um mês só serve de início se o dia 1 DELE couber na janela.
 *
 * A diferença não é teórica: com o anterior terminando em 30/09, a janela abre em 31/08,
 * e setembro inteiro seria oferecido enquanto 01/09 cai fora dela · o Salvar recusaria o
 * que o calendário tinha acabado de permitir. Quando o recuo de 30 dias não cai num dia
 * 1, o primeiro mês elegível é o seguinte.
 */
export function getCycleStartMonthWindow(referenceEndDate: string): { from: Date; to: Date } {
  const { from, to } = getCycleStartWindow(referenceEndDate);
  const firstEligible =
    from.getDate() === 1 ? from : new Date(from.getFullYear(), from.getMonth() + 1, 1);
  return { from: firstEligible, to };
}

/**
 * Durações que a empresa pode configurar para um ciclo (card OKR V2 · Criação de
 * Ciclo). A lista já aparecia escrita por extenso em dois comentários desta
 * mesma regra · aqui ela deixa de ser prosa e passa a ser o que a tela oferece.
 *
 * Não é enum de banco nem campo do ciclo: o ciclo guarda datas, e a duração é só
 * o caminho mais curto até elas. Duas empresas com "Trimestral" guardam o mesmo
 * que quem escolheu os três meses na mão.
 */
export const CYCLE_DURATIONS: ReadonlyArray<{ label: string; months: number }> = [
  { label: 'Mensal', months: 1 },
  { label: 'Bimestral', months: 2 },
  { label: 'Trimestral', months: 3 },
  { label: 'Quadrimestral', months: 4 },
  { label: 'Semestral', months: 6 },
  { label: 'Anual', months: 12 },
];

/**
 * Período de um ciclo de `months` meses a partir de `start` · do dia 1 ao ÚLTIMO
 * dia do último mês, que é a forma que a regra de meses redondos exige.
 *
 * O fim sai de `new Date(ano, mês + months, 0)`: o dia 0 do mês seguinte ao último
 * é o último dia dele. Fevereiro bissexto e a virada de ano saem certos daí, sem
 * tabela de dias nem condicional de ano.
 */
export function cycleRangeFromDuration(
  start: Date,
  months: number,
): { start: Date; end: Date } {
  const primeiro = new Date(start.getFullYear(), start.getMonth(), 1);
  return {
    start: primeiro,
    end: new Date(primeiro.getFullYear(), primeiro.getMonth() + months, 0),
  };
}

/** Data pt-BR a partir de um timestamp · usada nas mensagens de validação. */
function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('pt-BR');
}

function firstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Dia 0 do mês seguinte = último dia do mês de `date` · cobre 28/29/30/31 sem tabela. */
function lastDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/** Exportado também para o formulário de ciclo desabilitar os dias que não servem
 *  de FIM · a regra de meses inteiros deixa de ser erro no Salvar e vira clique
 *  impossível no calendário. */
export function isLastDayOfMonth(date: Date): boolean {
  return date.getDate() === lastDayOfMonth(date).getDate();
}

/**
 * Fim da janela de AJUSTE que o ciclo sucessor abre para o anterior: o primeiro mês do
 * sucessor é período de ajuste do ciclo que terminou (regra de negócio). Retorna o
 * ÚLTIMO dia ajustável · o dia 0 do mês seguinte ao início do sucessor.
 *
 * Independe da duração do ciclo · o cliente configura mensal, bimestral, trimestral,
 * quadrimestral, semestral ou anual e a janela é sempre o primeiro mês do sucessor:
 * - trimestral · Q1 termina 31/03, Q2 começa 01/04 → Q1 ajustável até 30/04;
 * - anual · 2026 termina 31/12, 2027 começa 01/01 → 2026 ajustável até 31/01/2027;
 * - mensal · jul termina 31/07, ago começa 01/08 → jul ajustável até 31/08 (num ciclo
 *   mensal o ajuste ocupa o sucessor inteiro · consequência direta da regra).
 *
 * Mês de calendário em vez de `CYCLE_TRANSITION_DAYS` fixo porque a regra é declarada em
 * mês ("o primeiro mês do ciclo seguinte"), e mês tem 28-31 dias · 30 fixo cortaria
 * 31/01 fora do ajuste. Os 30 dias continuam sendo só o limite de CRIAÇÃO (5.3).
 */
export function getAdjustmentDeadline(successorStartDate: string): Date {
  const start = new Date(successorStartDate);
  return new Date(start.getFullYear(), start.getMonth() + 1, 0);
}

/**
 * Máximo de intervalos sobrepostos num mesmo instante (sweep-line). Intervalos
 * apenas encostados (`fim` de um == `início` de outro) NÃO contam como sobreposição:
 * a baixa (-1) é processada antes da alta (+1) no mesmo timestamp.
 */
function maxConcurrent(intervals: { start: number; end: number }[]): number {
  const events = intervals.flatMap(i => [
    { t: i.start, delta: 1 },
    { t: i.end, delta: -1 },
  ]);
  events.sort((a, b) => a.t - b.t || a.delta - b.delta);
  let current = 0;
  let max = 0;
  for (const e of events) {
    current += e.delta;
    if (current > max) max = current;
  }
  return max;
}

/**
 * Ids dos ciclos ANTERIORES auto-encerrados pelo fim da janela de ajuste (card · Cen. 19).
 *
 * Regra de negócio: o primeiro mês do ciclo sucessor é o período de ajuste do ciclo que
 * terminou · durante ele os dois coexistem (o anterior segue ajustável, o novo já roda),
 * e quando o mês vira o anterior encerra sozinho. Isso é o que antes obrigava o usuário a
 * esticar o ciclo na mão pra ganhar a sobreposição (o "trimestre" de 4 meses) · agora é
 * derivado e transparente, com o ciclo cadastrado em meses redondos, em qualquer duração.
 *
 * No backend isso é um job por data real · aqui derivamos da data simulada.
 */
export function resolveAutoClosedCycleIds(
  cycles: Cycle[],
  simulatedTodayMs: number,
): Set<string> {
  const result = new Set<string>();
  for (const prev of cycles) {
    if (prev.status === 'closed') continue; // encerrado manualmente já está fechado
    const prevStart = new Date(prev.startDate).getTime();
    const prevEnd = new Date(prev.endDate).getTime();
    for (const next of cycles) {
      if (next.id === prev.id || next.status === 'closed') continue;
      const nextStart = new Date(next.startDate).getTime();
      // `next` é sucessor de `prev` quando começa depois do início dele e até 1 dia após
      // o fim · o `+ DAY_MS` inclui o caso normal (contíguo: Q2 começa 01/04, Q1 terminou
      // 31/03). Sem ele, trimestre de calendário nunca encerrava o anterior.
      if (nextStart > prevStart && nextStart <= prevEnd + DAY_MS) {
        // Ajuste aberto até o fim do primeiro mês do sucessor · virando o mês, fecha.
        const adjustmentEnd = getAdjustmentDeadline(next.startDate).getTime() + DAY_MS;
        if (simulatedTodayMs >= adjustmentEnd) {
          result.add(prev.id);
          break;
        }
      }
    }
  }
  return result;
}

/**
 * Status EFETIVO de um ciclo, derivado da data simulada. `closed` se encerrado
 * manualmente ou auto-encerrado por sobreposição; `standby` se o início ainda é futuro
 * (não conta como ativo · Cen. 17); senão `active`. O ciclo passado já tem só status
 * armazenado `active`/`closed`.
 */
export function getEffectiveCycleStatus(
  cycle: Cycle,
  autoClosedIds: ReadonlySet<string>,
  simulatedTodayMs: number,
): CycleStatus {
  if (cycle.status === 'closed' || autoClosedIds.has(cycle.id)) return 'closed';
  if (new Date(cycle.startDate).getTime() > simulatedTodayMs) return 'standby';
  return 'active';
}

/**
 * Retorna os ciclos com o `status` efetivo aplicado (standby/active/closed). É o que os
 * consumidores devem usar · a ativação por data (standby → active · Cen. 18) e o
 * auto-encerramento de sobreposição (Cen. 19) acontecem só por mudar a data simulada,
 * sem botão "Iniciar" e sem ação manual.
 */
export function withEffectiveStatus(cycles: Cycle[], simulatedToday: string): Cycle[] {
  const simMs = new Date(simulatedToday).getTime();
  const autoClosed = resolveAutoClosedCycleIds(cycles, simMs);
  return cycles.map(c => ({ ...c, status: getEffectiveCycleStatus(c, autoClosed, simMs) }));
}
