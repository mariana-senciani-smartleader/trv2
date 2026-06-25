import { useCallback, useState, type ReactNode } from 'react';
import {
  CompanyDefaultsContext,
  COMPANY_DEFAULTS_KEY,
  readCompanyDefaults,
  type CompanyDefaults,
  type CompanyMenuDefault,
  type CompanyThemeDefault,
} from './CompanyDefaultsContext';

export function CompanyDefaultsProvider({ children }: { children: ReactNode }) {
  const [defaults, setDefaults] = useState<CompanyDefaults>(readCompanyDefaults);

  const persist = useCallback((next: CompanyDefaults) => {
    setDefaults(next);
    try {
      localStorage.setItem(COMPANY_DEFAULTS_KEY, JSON.stringify(next));
    } catch { /* ignore */ }
  }, []);

  const setThemeDefault = useCallback(
    (theme: CompanyThemeDefault) => persist({ ...defaults, theme }),
    [defaults, persist],
  );
  const setLanguageDefault = useCallback(
    (language: string) => persist({ ...defaults, language }),
    [defaults, persist],
  );
  const setSidebarVariantDefault = useCallback(
    (sidebarVariant: CompanyMenuDefault) => persist({ ...defaults, sidebarVariant }),
    [defaults, persist],
  );

  return (
    <CompanyDefaultsContext.Provider
      value={{ defaults, setThemeDefault, setLanguageDefault, setSidebarVariantDefault }}
    >
      {children}
    </CompanyDefaultsContext.Provider>
  );
}
