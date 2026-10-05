import { Icon } from '@smartleader/ui';
import type { ToastVariant } from './ToastContext';
import styles from './Toast.module.css';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  exiting?: boolean;
}

export interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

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
