import { useContext } from 'react';
import { MetasCustomUnitsContext } from '../contexts/MetasCustomUnitsContext';

export function useMetasCustomUnits() {
  return useContext(MetasCustomUnitsContext);
}
