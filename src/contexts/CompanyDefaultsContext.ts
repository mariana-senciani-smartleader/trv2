import { createContext } from 'react';

export type CompanyThemeDefault = 'system' | 'light' | 'dark';
export type CompanyMenuDefault = 'classic' | 'modern';

/** Padrões definidos pelo admin para a empresa. Cada usuário ainda escolhe a
 *  sua preferência; o padrão só vale pra quem ainda não definiu a sua. */
export interface CompanyDefaults {
  theme: CompanyThemeDefault;
  language: string;
  sidebarVariant: CompanyMenuDefault;
}

export interface CompanyDefaultsContextValue {
  defaults: CompanyDefaults;
  setThemeDefault: (theme: CompanyThemeDefault) => void;
  setLanguageDefault: (language: string) => void;
  setSidebarVariantDefault: (variant: CompanyMenuDefault) => void;
}

export const COMPANY_DEFAULTS_KEY = 'sl-company-defaults';

export const APP_COMPANY_DEFAULTS: CompanyDefaults = {
  theme: 'light',
  language: 'pt-BR',
  sidebarVariant: 'classic',
};

/**
 * Lê os padrões da empresa do localStorage. Usado pelo CompanyDefaultsProvider
 * e também pelos providers de Tema/Menu/Idioma no init, pra que um usuário SEM
 * preferência própria herde o padrão da empresa · o merge é
 * `preferência do usuário ?? padrão da empresa ?? default do app`.
 */
export function readCompanyDefaults(): CompanyDefaults {
  try {
    const raw = localStorage.getItem(COMPANY_DEFAULTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CompanyDefaults>;
      return {
        theme:
          parsed.theme === 'system' || parsed.theme === 'dark' || parsed.theme === 'light'
            ? parsed.theme
            : APP_COMPANY_DEFAULTS.theme,
        language:
          typeof parsed.language === 'string' && parsed.language
            ? parsed.language
            : APP_COMPANY_DEFAULTS.language,
        sidebarVariant:
          parsed.sidebarVariant === 'modern' || parsed.sidebarVariant === 'classic'
            ? parsed.sidebarVariant
            : APP_COMPANY_DEFAULTS.sidebarVariant,
      };
    }
  } catch { /* ignore */ }
  return APP_COMPANY_DEFAULTS;
}

export const CompanyDefaultsContext = createContext<CompanyDefaultsContextValue>({
  defaults: APP_COMPANY_DEFAULTS,
  setThemeDefault: () => {},
  setLanguageDefault: () => {},
  setSidebarVariantDefault: () => {},
});
