import { createContext, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useDevMode } from '../hooks/useDevMode';

export type NewsPopVariant = 'image' | 'gif' | 'video';

interface NewsPopContextValue {
  isOpen: boolean;
  variant: NewsPopVariant;
  dismiss: () => void;
}

export const NewsPopContext = createContext<NewsPopContextValue>({
  isOpen: false,
  variant: 'image',
  dismiss: () => {},
});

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

  useEffect(() => {
    if (showWelcome) welcomeEverShownRef.current = true;
  }, [showWelcome]);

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
