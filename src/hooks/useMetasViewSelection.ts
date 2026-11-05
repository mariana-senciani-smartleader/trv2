import { useContext } from 'react';
import { MetasViewSelectionContext } from '../contexts/MetasViewSelectionContext';

export function useMetasViewSelection() {
  return useContext(MetasViewSelectionContext);
}
