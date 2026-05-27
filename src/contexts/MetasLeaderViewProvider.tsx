import { useState, useEffect, type ReactNode } from 'react';
import { MetasLeaderViewContext, type MetasLeaderView } from './MetasLeaderViewContext';

const STORAGE_KEY = 'sl-metas-leader-view';

function getStoredLeaderView(): MetasLeaderView {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'org' || stored === 'team') return stored;
  } catch { /* ignore */ }
  return 'org';
}

export function MetasLeaderViewProvider({ children }: { children: ReactNode }) {
  const [leaderView, setLeaderView] = useState<MetasLeaderView>(getStoredLeaderView);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, leaderView);
    } catch { /* ignore */ }
  }, [leaderView]);

  return (
    <MetasLeaderViewContext.Provider value={{ leaderView, setLeaderView }}>
      {children}
    </MetasLeaderViewContext.Provider>
  );
}
