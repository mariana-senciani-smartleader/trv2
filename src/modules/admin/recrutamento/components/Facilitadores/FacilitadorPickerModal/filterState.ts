/* Tipos + factory do estado de filtros do FacilitadorPickerModal.
   Vive fora do componente da sidebar pra não quebrar Fast Refresh
   (react-refresh/only-export-components · arquivo de componente só exporta
   componentes). */

/* Estrutura dos filtros · cada categoria mapeia pra uma chave do filterState
   e tem uma lista de valores possíveis. */
export interface FilterCategory {
  id: keyof FilterState;
  label: string;
  /** Label da entry singular pro search placeholder (ex · "área" → "Pesquisar área..."). */
  singular: string;
  options: string[];
}

export interface FilterState {
  hierarquia: Set<string>;
  lider: Set<string>;
  cargo: Set<string>;
  nivelCargo: Set<string>;
  area: Set<string>;
  unidade: Set<string>;
  regional: Set<string>;
  diretoria: Set<string>;
  celula: Set<string>;
  turno: Set<string>;
  tempoCasa: Set<string>;
  tempoCargo: Set<string>;
}

export function emptyFilterState(): FilterState {
  return {
    hierarquia: new Set(),
    lider: new Set(),
    cargo: new Set(),
    nivelCargo: new Set(),
    area: new Set(),
    unidade: new Set(),
    regional: new Set(),
    diretoria: new Set(),
    celula: new Set(),
    turno: new Set(),
    tempoCasa: new Set(),
    tempoCargo: new Set(),
  };
}
