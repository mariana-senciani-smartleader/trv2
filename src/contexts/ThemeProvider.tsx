import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { ThemeContext, type ThemePreference, type ResolvedTheme } from './ThemeContext';
import { readCompanyDefaults } from './CompanyDefaultsContext';

/* Merge · preferência do usuário (sl-theme) ?? padrão da empresa ?? app.
   Quem nunca escolheu tema herda o padrão definido pelo admin. */
function getStoredPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem('sl-theme');
    if (stored === 'dark' || stored === 'light' || stored === 'system') return stored;
  } catch { /* ignore */ }
  return readCompanyDefaults().theme;
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(getStoredPreference);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  /* Derived · evita setState-in-effect. Quando preference é 'system' usamos
     o systemTheme (estado próprio que só atualiza via MQ change listener);
     caso contrário, preference já é 'light' ou 'dark' direto. */
  const theme: ResolvedTheme = preference === 'system' ? systemTheme : preference;

  /* Sync DOM attribute quando o tema resolvido muda · efeito puro no DOM,
     não dispara setState. */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  /* Listen for system theme changes only when user opted into 'system'.
     setSystemTheme só dispara em eventos reais do MQ, não a cada render. */
  useEffect(() => {
    if (preference !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    function onChange(e: MediaQueryListEvent) {
      setSystemTheme(e.matches ? 'dark' : 'light');
    }
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [preference]);

  const setPreference = useCallback((pref: ThemePreference) => {
    setPreferenceState(pref);
    try { localStorage.setItem('sl-theme', pref); } catch { /* ignore */ }
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(theme === 'light' ? 'dark' : 'light');
  }, [theme, setPreference]);

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}
