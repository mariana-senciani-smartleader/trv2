import { useState, useEffect, type ReactNode } from 'react';
import {
  TopMenuCustomContext,
  TOPMENU_DEFAULT_COLORS,
  type TopMenuCustomColors,
} from './TopMenuCustomContext';

function getStoredColors(): TopMenuCustomColors {
  try {
    const stored = localStorage.getItem('sl-topmenu-colors');
    if (stored) {
      const parsed = JSON.parse(stored) as TopMenuCustomColors;
      if (parsed.headerBg && parsed.headerBorder) return parsed;
    }
  } catch { /* ignore */ }
  return TOPMENU_DEFAULT_COLORS;
}

export function TopMenuCustomProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<TopMenuCustomColors>(getStoredColors);

  /* Aplica cores customizadas do top menu apenas quando o tema for light.
     No dark, removemos a override pra que o tema padrão prevaleça. */
  useEffect(() => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!isDark) {
      document.documentElement.style.setProperty('--sl-topmenu-bg', colors.headerBg);
      document.documentElement.style.setProperty('--sl-topmenu-border-bottom', colors.headerBorder);
    }
    try { localStorage.setItem('sl-topmenu-colors', JSON.stringify(colors)); } catch { /* ignore */ }
  }, [colors]);

  /* Observa mudanças no `data-theme` do documento. Em dark mode, remove
     overrides; em light, reaplica. Não dispara setState · só DOM mutations. */
  useEffect(() => {
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.style.removeProperty('--sl-topmenu-bg');
        document.documentElement.style.removeProperty('--sl-topmenu-border-bottom');
      } else {
        document.documentElement.style.setProperty('--sl-topmenu-bg', colors.headerBg);
        document.documentElement.style.setProperty('--sl-topmenu-border-bottom', colors.headerBorder);
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, [colors]);

  return (
    <TopMenuCustomContext.Provider value={{ colors, setColors }}>
      {children}
    </TopMenuCustomContext.Provider>
  );
}
