/**
 * Estado de expansão dos cards da árvore "Nova" (chips de KR / OKR de time e o
 * painel de descrição), vivendo FORA dos componentes React pra sobreviver ao
 * desmonte · ex.: ao alternar o SegmentedControl "Atual ↔ Nova", o
 * `OkrCardsTree` desmonta e um `useState` local perderia o que estava aberto.
 *
 * Escopo de sessão (in-memory · não persiste em reload). Chaveado por `okr.id`.
 * O estado de sub-KRs (selectedKrIds) já é elevado no tab, então não entra aqui.
 */
export interface OkrExpandState {
  krs: boolean;
  teams: boolean;
  desc: boolean;
}

const store = new Map<string, OkrExpandState>();

export function getOkrExpand(id: string): OkrExpandState {
  return store.get(id) ?? { krs: false, teams: false, desc: false };
}

export function setOkrExpand(id: string, next: OkrExpandState): void {
  store.set(id, next);
}
