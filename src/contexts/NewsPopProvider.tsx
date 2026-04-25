import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useDevMode } from '../hooks/useDevMode';
import { NewsPopContext, type NewsPopVariant } from './NewsPopContext';

const STORAGE_KEY = 'sl-newspop-seen';
const VARIANTS: readonly NewsPopVariant[] = ['image', 'gif', 'video'];

/* Delay before opening the pop after the welcome modal is dismissed, so the
   user has a moment to see the isolated entry animation. Shorter delay when
   the welcome modal never showed (already dismissed in a previous render). */
const DELAY_AFTER_WELCOME_MS = 2000;
const DELAY_NO_WELCOME_MS = 1500;

function shouldShow(): boolean {
  try { return !sessionStorage.getItem(STORAGE_KEY); } catch { return false; }
}

function pickVariant(): NewsPopVariant {
  return VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
}

export function NewsPopProvider({ children }: { children: ReactNode }) {
  const { showWelcome } = useDevMode();
  const [variant] = useState<NewsPopVariant>(pickVariant);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const welcomeEverShownRef = useRef<boolean>(showWelcome);

  /* Track if welcome modal foi alguma vez exibida · ref evita re-render. */
  useEffect(() => {
    if (showWelcome) welcomeEverShownRef.current = true;
  }, [showWelcome]);

  /* Schedule opening do pop quando o welcome modal foge da tela e o user
     ainda não viu o pop nesta sessão. setTimeout dispara o setIsOpen async,
     fora do ciclo de render do effect (não é setState síncrono no body). */
  useEffect(() => {
    if (isOpen) return;
    if (!shouldShow()) return;
    if (showWelcome) return;

    const delay = welcomeEverShownRef.current ? DELAY_AFTER_WELCOME_MS : DELAY_NO_WELCOME_MS;
    const timer = window.setTimeout(() => setIsOpen(true), delay);
    return () => window.clearTimeout(timer);
  }, [showWelcome, isOpen]);

  const dismiss = useCallback(() => {
    setIsOpen(false);
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
  }, []);

  return (
    <NewsPopContext.Provider value={{ isOpen, variant, dismiss }}>
      {children}
    </NewsPopContext.Provider>
  );
}
