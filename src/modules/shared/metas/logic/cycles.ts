import type { Cycle, CycleStatus } from '../types';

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

/**
 * Ids dos ciclos ANTERIORES auto-encerrados pela regra de sobreposição (card · Cen. 19):
 * a coexistência entre dois ciclos é tolerada por `CYCLE_TRANSITION_DAYS`; passado esse
 * prazo desde o início do ciclo mais novo sobreposto, o anterior encerra sozinho. No
 * backend isso é um job por data real · aqui derivamos da data simulada.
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
      // `next` começa durante o período de `prev` → `prev` é o anterior sobreposto.
      if (nextStart > prevStart && nextStart <= prevEnd) {
        if (simulatedTodayMs >= nextStart + CYCLE_TRANSITION_DAYS * DAY_MS) {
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
