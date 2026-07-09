import { createContext } from 'react';

export type FontFamily = 'inter' | 'nunito-sans' | 'matter';

export interface FontFamilyContextValue {
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
}

/** Cada opção define a família de display (títulos) e a de body (corpo). Hoje
    todas usam a mesma família nos dois; o par existe pra permitir combinações
    (ex. serifada no título + sans no corpo) sem mudar o provider. */
export interface FontPair {
  display: string;
  body: string;
  /** Sobrescreve o peso dos títulos (tokens `--sl-font-weight-title` e
      `--sl-font-weight-heading`) quando a opção pede um ar mais leve. Ausente =
      mantém os defaults dos tokens (semibold/bold). */
  titleWeight?: string;
}

export const FONT_MAP: Record<FontFamily, FontPair> = {
  'inter': { display: "'Inter', sans-serif", body: "'Inter', sans-serif" },
  'nunito-sans': { display: "'Nunito Sans', sans-serif", body: "'Nunito Sans', sans-serif" },
  /* Matter é comercial · até os .woff2 licenciados existirem em
     public/fonts/matter/, a stack cai em Hanken Grotesk (livre, parecida).
     Títulos em Medium (500) pra reproduzir o ar editorial do Lattice. */
  'matter': {
    display: "'Matter', 'Hanken Grotesk', sans-serif",
    body: "'Matter', 'Hanken Grotesk', sans-serif",
    titleWeight: 'var(--sl-font-medium)',
  },
};

export const FontFamilyContext = createContext<FontFamilyContextValue>({
  fontFamily: 'inter',
  setFontFamily: () => {},
});
