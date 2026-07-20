import { createContext } from 'react';

export interface DevModeContextValue {
  isDevMode: boolean;
  showWelcome: boolean;
  dismissWelcome: () => void;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  /** SIA ligada (global) · liga análise/sugestões da SIA e o bloco da SIA no
      PDI. Desligada, o fluxo é 100% manual. Controlado pelo floating bar. */
  siaEnabled: boolean;
  setSiaEnabled: (enabled: boolean) => void;
}

export const DevModeContext = createContext<DevModeContextValue>({
  isDevMode: false,
  showWelcome: false,
  dismissWelcome: () => {},
  modalOpen: false,
  setModalOpen: () => {},
  siaEnabled: true,
  setSiaEnabled: () => {},
});
