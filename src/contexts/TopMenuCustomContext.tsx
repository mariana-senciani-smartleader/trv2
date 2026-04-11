import { createContext, useState, useEffect, type ReactNode } from 'react';

interface TopMenuCustomColors {
  headerBg: string;
  headerBorder: string;
}

interface TopMenuCustomContextValue {
  colors: TopMenuCustomColors;
  setColors: (colors: TopMenuCustomColors) => void;
}

const DEFAULT_COLORS: TopMenuCustomColors = {
  headerBg: '#101828',
  headerBorder: '#ef6820',
};

export const TopMenuCustomContext = createContext<TopMenuCustomContextValue>({
  colors: DEFAULT_COLORS,
  setColors: () => {},
});

function getStoredColors(): TopMenuCustomColors {
  try {
    const stored = localStorage.getItem('sl-topmenu-colors');
    if (stored) {
      const parsed = JSON.parse(stored) as TopMenuCustomColors;
      if (parsed.headerBg && parsed.headerBorder) return parsed;
    }
  } catch { /* ignore */ }
  return DEFAULT_COLORS;
}

export function TopMenuCustomProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<TopMenuCustomColors>(getStoredColors);

  useEffect(() => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!isDark) {
      document.documentElement.style.setProperty('--sl-topmenu-bg', colors.headerBg);
      document.documentElement.style.setProperty('--sl-topmenu-border-bottom', colors.headerBorder);
    }
    localStorage.setItem('sl-topmenu-colors', JSON.stringify(colors));
  }, [colors]);

  // Reset to token defaults when entering dark mode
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
