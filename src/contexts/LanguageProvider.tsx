import { useCallback, useState, type ReactNode } from 'react';
import { LanguageContext } from './LanguageContext';
import { readCompanyDefaults } from './CompanyDefaultsContext';

/* Merge · preferência do usuário (sl-language) ?? padrão da empresa ?? app.
   Usuário que nunca escolheu idioma herda o padrão definido pelo admin. */
function getStoredLanguage(): string {
  try {
    const stored = localStorage.getItem('sl-language');
    if (stored) return stored;
  } catch { /* ignore */ }
  return readCompanyDefaults().language;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(getStoredLanguage);

  const setLanguage = useCallback((id: string) => {
    setLanguageState(id);
    try { localStorage.setItem('sl-language', id); } catch { /* ignore */ }
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}
