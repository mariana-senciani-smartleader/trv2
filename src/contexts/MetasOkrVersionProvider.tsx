import { useState, useEffect, type ReactNode } from 'react';
import { MetasOkrVersionContext, type MetasOkrVersion } from './MetasOkrVersionContext';

const STORAGE_KEY = 'sl-metas-okr-version';

function getStoredVersion(): MetasOkrVersion {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (
      stored === 'v1' ||
      stored === 'v2' ||
      stored === 'v3' ||
      stored === 'v4' ||
      stored === 'v5' ||
      stored === 'v6' ||
      stored === 'v7'
    ) {
      return stored;
    }
  } catch { /* ignore */ }
  return 'v7';
}

export function MetasOkrVersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState<MetasOkrVersion>(getStoredVersion);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, version);
    } catch { /* ignore */ }
  }, [version]);

  return (
    <MetasOkrVersionContext.Provider value={{ version, setVersion }}>
      {children}
    </MetasOkrVersionContext.Provider>
  );
}
