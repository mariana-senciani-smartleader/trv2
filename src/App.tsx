import { useState, useRef, useCallback } from 'react';
import AppShell from './components/layout/AppShell';
import InicioModule from './modules/shared/inicio';
import WhiteboardWelcomeModal from './components/devmode/WhiteboardWelcomeModal';
import DevFloatingBar from './components/devmode/DevFloatingBar';
import AccountTransitionOverlay from './components/layout/AccountTransitionOverlay';
import type { LinkedAccount } from './contexts/LinkedAccountsContext';
import { useLinkedAccounts } from './hooks/useLinkedAccounts';
import { useDevMode } from './hooks/useDevMode';

export default function App() {
  const { showWelcome } = useDevMode();
  const { switchAccount } = useLinkedAccounts();
  const [switchTarget, setSwitchTarget] = useState<LinkedAccount | null>(null);
  const [departing, setDeparting] = useState(false);
  const switchTargetRef = useRef<LinkedAccount | null>(null);
  const switchAccountRef = useRef(switchAccount);
  switchAccountRef.current = switchAccount;

  const handleSwitchStart = useCallback((account: LinkedAccount) => {
    switchTargetRef.current = account;
    setSwitchTarget(account);
    setDeparting(true);
  }, []);

  const handleOverlayReady = useCallback(async () => {
    const target = switchTargetRef.current;
    if (!target) return;
    /* Switch account in context (no page reload!) */
    await switchAccountRef.current(target.id);
    /* Hold overlay for the "loading" feel, then dismiss */
    await new Promise((r) => setTimeout(r, 1000));
    setDeparting(false);
    setSwitchTarget(null);
  }, []);

  return (
    <>
      <AppShell subHeaderVariant="none" onSwitchStart={handleSwitchStart}>
        <InicioModule />
      </AppShell>

      <WhiteboardWelcomeModal
        open={showWelcome}
        onSelect={() => {}}
      />

      <DevFloatingBar />

      <AccountTransitionOverlay
        departing={departing}
        targetAccount={switchTarget}
        onReady={handleOverlayReady}
      />
    </>
  );
}
