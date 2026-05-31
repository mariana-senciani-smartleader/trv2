import { Button, Modal } from '@smartleader/ui';

interface ConfirmCloseCycleModalProps {
  open: boolean;
  onClose: () => void;
  cycleName: string;
  onConfirm: () => void;
}

export default function ConfirmCloseCycleModal({
  open,
  onClose,
  cycleName,
  onConfirm,
}: ConfirmCloseCycleModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Encerrar ciclo?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="destructive-primary"
            size="md"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Encerrar ciclo
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Após encerrar o ciclo <strong>{cycleName}</strong>, ele ficará bloqueado para novas edições.
        Você poderá reabri-lo a qualquer momento.
      </p>
    </Modal>
  );
}
