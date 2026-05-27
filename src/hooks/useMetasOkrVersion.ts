import { useContext } from 'react';
import { MetasOkrVersionContext } from '../contexts/MetasOkrVersionContext';

export function useMetasOkrVersion() {
  return useContext(MetasOkrVersionContext);
}
