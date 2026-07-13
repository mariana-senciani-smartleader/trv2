import { createContext } from 'react';

export interface DevModeContextValue {
  isDevMode: boolean;
  showWelcome: boolean;
  dismissWelcome: () => void;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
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
  barOpen: true,
  openBar: () => {},
  closeBar: () => {},
});
