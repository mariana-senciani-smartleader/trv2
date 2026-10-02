import { createContext } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastInput {
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
}

export interface ToastContextValue {
  show: (input: ToastInput) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  show: () => {},
});
