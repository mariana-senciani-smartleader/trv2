import { createContext } from 'react';

export type GoalsToastVariant = 'success' | 'error' | 'info';

/** Mesma forma do `SetupToastContext` e do PDI · quem vem de lá troca só o import. */
export interface GoalsToastInput {
  message: string;
  variant?: GoalsToastVariant;
}

export interface GoalsToastContextValue {
  show: (input: GoalsToastInput) => void;
}

export const GoalsToastContext = createContext<GoalsToastContextValue>({
  show: () => {},
});
