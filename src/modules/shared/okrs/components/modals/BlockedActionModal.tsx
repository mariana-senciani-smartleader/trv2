import { Button, Modal } from '@smartleader/ui';

interface BlockedActionModalProps {
  open: boolean;
  onClose: () => void;
  cycleName: string;
  onReopen: () => void;
}

export default function BlockedActionModal({
  open,
  onClose,
  cycleName,
  onReopen,
}: BlockedActionModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Esse ciclo está encerrado"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onReopen();
              onClose();
            }}
          >
            Reabrir
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Para fazer alterações em <strong>{cycleName}</strong>, reabra o ciclo. Você pode encerrá-lo
        novamente depois.
      </p>
    </Modal>
  );
}
