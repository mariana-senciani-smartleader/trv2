import { Button, Modal } from '@smartleader/ui';

interface ConfirmDeleteUnitModalProps {
  open: boolean;
  onClose: () => void;
  unit: string | null;
  onConfirm: () => void;
}

export default function ConfirmDeleteUnitModal({
  open,
  onClose,
  unit,
  onConfirm,
}: ConfirmDeleteUnitModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Excluir unidade de medida?"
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
            Excluir unidade
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a excluir a unidade <strong>{unit}</strong>.
        <br />
        <br />
        KRs já criados com ela mantêm a unidade · ela só deixa de aparecer na
        seleção de novos KRs. Deseja continuar?
      </p>
    </Modal>
  );
}
