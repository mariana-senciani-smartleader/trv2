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
  /* Ciclos escondidos só do dropdown de seleção · NÃO afeta os dados nem o relatório. */
  const [hiddenDropdownCycleIds, setHiddenDropdownCycleIds] = useState<Set<string>>(new Set());
  /* Ciclos excluídos (soft-delete) · somem do dropdown E dos cálculos, mas permanecem
     no estado · espelha o "fica no banco pro histórico" (versionamento real é HU). */
  const [deletedCycleIds, setDeletedCycleIds] = useState<Set<string>>(new Set());
  /* OKRs excluídos (soft-delete) · somem de toda a interface e dos cálculos, mas
     permanecem no estado · recuperáveis no backend (card OKR V2 · CRUD de OKR). */
  const [deletedOkrIds, setDeletedOkrIds] = useState<Set<string>>(new Set());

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

  const updateCycle = useCallback(
    (id: string, data: Partial<Omit<Cycle, 'id' | 'createdAt'>>) => {
      setCycles(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
    },
    [],
  );

  const closeCycle = useCallback((id: string) => {
    setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'closed' } : c)));
  }, []);

  const reopenCycle = useCallback((id: string) => {
    setCycles(prev => prev.map(c => (c.id === id ? { ...c, status: 'active' } : c)));
  }, []);

  /**
   * Soft-delete · marca o ciclo como excluído. Ele some do dropdown e dos cálculos,
   * mas continua em `cycles` (espelha "fica no banco pro histórico" · versionamento
   * real é regra de HU). Ciclo ativo NÃO pode ser excluído · o guard de UI (modal)
   * já bloqueia, mas reforçamos aqui. Se o ciclo excluído for o selecionado, reaponta
   * a seleção pro ciclo não-excluído mais recente.
   */
  const deleteCycle = useCallback(
    (id: string) => {
      const target = cycles.find(c => c.id === id);
      if (!target || target.status === 'active') return;
      setDeletedCycleIds(prev => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setActiveCycleId(prevActive => {
        if (prevActive !== id) return prevActive;
        const fallback = [...cycles]
          .filter(c => c.id !== id && !deletedCycleIds.has(c.id))
          .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
        return fallback?.id ?? '';
      });
    },
    [cycles, deletedCycleIds],
  );

  /**
   * Esconde um ciclo APENAS do dropdown de seleção · não exclui nada. O ciclo
   * continua nos dados (`cycles`) e no Relatório Completo do Ciclo.
   */
  const hideCycleFromDropdown = useCallback((id: string) => {
    setHiddenDropdownCycleIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  /** Reverte o "remover do dropdown" · o ciclo volta a aparecer no seletor. */
  const restoreCycleToDropdown = useCallback((id: string) => {
    setHiddenDropdownCycleIds(prev => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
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

  /**
   * Soft-delete em CASCATA (card OKR V2 · CRUD de OKR). Exclui o OKR e tudo ligado a
   * ele: os OKRs de Time descendentes (qualquer profundidade via parentOkrId). Os KRs
   * não são removidos do estado · ficam ocultos porque seus OKRs saem dos cálculos
   * (todo consumidor filtra `deletedOkrIds`). O registro permanece recuperável no
   * backend (sem perda física imediata · versionamento real é HU).
   */
  const deleteOKR = useCallback(
    (id: string) => {
      setDeletedOkrIds(prev => {
        const next = new Set(prev);
        const stack = [id];
        while (stack.length > 0) {
          const cur = stack.pop()!;
          if (next.has(cur)) continue;
          next.add(cur);
          for (const o of okrs) {
            if (o.parentOkrId === cur && !next.has(o.id)) stack.push(o.id);
          }
        }
        return next;
      });
    },
    [okrs],
  );

  /** Coleta o OKR + todos os OKRs de Time descendentes (qualquer profundidade). */
  const collectOkrSubtree = useCallback(
    (id: string): Set<string> => {
      const ids = new Set([id]);
      const stack = [id];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        for (const o of okrs) {
          if (o.parentOkrId === cur && !ids.has(o.id)) {
            ids.add(o.id);
            stack.push(o.id);
          }
        }
      }
      return ids;
    },
    [okrs],
  );

  /**
   * Encerramento em CASCATA (card OKR V2 · CRUD de OKR). Encerra o OKR, os OKRs de Time
   * descendentes E todos os KRs (e KRs filho) vinculados a eles · tudo vira `active:false`.
   * Reabrir o OKR raiz desfaz a cascata inteira (`reopenOKR`).
   */
  const deactivateOKR = useCallback(
    (id: string) => {
      const subtree = collectOkrSubtree(id);
      setOkrs(prev => prev.map(o => (subtree.has(o.id) ? { ...o, active: false } : o)));
      setKrs(prev => prev.map(kr => (subtree.has(kr.okrId) ? { ...kr, active: false } : kr)));
    },
    [collectOkrSubtree],
  );

  /**
   * Reabertura em CASCATA · reabre o OKR, os OKRs de Time descendentes e todos os KRs
   * (e KRs filho) vinculados a eles · tudo volta a `active:true` (card OKR V2 · CRUD).
   */
  const reopenOKR = useCallback(
    (id: string) => {
      const subtree = collectOkrSubtree(id);
      setOkrs(prev => prev.map(o => (subtree.has(o.id) ? { ...o, active: true } : o)));
      setKrs(prev => prev.map(kr => (subtree.has(kr.okrId) ? { ...kr, active: true } : kr)));
    },
    [collectOkrSubtree],
  );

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

  /**
   * Reabre um KR encerrado · `active:true`, em cascata pros KRs filho (qualquer
   * profundidade via parentKrId). Encerrar KR usa `updateKR(id, { active:false })`.
   */
  const reopenKR = useCallback(
    (id: string) => {
      const ids = new Set([id]);
      const stack = [id];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        for (const kr of krs) {
          if (kr.parentKrId === cur && !ids.has(kr.id)) {
            ids.add(kr.id);
            stack.push(kr.id);
          }
        }
      }
      setKrs(prev => prev.map(kr => (ids.has(kr.id) ? { ...kr, active: true } : kr)));
    },
    [krs],
  );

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

  /**
   * Clona um ciclo · cria o novo ciclo (data do form) e copia os OKRs/KRs ativos
   * de origem com responsáveis e metas (targets) preservados, mas atingimento
   * zerado (currentValue volta ao initialValue via addKR · sem check-ins).
   * Remapeia parentOkrId/parentKrId pros novos ids (pais antes dos filhos).
   */
  const copyCycle = useCallback(
    (sourceCycleId: string, data: Omit<Cycle, 'id' | 'createdAt'>): string => {
      const newCycleId = addCycle(data);

      const sourceOkrs = okrs.filter(o => o.cycleId === sourceCycleId && o.active);
      const sourceOkrIds = new Set(sourceOkrs.map(o => o.id));
      const okrIdMap = new Map<string, string>();
      const pendingOkrs = [...sourceOkrs];
      let okrGuard = pendingOkrs.length * pendingOkrs.length + 1;
      while (pendingOkrs.length > 0 && okrGuard-- > 0) {
        const okr = pendingOkrs.shift()!;
        const needsParent = okr.parentOkrId != null && sourceOkrIds.has(okr.parentOkrId);
        if (needsParent && !okrIdMap.has(okr.parentOkrId!)) {
          pendingOkrs.push(okr); // pai ainda não clonado · tenta de novo depois
          continue;
        }
        const newId = addOKR({
          cycleId: newCycleId,
          title: okr.title,
          description: okr.description,
          owner: okr.owner,
          ownerType: okr.ownerType,
          responsible: okr.responsible,
          sector: okr.sector,
          parentOkrId: okr.parentOkrId ? okrIdMap.get(okr.parentOkrId) : undefined,
        });
        okrIdMap.set(okr.id, newId);
      }

      const sourceKrs = krs.filter(kr => sourceOkrIds.has(kr.okrId) && kr.active);
      const sourceKrIds = new Set(sourceKrs.map(k => k.id));
      const krIdMap = new Map<string, string>();
      const pendingKrs = [...sourceKrs];
      let krGuard = pendingKrs.length * pendingKrs.length + 1;
      while (pendingKrs.length > 0 && krGuard-- > 0) {
        const kr = pendingKrs.shift()!;
        const newOkrId = okrIdMap.get(kr.okrId);
        if (!newOkrId) continue;
        const needsParent = kr.parentKrId != null && sourceKrIds.has(kr.parentKrId);
        if (needsParent && !krIdMap.has(kr.parentKrId!)) {
          pendingKrs.push(kr);
          continue;
        }
        const newId = addKR({
          okrId: newOkrId,
          title: kr.title,
          responsible: kr.responsible,
          targetValue: kr.targetValue,
          initialValue: kr.initialValue,
          type: kr.type,
          unit: kr.unit,
          sector: kr.sector,
          parentKrId: kr.parentKrId ? krIdMap.get(kr.parentKrId) : undefined,
          restricted: kr.restricted,
        });
        // Atingimento zerado (0%) conforme a fórmula de progresso:
        //  - growth · progresso = current/target → current = 0.
        //  - reduction · progresso = (initial-current)/(initial-target) → current = initial
        //    (já é o default do addKR, não precisa ajustar).
        if (kr.type === 'growth') updateKR(newId, { currentValue: 0 });
        krIdMap.set(kr.id, newId);
      }

      return newCycleId;
    },
    [okrs, krs, addCycle, addOKR, addKR, updateKR],
  );

  const value = useMemo(
    () => ({
      cycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      setActiveCycleId,
      addCycle,
      copyCycle,
      updateCycle,
      closeCycle,
      reopenCycle,
      deleteCycle,
      deletedCycleIds,
      hiddenDropdownCycleIds,
      hideCycleFromDropdown,
      restoreCycleToDropdown,
      addOKR,
      updateOKR,
      deleteOKR,
      deactivateOKR,
      reopenOKR,
      deletedOkrIds,
      addKR,
      updateKR,
      deleteKR,
      reopenKR,
      addCheckIn,
    }),
    [
      cycles,
      okrs,
      krs,
      checkIns,
      activeCycle,
      addCycle,
      copyCycle,
      updateCycle,
      closeCycle,
      reopenCycle,
      deleteCycle,
      deletedCycleIds,
      hiddenDropdownCycleIds,
      hideCycleFromDropdown,
      restoreCycleToDropdown,
      addOKR,
      updateOKR,
      deleteOKR,
      deactivateOKR,
      reopenOKR,
      deletedOkrIds,
      addKR,
      updateKR,
      deleteKR,
      reopenKR,
      addCheckIn,
    ],
  );

  return <MetasContext value={value}>{children}</MetasContext>;
}
