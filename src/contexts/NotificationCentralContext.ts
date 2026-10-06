import { createContext } from 'react';

export interface NotificationCentralContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const NotificationCentralContext = createContext<NotificationCentralContextValue>({
  isOpen: false,
  open: () => {},
  close: () => {},
});
