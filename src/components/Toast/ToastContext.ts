import { createContext } from 'react';

export type ToastVariant = 'success' | 'error' | 'info';

/** Ação opcional no toast (ex: "Desfazer"). Ao clicar, roda `onAction` + fecha. */
export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastInput {
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  action?: ToastAction;
}

export interface ToastContextValue {
  show: (input: ToastInput) => void;
}

export const ToastContext = createContext<ToastContextValue>({
  show: () => {},
});
