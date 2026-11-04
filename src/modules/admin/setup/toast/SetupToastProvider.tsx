import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Icon, Notification, type IconName } from '@smartleader/ui';
import { SetupToastContext, type SetupToastInput, type SetupToastVariant } from './SetupToastContext';
import styles from './SetupToastProvider.module.css';

/** Tempo do aviso na tela. */
const TOAST_DURATION = 5000;
/** Duração da saída do aviso · igual à animação `toastOut` do CSS. */
const TOAST_EXIT = 200;

type NotificationColor = 'brand' | 'success' | 'error';

const VARIANT_LOOK: Record<SetupToastVariant, { color: NotificationColor; icon: IconName }> = {
  success: { color: 'success', icon: 'check-circle' },
  error: { color: 'error', icon: 'alert-circle' },
  info: { color: 'brand', icon: 'info-circle' },
};

interface ActiveToast {
  id: number;
  message: string;
  variant: SetupToastVariant;
  /** Saindo · fica no DOM até a animação de saída terminar. */
  closing: boolean;
}

let toastSeq = 0;

/**
 * Aviso único das telas do Setup · o `Notification` do DS no canto de cima, à
 * direita, por 5s. Montado no `SetupLayout`, então toda tela do Setup usa o
 * mesmo (`useSetupToast`). O DS ainda não tem toast (só o cartão) · proposta em
 * `.sml-ui-pending/2026-11-03-toast.md`.
 */
export function SetupToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);

  /* Só mexe no aviso que pediu · um aviso novo no meio da saída não é apagado. */
  const close = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? { ...current, closing: true } : current));
    window.setTimeout(() => setToast((current) => (current?.id === id ? null : current)), TOAST_EXIT);
  }, []);

  const show = useCallback(
    ({ message, variant = 'success' }: SetupToastInput) => {
      toastSeq += 1;
      const id = toastSeq;
      setToast({ id, message, variant, closing: false });
      window.setTimeout(() => close(id), TOAST_DURATION);
    },
    [close],
  );

  const value = useMemo(() => ({ show }), [show]);
  const look = toast ? VARIANT_LOOK[toast.variant] : null;

  return (
    <SetupToastContext value={value}>
      {children}
      {toast && look && (
        /* `key` por aviso · um aviso novo repete a entrada. Sem `role` aqui: o
           `Notification` já é `role="status"` com `aria-live`, e dois anunciariam
           a mensagem duas vezes. */
        <div key={toast.id} className={toast.closing ? `${styles.toast} ${styles.toastClosing}` : styles.toast}>
          <Notification
            type="icon"
            color={look.color}
            icon={<Icon name={look.icon} size={20} />}
            title={toast.message}
            onClose={() => close(toast.id)}
            closeLabel="Fechar aviso"
          />
        </div>
      )}
    </SetupToastContext>
  );
}
