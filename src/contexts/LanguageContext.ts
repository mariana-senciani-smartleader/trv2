import { createContext } from 'react';

export interface LanguageContextValue {
  /** Idioma escolhido pelo usuário (ou herdado do padrão da empresa). */
  language: string;
  setLanguage: (id: string) => void;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: 'pt-BR',
  setLanguage: () => {},
});
