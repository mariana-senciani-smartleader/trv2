import { Icon } from '@smartleader/ui';
import type { ToastAction, ToastVariant } from './ToastContext';
import styles from './Toast.module.css';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
  exiting?: boolean;
}

export interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

/* Um ícone por variante. O `satisfies Record<ToastVariant, …>` é o que faz
   variante nova sem ícone virar erro de tipo · com um ternário, `info` caía
   silenciosamente no ícone de erro. */
const ICON_BY_VARIANT = {
  success: 'check-circle',
  error: 'alert-circle',
  info: 'info-circle',
} as const satisfies Record<ToastVariant, string>;

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      className={`${styles.toast} ${toast.exiting ? styles.exiting : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.icon} data-variant={toast.variant} aria-hidden="true">
        <Icon name={ICON_BY_VARIANT[toast.variant]} size={20} />
      </span>
      <span className={styles.message}>{toast.message}</span>
      {toast.action && (
        <button
          type="button"
          className={styles.actionBtn}
          onClick={() => {
            toast.action?.onAction();
            onDismiss(toast.id);
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        className={styles.closeBtn}
        onClick={() => onDismiss(toast.id)}
        aria-label="Fechar notificação"
      >
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
