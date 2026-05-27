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
  closeCycle: (id: string) => void;
  reopenCycle: (id: string) => void;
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
