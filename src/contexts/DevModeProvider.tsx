import { useCallback, useState, type ReactNode } from 'react';
import { DevModeContext } from './DevModeContext';

function shouldShowWelcome(): boolean {
  try {
    return !sessionStorage.getItem('sl-dev-welcome-seen');
  } catch { return true; }
}

export function DevModeProvider({ children }: { children: ReactNode }) {
  const isDevMode = import.meta.env.DEV;
  const [showWelcome, setShowWelcome] = useState(() => isDevMode && shouldShowWelcome());
  const [modalOpen, setModalOpen] = useState(false);
  const [siaEnabled, setSiaEnabled] = useState(true);
  const [barOpen, setBarOpen] = useState(true);

  function dismissWelcome() {
    setShowWelcome(false);
    try { sessionStorage.setItem('sl-dev-welcome-seen', '1'); } catch { /* ignore */ }
  }

  const openBar = useCallback(() => setBarOpen(true), []);
  const closeBar = useCallback(() => setBarOpen(false), []);

  return (
    <DevModeContext.Provider
      value={{
        isDevMode,
        showWelcome,
        dismissWelcome,
        modalOpen,
        setModalOpen,
        siaEnabled,
        setSiaEnabled,
        barOpen,
        openBar,
        closeBar,
      }}
    >
      {children}
    </DevModeContext.Provider>
  );
}
