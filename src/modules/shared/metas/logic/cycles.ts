import type { Cycle } from '../types';

/** Sobreposição máxima tolerada entre dois ciclos ativos (card OKR V2 · Criação de Ciclo). */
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
 * - `existingCycles` já deve excluir ciclos soft-deleted.
 * - "Ativo" = `status === 'active'` (no protótipo a ativação por data / standby é
 *   modelo de backend · não implementada aqui, igual ao log de auditoria).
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

  // 5.3 · janela de transição de 30 dias contra o ciclo de maior data de fim.
  if (existingCycles.length > 0) {
    const ref = existingCycles.reduce((latest, c) =>
      new Date(c.endDate).getTime() > new Date(latest.endDate).getTime() ? c : latest,
    );
    const refEnd = new Date(ref.endDate).getTime();
    const windowStart = refEnd - CYCLE_TRANSITION_DAYS * DAY_MS;
    if (start > refEnd) {
      return 'O novo ciclo deve iniciar dentro do período de transição (até 30 dias antes do fim do ciclo anterior).';
    }
    if (start < windowStart) {
      return `O período de transição máximo é de ${CYCLE_TRANSITION_DAYS} dias. O novo ciclo deve iniciar até ${CYCLE_TRANSITION_DAYS} dias antes do fim do ciclo anterior.`;
    }
  }

  return null;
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
