import { useCallback, useState, type ReactNode } from 'react';
import { DevModeContext } from './DevModeContext';

function shouldShowWelcome(): boolean {
  try {
    return !sessionStorage.getItem('sl-dev-welcome-seen');
  } catch { return true; }
}

export function DevModeProvider({ children }: { children: ReactNode }) {
  /* Dev mode liga as afordâncias de protótipo (a barra flutuante de troca de
     perfil, entre outras). No `vite dev` vem de `import.meta.env.DEV`. No build
     de produção isso é `false`, então o deploy do protótipo (trv2 na Vercel)
     liga via `VITE_PROTOTYPE_DEPLOY=true` (setado no vercel.json). O build real
     da empresa não tem essa env, então a barra continua só no dev local. */
  const isDevMode = import.meta.env.DEV || import.meta.env.VITE_PROTOTYPE_DEPLOY === 'true';
  /* O modal de boas-vindas fica só no dev local · num protótipo compartilhado
     ele apareceria pra todo mundo que abre o link. */
  const [showWelcome, setShowWelcome] = useState(() => import.meta.env.DEV && shouldShowWelcome());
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
