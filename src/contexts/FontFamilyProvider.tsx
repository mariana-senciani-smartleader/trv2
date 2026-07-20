import { useState, useEffect, type ReactNode } from 'react';
import { FontFamilyContext, FONT_MAP, type FontFamily } from './FontFamilyContext';

function isFontFamily(v: string | null): v is FontFamily {
  return v === 'inter' || v === 'nunito-sans' || v === 'matter';
}

function getStoredFont(): FontFamily {
  try {
    const stored = localStorage.getItem('sl-font-family');
    if (isFontFamily(stored)) return stored;
  } catch { /* ignore */ }
  return 'inter';
}

export function FontFamilyProvider({ children }: { children: ReactNode }) {
  const [fontFamily, setFontFamily] = useState<FontFamily>(getStoredFont);

  useEffect(() => {
    const { display, body, titleWeight } = FONT_MAP[fontFamily];
    const root = document.documentElement;
    root.style.setProperty('--sl-font-family-display', display);
    root.style.setProperty('--sl-font-family-body', body);
    /* Peso dos títulos · só sobrescreve quando a opção pede (ex. Matter = Medium
       nos dois níveis). Sem titleWeight, remove os overrides e volta aos
       defaults dos tokens (title=semibold, heading=bold). */
    if (titleWeight) {
      root.style.setProperty('--sl-font-weight-title', titleWeight);
      root.style.setProperty('--sl-font-weight-heading', titleWeight);
    } else {
      root.style.removeProperty('--sl-font-weight-title');
      root.style.removeProperty('--sl-font-weight-heading');
    }
    try { localStorage.setItem('sl-font-family', fontFamily); } catch { /* ignore */ }
  }, [fontFamily]);

  return (
    <FontFamilyContext.Provider value={{ fontFamily, setFontFamily }}>
      {children}
    </FontFamilyContext.Provider>
  );
}
