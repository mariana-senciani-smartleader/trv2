import { createContext } from 'react';

export interface DevModeContextValue {
  isDevMode: boolean;
  showWelcome: boolean;
  dismissWelcome: () => void;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
}

export const DevModeContext = createContext<DevModeContextValue>({
  isDevMode: false,
  showWelcome: false,
  dismissWelcome: () => {},
  modalOpen: false,
  setModalOpen: () => {},
});
