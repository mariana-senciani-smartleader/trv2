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
  /** DevFloatingBar visível · fechável pelo próprio bar, reabrível pelo TopMenu. */
  barOpen: boolean;
  openBar: () => void;
  closeBar: () => void;
}

export const DevModeContext = createContext<DevModeContextValue>({
  isDevMode: false,
  showWelcome: false,
  dismissWelcome: () => {},
  modalOpen: false,
  setModalOpen: () => {},
  siaEnabled: true,
  setSiaEnabled: () => {},
  barOpen: true,
  openBar: () => {},
  closeBar: () => {},
});
