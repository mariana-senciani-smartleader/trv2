import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Icon, Notification, type IconName } from '@smartleader/ui';
import { GoalsToastContext, type GoalsToastInput, type GoalsToastVariant } from './GoalsToastContext';
import styles from './GoalsToastProvider.module.css';

/** Tempo do aviso na tela. */
const TOAST_DURATION = 5000;
/** Duração da saída do aviso · igual à animação `toastOut` do CSS. */
const TOAST_EXIT = 200;

type NotificationColor = 'brand' | 'success' | 'error';

const VARIANT_LOOK: Record<GoalsToastVariant, { color: NotificationColor; icon: IconName }> = {
  success: { color: 'success', icon: 'check-circle' },
  error: { color: 'error', icon: 'alert-circle' },
  info: { color: 'brand', icon: 'info-circle' },
};

interface ActiveToast {
  id: number;
  message: string;
  variant: GoalsToastVariant;
  /** Saindo · fica no DOM até a animação de saída terminar. */
  closing: boolean;
}

let toastSeq = 0;

/**
 * Aviso único do módulo de Metas · o `Notification` do DS no canto de cima, à
 * direita, por 5s. Montado na raiz do módulo, para o aviso sobreviver à
 * navegação que acontece logo depois de salvar.
 *
 * É cópia deliberada do `SetupToastProvider`, e não um toast compartilhado em
 * `src/components/`: enquanto o DS não tem toast, cada módulo carrega o seu e a
 * duplicação fica visível · um componente comum aqui pareceria decisão tomada e
 * atrasaria a de verdade, que é o toast entrar no pacote. Proposta em
 * `.sml-ui-pending/2026-11-03-toast.md`, onde o Metas está listado.
 */
export function GoalsToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);

  /* Só mexe no aviso que pediu · um aviso novo no meio da saída não é apagado. */
  const close = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? { ...current, closing: true } : current));
    window.setTimeout(() => setToast((current) => (current?.id === id ? null : current)), TOAST_EXIT);
  }, []);

  const show = useCallback(
    ({ message, variant = 'success' }: GoalsToastInput) => {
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
    <GoalsToastContext value={value}>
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
    </GoalsToastContext>
  );
}
