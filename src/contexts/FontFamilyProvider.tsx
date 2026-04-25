import { useState, useEffect, type ReactNode } from 'react';
import { FontFamilyContext, FONT_MAP, type FontFamily } from './FontFamilyContext';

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
    try { localStorage.setItem('sl-font-family', fontFamily); } catch { /* ignore */ }
  }, [fontFamily]);

  return (
    <FontFamilyContext.Provider value={{ fontFamily, setFontFamily }}>
      {children}
    </FontFamilyContext.Provider>
  );
}
