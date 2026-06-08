import { createContext } from 'react';
import type { CheckIn, Cycle, KeyResult, OKR } from '../modules/shared/metas/types';

export interface MetasContextValue {
  cycles: Cycle[];
  okrs: OKR[];
  krs: KeyResult[];
  checkIns: CheckIn[];
  activeCycle: Cycle | null;
  setActiveCycleId: (id: string) => void;
  addCycle: (cycle: Omit<Cycle, 'id' | 'createdAt'>) => string;
  /** Cria um novo ciclo clonando OKRs/KRs/responsáveis do ciclo de origem com o
   *  atingimento zerado (currentValue → initialValue, sem check-ins). */
  copyCycle: (sourceCycleId: string, cycle: Omit<Cycle, 'id' | 'createdAt'>) => string;
  /** Atualiza o ciclo no lugar (nome/período/descrição). O versionamento e o
   *  histórico no banco são regra de negócio do backend (card de HU), não modelados
   *  neste protótipo in-memory. */
  updateCycle: (id: string, data: Partial<Omit<Cycle, 'id' | 'createdAt'>>) => void;
  closeCycle: (id: string) => void;
  reopenCycle: (id: string) => void;
  /** Soft-delete · o ciclo some do dropdown e não conta para cálculos, mas permanece
   *  no estado (espelha o "fica no banco pro histórico"). Não exclui ciclo ativo. */
  deleteCycle: (id: string) => void;
  /** Ids de ciclos excluídos (soft-delete) · escondidos de dropdown e cálculos. */
  deletedCycleIds: Set<string>;
  /** Ids de ciclos escondidos só do dropdown de seleção (não afeta dados/relatório). */
  hiddenDropdownCycleIds: Set<string>;
  /** Esconde um ciclo do dropdown · não exclui o ciclo. */
  hideCycleFromDropdown: (id: string) => void;
  addOKR: (okr: Omit<OKR, 'id' | 'createdAt' | 'active'>) => string;
  updateOKR: (id: string, data: Partial<Omit<OKR, 'id' | 'createdAt'>>) => void;
  deleteOKR: (id: string) => void;
  deactivateOKR: (id: string) => void;
  addKR: (kr: Omit<KeyResult, 'id' | 'createdAt' | 'active' | 'currentValue'>) => string;
  updateKR: (id: string, data: Partial<Omit<KeyResult, 'id' | 'createdAt'>>) => void;
  deleteKR: (id: string) => void;
  addCheckIn: (checkIn: Omit<CheckIn, 'id' | 'createdAt'>) => string;
}

export const MetasContext = createContext<MetasContextValue | null>(null);
