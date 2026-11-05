import { Button, Modal } from '@smartleader/ui';
import type { CheckInAttachment } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmDeleteEvidenceModalProps {
  open: boolean;
  onClose: () => void;
  checkInId: string;
  attachment: CheckInAttachment | null;
  /** Disparado após excluir com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
}

export default function ConfirmDeleteEvidenceModal({
  open,
  onClose,
  checkInId,
  attachment,
  onConfirmed,
}: ConfirmDeleteEvidenceModalProps) {
  const { deleteCheckInAttachment } = useMetas();
  if (!attachment) return null;

  const handleConfirm = () => {
    deleteCheckInAttachment(checkInId, attachment.id);
    onConfirmed?.();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Excluir evidência?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            Excluir evidência
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a excluir a evidência <strong>{attachment.name}</strong> deste check-in.
        <br />
        <br />
        Esta operação é permanente e não pode ser desfeita.
      </p>
    </Modal>
  );
}
