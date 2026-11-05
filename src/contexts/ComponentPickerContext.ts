import { createContext } from 'react';

export interface ComponentPickerContextValue {
  /** Modo de seleção ligado · o overlay intercepta hover e clique. */
  active: boolean;
  toggle: () => void;
  stop: () => void;
}

export const ComponentPickerContext = createContext<ComponentPickerContextValue>({
  active: false,
  toggle: () => {},
  stop: () => {},
});
