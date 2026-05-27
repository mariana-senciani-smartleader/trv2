import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { MetasContext } from './MetasContext';
import type {
  CheckIn,
  Cycle,
  KeyResult,
  OKR,
} from '../modules/shared/metas/types';
import {
  mockCheckIns,
  mockCycles,
  mockKRs,
  mockOKRs,
} from '../modules/shared/metas/data';

function genId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function MetasProvider({ children }: { children: ReactNode }) {
  const [cycles, setCycles] = useState<Cycle[]>(mockCycles);
  const [okrs, setOkrs] = useState<OKR[]>(mockOKRs);
  const [krs, setKrs] = useState<KeyResult[]>(mockKRs);
  const [checkIns, setCheckIns] = useState<CheckIn[]>(mockCheckIns);
  const [activeCycleId, setActiveCycleId] = useState<string>(mockCycles[0]?.id ?? '');

  const activeCycle = useMemo(
    () => cycles.find(c => c.id === activeCycleId) ?? null,
    [cycles, activeCycleId],
  );

  const addCycle = useCallback((data: Omit<Cycle, 'id' | 'createdAt'>) => {
    const newId = genId('cycle');
    const next: Cycle = { ...data, id: newId, createdAt: new Date().toISOString() };
    setCycles(prev => [...prev, next]);
    setActiveCycleId(newId);
    return newId;
  }, []);

  const closeCycle = useCallback((id: string) => {
    setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'closed' } : c)));
  }, []);

  const reopenCycle = useCallback((id: string) => {
    setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'active' } : c)));
  }, []);

  const addOKR = useCallback((data: Omit<OKR, 'id' | 'createdAt' | 'active'>): string => {
    if (data.ownerType === 'team' && !data.parentOkrId) {
      throw new Error('OKR de time exige parentOkrId · regra de negócio do produto.');
    }
    const newId = genId('okr');
    const next: OKR = {
      ...data,
      id: newId,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setOkrs(prev => [...prev, next]);
    return newId;
  }, []);

  const updateOKR = useCallback(
    (id: string, data: Partial<Omit<OKR, 'id' | 'createdAt'>>) => {
      setOkrs(prev =>
        prev.map(o => {
          if (o.id !== id) return o;
          const merged = { ...o, ...data };
          if (merged.ownerType === 'team' && !merged.parentOkrId) {
            throw new Error('OKR de time exige parentOkrId · regra de negócio do produto.');
          }
          return merged;
        }),
      );
    },
    [],
  );

  const deleteOKR = useCallback((id: string) => {
    setOkrs(prev => prev.filter(o => o.id !== id));
    setKrs(prev => prev.filter(kr => kr.okrId !== id));
  }, []);

  const deactivateOKR = useCallback((id: string) => {
    setOkrs(prev => prev.map(o => (o.id === id ? { ...o, active: false } : o)));
  }, []);

  const addKR = useCallback(
    (data: Omit<KeyResult, 'id' | 'createdAt' | 'active' | 'currentValue'>): string => {
      const newId = genId('kr');
      const next: KeyResult = {
        ...data,
        id: newId,
        currentValue: data.initialValue,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setKrs(prev => [...prev, next]);
      return newId;
    },
    [],
  );

  const updateKR = useCallback(
    (id: string, data: Partial<Omit<KeyResult, 'id' | 'createdAt'>>) => {
      setKrs(prev => prev.map(kr => (kr.id === id ? { ...kr, ...data } : kr)));
    },
    [],
  );

  const deleteKR = useCallback((id: string) => {
    setKrs(prev => prev.filter(kr => kr.id !== id && kr.parentKrId !== id));
    setCheckIns(prev => prev.filter(ci => ci.krId !== id));
  }, []);

  const addCheckIn = useCallback((data: Omit<CheckIn, 'id' | 'createdAt'>): string => {
    const newId = genId('ci');
    const createdAt = new Date().toISOString();
    setCheckIns(prev => [...prev, { ...data, id: newId, createdAt }]);
    setKrs(prev =>
      prev.map(kr =>
        kr.id === data.krId
          ? { ...kr, currentValue: data.value, lastCheckinDate: createdAt }
          : kr,
      ),
    );
    return newId;
  }, []);

  const value = useMemo(
    () => ({
      cycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      setActiveCycleId,
      addCycle,
      closeCycle,
      reopenCycle,
      addOKR,
      updateOKR,
      deleteOKR,
      deactivateOKR,
      addKR,
      updateKR,
      deleteKR,
      addCheckIn,
    }),
    [
      cycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      addCycle,
      closeCycle,
      reopenCycle,
      addOKR,
      updateOKR,
      deleteOKR,
      deactivateOKR,
      addKR,
      updateKR,
      deleteKR,
      addCheckIn,
    ],
  );

  return <MetasContext value={value}>{children}</MetasContext>;
}
