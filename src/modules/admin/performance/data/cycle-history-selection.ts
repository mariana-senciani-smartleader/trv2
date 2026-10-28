/**
 * Ciclos escolhidos no Histórico entre ciclos (US-08) · estado do front, mantido
 * enquanto a sessão durar (em memória do módulo), por ciclo atual. Sobrevive a
 * trocar de aba, de filtro e de perfil, e a sair e voltar da tela.
 */
const selections = new Map<string, readonly string[]>();

/** `undefined` = nunca escolheu · a tela aplica o padrão. */
export function loadHistorySelection(currentCycleId: string): readonly string[] | undefined {
  return selections.get(currentCycleId);
}

export function saveHistorySelection(currentCycleId: string, cycleIds: readonly string[]): void {
  selections.set(currentCycleId, cycleIds);
}
