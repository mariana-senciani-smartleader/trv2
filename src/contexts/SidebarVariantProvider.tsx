import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { SidebarVariantContext, type SidebarVariant } from './SidebarVariantContext';

function getStoredVariant(): SidebarVariant {
  try {
    const stored = localStorage.getItem('sl-sidebar-variant');
    if (stored === 'classic' || stored === 'modern') return stored;
  } catch { /* ignore */ }
  return 'classic';
}

function getStoredCollapsed(): boolean {
  try {
    return localStorage.getItem('sl-sidebar-collapsed') === 'true';
  } catch { return false; }
}

const SIDEBAR_WIDTHS: Record<SidebarVariant, string> = {
  classic: '95px',
  modern: '230px',
};
const SIDEBAR_WIDTH_MODERN_COLLAPSED = '68px';

export function SidebarVariantProvider({ children }: { children: ReactNode }) {
  const [variant, setVariant] = useState<SidebarVariant>(getStoredVariant);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(getStoredCollapsed);

  useEffect(() => {
    const width = variant === 'modern' && isCollapsed
      ? SIDEBAR_WIDTH_MODERN_COLLAPSED
      : SIDEBAR_WIDTHS[variant];
    document.documentElement.style.setProperty('--sl-sidebar-width', width);
    localStorage.setItem('sl-sidebar-variant', variant);
    localStorage.setItem('sl-sidebar-collapsed', String(isCollapsed));
  }, [variant, isCollapsed]);

  const toggleCollapsed = useCallback(() => setIsCollapsed((v) => !v), []);
  const setCollapsed = useCallback((v: boolean) => setIsCollapsed(v), []);

  return (
    <SidebarVariantContext.Provider
      value={{
        variant,
        setVariant,
        isModern: variant === 'modern',
        isCollapsed,
        toggleCollapsed,
        setCollapsed,
      }}
    >
      {children}
    </SidebarVariantContext.Provider>
  );
}
