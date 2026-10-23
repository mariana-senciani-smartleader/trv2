import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Notification } from '@smartleader/ui';
import styles from './ActionPlanToast.module.css';

export interface ActionPlanToastMessage {
  /** Muda a cada aviso · reinicia o tempo mesmo com o mesmo texto. */
  id: number;
  title: string;
  description?: string;
}

const VISIBLE_MS = 4500;

/**
 * Aviso de confirmação (salvou, transferiu, excluiu) · `Notification` do DS fixo no
 * canto, em portal pra ficar acima do modal do plano. Some sozinho.
 */
export function ActionPlanToast({
  message,
  onDismiss,
}: {
  message: ActionPlanToastMessage | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(onDismiss, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;
  return createPortal(
    <div className={styles.region} role="status" aria-live="polite">
      <Notification
        key={message.id}
        type="icon"
        color="success"
        title={message.title}
        description={message.description}
        onClose={onDismiss}
        closeLabel="Fechar aviso"
      />
    </div>,
    document.body,
  );
}
