import { createContext } from 'react';

export interface MetasCustomUnitsContextValue {
  customUnits: string[];
  addCustomUnit: (name: string) => void;
  removeCustomUnit: (name: string) => void;
}

export const MetasCustomUnitsContext = createContext<MetasCustomUnitsContextValue>({
  customUnits: [],
  addCustomUnit: () => {},
  removeCustomUnit: () => {},
});
