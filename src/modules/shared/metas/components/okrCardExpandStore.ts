/**
 * Estado de expansão das seções do `OkrCard` na apresentação "Atual" (A) do
 * experimento A/B do OKR V7 (seção "KRs" e seção "OKRs do Time"), vivendo FORA
 * do componente pra sobreviver ao desmonte · ao alternar o SegmentedControl
 * "A ↔ B", o `OkrCard` desmonta e um `useState` local perderia o que estava
 * aberto (a "Nova"/B já faz isso via `treeExpandStore`).
 *
 * Escopo de sessão (in-memory · não persiste em reload) · igual ao da B.
 * Chaveado por `okr.id`. Sub-KRs (selectedKrIds) já são elevados no tab.
 */
export interface OkrCardExpandState {
  krs: boolean;
  teams: boolean;
}

const store = new Map<string, OkrCardExpandState>();

export function getOkrCardExpand(id: string): OkrCardExpandState {
  return store.get(id) ?? { krs: true, teams: true };
}

export function setOkrCardExpand(id: string, next: OkrCardExpandState): void {
  store.set(id, next);
}
