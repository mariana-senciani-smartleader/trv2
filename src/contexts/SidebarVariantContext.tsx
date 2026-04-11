import { createContext, useState, useEffect, type ReactNode } from 'react';

export type SidebarVariant = 'classic' | 'modern';

interface SidebarVariantContextValue {
  variant: SidebarVariant;
  setVariant: (v: SidebarVariant) => void;
  isModern: boolean;
}

export const SidebarVariantContext = createContext<SidebarVariantContextValue>({
  variant: 'classic',
  setVariant: () => {},
  isModern: false,
});

function getStoredVariant(): SidebarVariant {
  try {
    const stored = localStorage.getItem('sl-sidebar-variant');
    if (stored === 'classic' || stored === 'modern') return stored;
  } catch { /* ignore */ }
  return 'classic';
}

const SIDEBAR_WIDTHS: Record<SidebarVariant, string> = {
  classic: '95px',
  modern: '230px',
};

export function SidebarVariantProvider({ children }: { children: ReactNode }) {
  const [variant, setVariant] = useState<SidebarVariant>(getStoredVariant);

  useEffect(() => {
    document.documentElement.style.setProperty('--sl-sidebar-width', SIDEBAR_WIDTHS[variant]);
    localStorage.setItem('sl-sidebar-variant', variant);
  }, [variant]);

  return (
    <SidebarVariantContext.Provider value={{ variant, setVariant, isModern: variant === 'modern' }}>
      {children}
    </SidebarVariantContext.Provider>
  );
}
