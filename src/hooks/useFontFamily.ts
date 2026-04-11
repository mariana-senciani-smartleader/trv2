import { useContext } from 'react';
import { FontFamilyContext } from '../contexts/FontFamilyContext';

export function useFontFamily() {
  return useContext(FontFamilyContext);
}
