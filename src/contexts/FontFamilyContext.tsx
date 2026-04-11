import { createContext, useState, useEffect, type ReactNode } from 'react';

type FontFamily = 'inter' | 'nunito-sans';

interface FontFamilyContextValue {
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
}

const FONT_MAP: Record<FontFamily, string> = {
  'inter': "'Inter', sans-serif",
  'nunito-sans': "'Nunito Sans', sans-serif",
};

export const FontFamilyContext = createContext<FontFamilyContextValue>({
  fontFamily: 'inter',
  setFontFamily: () => {},
});

function getStoredFont(): FontFamily {
  try {
    const stored = localStorage.getItem('sl-font-family');
    if (stored === 'inter' || stored === 'nunito-sans') return stored;
  } catch { /* ignore */ }
  return 'inter';
}

export function FontFamilyProvider({ children }: { children: ReactNode }) {
  const [fontFamily, setFontFamily] = useState<FontFamily>(getStoredFont);

  useEffect(() => {
    const fontValue = FONT_MAP[fontFamily];
    document.documentElement.style.setProperty('--sl-font-family-display', fontValue);
    document.documentElement.style.setProperty('--sl-font-family-body', fontValue);
    localStorage.setItem('sl-font-family', fontFamily);
  }, [fontFamily]);

  return (
    <FontFamilyContext.Provider value={{ fontFamily, setFontFamily }}>
      {children}
    </FontFamilyContext.Provider>
  );
}
