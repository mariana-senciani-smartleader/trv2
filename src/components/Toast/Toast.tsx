import { Button, Icon, Notification, type IconName } from '@smartleader/ui';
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

type NotificationColor = 'brand' | 'success' | 'error';

/* Cor e ícone por variante, como no `SetupToastProvider`. O `satisfies Record<ToastVariant, …>`
   faz variante nova sem look virar erro de tipo · com um ternário, `info` caía
   silenciosamente no ícone de erro. */
const LOOK_BY_VARIANT = {
  success: { color: 'success', icon: 'check-circle' },
  error: { color: 'error', icon: 'alert-circle' },
  info: { color: 'brand', icon: 'info-circle' },
} as const satisfies Record<ToastVariant, { color: NotificationColor; icon: IconName }>;

/* O cartão é o `Notification` do DS · aqui ficam só a fila, o tempo e a animação.
   Sem `role` no contêiner: o `Notification` já é `role="status"`. */
export function Toast({ toast, onDismiss }: ToastProps) {
  const look = LOOK_BY_VARIANT[toast.variant];
  const { action } = toast;

  return (
    <div className={`${styles.toast} ${toast.exiting ? styles.exiting : ''}`}>
      <Notification
        type="icon"
        color={look.color}
        icon={<Icon name={look.icon} size={20} />}
        title={toast.message}
        onClose={() => onDismiss(toast.id)}
        closeLabel="Fechar notificação"
        actions={
          action ? (
            <Button
              variant="tertiary"
              size="sm"
              onClick={() => {
                action.onAction();
                onDismiss(toast.id);
              }}
            >
              {action.label}
            </Button>
          ) : undefined
        }
      />
    </div>
  );
}
