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

export function Toast({ toast, onDismiss }: ToastProps) {
  const iconName = toast.variant === 'success' ? 'check-circle' : 'alert-circle';

  return (
    <div
      className={`${styles.toast} ${toast.exiting ? styles.exiting : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className={styles.icon} data-variant={toast.variant} aria-hidden="true">
        <Icon name={iconName} size={20} />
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
