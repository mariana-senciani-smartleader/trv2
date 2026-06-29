import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { SidebarVariantContext, type SidebarVariant } from './SidebarVariantContext';
import { readCompanyDefaults } from './CompanyDefaultsContext';

/* Merge · preferência do usuário (sl-sidebar-variant) ?? padrão da empresa ?? app.
   Quem nunca escolheu menu herda o padrão definido pelo admin. */
function getStoredVariant(): SidebarVariant {
  try {
    const stored = localStorage.getItem('sl-sidebar-variant');
    if (stored === 'classic' || stored === 'modern') return stored;
  } catch { /* ignore */ }
  return readCompanyDefaults().sidebarVariant;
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
  const [variant, setVariantState] = useState<SidebarVariant>(getStoredVariant);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(getStoredCollapsed);

  /* Aplica a largura no DOM · efeito puro, NÃO persiste o variant (senão o
     mount escreveria sl-sidebar-variant e quem nunca escolheu deixaria de
     herdar o padrão da empresa). A persistência do variant é explícita em
     setVariant; collapsed continua persistindo no efeito abaixo. */
  useEffect(() => {
    const width = variant === 'modern' && isCollapsed
      ? SIDEBAR_WIDTH_MODERN_COLLAPSED
      : SIDEBAR_WIDTHS[variant];
    document.documentElement.style.setProperty('--sl-sidebar-width', width);
  }, [variant, isCollapsed]);

  useEffect(() => {
    try { localStorage.setItem('sl-sidebar-collapsed', String(isCollapsed)); } catch { /* ignore */ }
  }, [isCollapsed]);

  const setVariant = useCallback((v: SidebarVariant) => {
    setVariantState(v);
    try { localStorage.setItem('sl-sidebar-variant', v); } catch { /* ignore */ }
  }, []);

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
