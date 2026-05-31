import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { MetasCustomUnitsContext } from './MetasCustomUnitsContext';

const STORAGE_KEY = 'sl-metas-custom-units';
const MAX_LENGTH = 10;

function getStored(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (u): u is string => typeof u === 'string' && u.length > 0 && u.length <= MAX_LENGTH,
    );
  } catch {
    return [];
  }
}

export function MetasCustomUnitsProvider({ children }: { children: ReactNode }) {
  const [customUnits, setCustomUnits] = useState<string[]>(getStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customUnits));
    } catch { /* ignore */ }
  }, [customUnits]);

  const addCustomUnit = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, MAX_LENGTH);
    if (!trimmed) return;
    setCustomUnits(prev => {
      if (prev.some(u => u.toLowerCase() === trimmed.toLowerCase())) return prev;
      return [...prev, trimmed];
    });
  }, []);

  /* Remove só unidades customizadas (criadas pelo Admin). KRs já criados guardam
     a unidade como string própria, então não são afetados · ela só some da lista
     de seleção pra novos KRs. */
  const removeCustomUnit = useCallback((name: string) => {
    setCustomUnits(prev => prev.filter(u => u.toLowerCase() !== name.trim().toLowerCase()));
  }, []);

  return (
    <MetasCustomUnitsContext.Provider value={{ customUnits, addCustomUnit, removeCustomUnit }}>
      {children}
    </MetasCustomUnitsContext.Provider>
  );
}
