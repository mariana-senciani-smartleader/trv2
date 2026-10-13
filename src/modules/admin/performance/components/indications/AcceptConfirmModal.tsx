import { Button, Icon, Modal } from '@smartleader/ui';
import styles from './IndicationValidation.module.css';

interface AcceptConfirmModalProps {
  open: boolean;
  title: string;
  /** Uma linha por aviso · com mais de uma, vira lista. */
  lines: readonly string[];
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmação do aceite com aviso (avaliação cruzada e/ou "já é avaliador"),
 * individual ou em lote. Só alerta (D8): Cancelar deixa tudo como estava e o
 * aceite segue possível. `baseZIndex` acima da tela cheia da validação (100).
 */
export function AcceptConfirmModal({ open, title, lines, confirmLabel, onCancel, onConfirm }: AcceptConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      subtitle={
        lines.length > 1 ? (
          <ul className={styles.confirmList}>
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          lines[0]
        )
      }
      size="md"
      baseZIndex={200}
      featuredIcon={<Icon name="alert-triangle" size={24} />}
      featuredIconVariant="warning"
      featuredIconShape="circle"
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
