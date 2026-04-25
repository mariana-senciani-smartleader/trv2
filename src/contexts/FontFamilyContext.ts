import { createContext } from 'react';

export type FontFamily = 'inter' | 'nunito-sans';

export interface FontFamilyContextValue {
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
}

export const FONT_MAP: Record<FontFamily, string> = {
  'inter': "'Inter', sans-serif",
  'nunito-sans': "'Nunito Sans', sans-serif",
};

export const FontFamilyContext = createContext<FontFamilyContextValue>({
  fontFamily: 'inter',
  setFontFamily: () => {},
});
