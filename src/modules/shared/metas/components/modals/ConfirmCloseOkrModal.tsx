import { Button, Modal } from '@smartleader/ui';
import type { OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmCloseOkrModalProps {
  open: boolean;
  onClose: () => void;
  okr: OKR | null;
}

export default function ConfirmCloseOkrModal({ open, onClose, okr }: ConfirmCloseOkrModalProps) {
  const { deactivateOKR } = useMetas();
  if (!okr) return null;

  const handleConfirm = () => {
    deactivateOKR(okr.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Encerrar OKR?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            Encerrar OKR
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a encerrar o OKR <strong>{okr.title}</strong>. Após o encerramento, ele
        deixa de receber atualizações e some da lista de OKRs ativos do ciclo.
      </p>
    </Modal>
  );
}
