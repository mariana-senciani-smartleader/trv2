import { useState, useEffect, type ReactNode } from 'react';
import {
  MetasViewSelectionContext,
  type MetasLeaderView,
  type MetasAdminView,
} from './MetasViewSelectionContext';

const LEADER_STORAGE_KEY = 'sl-metas-leader-view';
const ADMIN_STORAGE_KEY = 'sl-metas-admin-view';

function getStoredLeaderView(): MetasLeaderView {
  try {
    const stored = localStorage.getItem(LEADER_STORAGE_KEY);
    if (stored === 'org' || stored === 'team') return stored;
  } catch { /* ignore */ }
  return 'org';
}

function getStoredAdminView(): MetasAdminView {
  try {
    const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (stored === 'account' || stored === 'unit') return stored;
  } catch { /* ignore */ }
  return 'account';
}

export function MetasViewSelectionProvider({ children }: { children: ReactNode }) {
  const [leaderView, setLeaderView] = useState<MetasLeaderView>(getStoredLeaderView);
  const [adminView, setAdminView] = useState<MetasAdminView>(getStoredAdminView);

  useEffect(() => {
    try {
      localStorage.setItem(LEADER_STORAGE_KEY, leaderView);
    } catch { /* ignore */ }
  }, [leaderView]);

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, adminView);
    } catch { /* ignore */ }
  }, [adminView]);

  return (
    <MetasViewSelectionContext.Provider value={{ leaderView, setLeaderView, adminView, setAdminView }}>
      {children}
    </MetasViewSelectionContext.Provider>
  );
}
