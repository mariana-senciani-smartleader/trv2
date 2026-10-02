import { useCallback, useState, type ReactNode } from 'react';
import type { VisibilityFlags } from '../types';
import { DEFAULT_FLAGS, VisibilityFlagsContext } from './VisibilityFlagsContext';

const STORAGE_KEY = 'sl-hierarchy-flags';

function readStoredFlags(): VisibilityFlags {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FLAGS;
    const parsed = JSON.parse(raw) as Partial<VisibilityFlags>;
    return {
      ...DEFAULT_FLAGS,
      ...parsed,
      contact: {
        phone: { ...DEFAULT_FLAGS.contact.phone, ...parsed.contact?.phone },
        email: { ...DEFAULT_FLAGS.contact.email, ...parsed.contact?.email },
      },
    };
  } catch {
    return DEFAULT_FLAGS;
  }
}

export function VisibilityFlagsProvider({ children }: { children: ReactNode }) {
  const [flags, setFlagsState] = useState<VisibilityFlags>(readStoredFlags);

  const setFlags = useCallback((next: VisibilityFlags) => {
    setFlagsState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore · persistence is best-effort in the prototype. */
    }
  }, []);

  return (
    <VisibilityFlagsContext value={{ flags, setFlags }}>
      {children}
    </VisibilityFlagsContext>
  );
}
