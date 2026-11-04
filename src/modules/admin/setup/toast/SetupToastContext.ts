import { createContext } from 'react';

export type SetupToastVariant = 'success' | 'error' | 'info';

/** Mesma forma do `ToastProvider` do PDI · quem vem de lá troca só o import. */
export interface SetupToastInput {
  message: string;
  variant?: SetupToastVariant;
}

export interface SetupToastContextValue {
  show: (input: SetupToastInput) => void;
}

export const SetupToastContext = createContext<SetupToastContextValue>({
  show: () => {},
});
