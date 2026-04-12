import { createContext, useState, type ReactNode } from 'react';

interface DevModeContextValue {
  isDevMode: boolean;
  showWelcome: boolean;
  dismissWelcome: () => void;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
}

export const DevModeContext = createContext<DevModeContextValue>({
  isDevMode: false,
  showWelcome: false,
  dismissWelcome: () => {},
  modalOpen: false,
  setModalOpen: () => {},
});

function shouldShowWelcome(): boolean {
  try {
    return !sessionStorage.getItem('sl-dev-welcome-seen');
  } catch { return true; }
}

export function DevModeProvider({ children }: { children: ReactNode }) {
  const isDevMode = import.meta.env.DEV;
  const [showWelcome, setShowWelcome] = useState(() => isDevMode && shouldShowWelcome());
  const [modalOpen, setModalOpen] = useState(false);

  function dismissWelcome() {
    setShowWelcome(false);
    try { sessionStorage.setItem('sl-dev-welcome-seen', '1'); } catch { /* ignore */ }
  }

  return (
    <DevModeContext.Provider value={{ isDevMode, showWelcome, dismissWelcome, modalOpen, setModalOpen }}>
      {children}
    </DevModeContext.Provider>
  );
}
