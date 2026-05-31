import { Button, Modal } from '@smartleader/ui';
import type { OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmDeleteOkrModalProps {
  open: boolean;
  onClose: () => void;
  okr: OKR | null;
}

export default function ConfirmDeleteOkrModal({
  open,
  onClose,
  okr,
}: ConfirmDeleteOkrModalProps) {
  const { deleteOKR, krs } = useMetas();
  if (!okr) return null;

  const krsToRemove = krs.filter(kr => kr.okrId === okr.id);

  const handleConfirm = () => {
    deleteOKR(okr.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Excluir OKR?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            Excluir OKR
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a excluir o OKR <strong>{okr.title}</strong>.
        {krsToRemove.length > 0 && (
          <>
            {' '}
            Esta ação também excluirá <strong>{krsToRemove.length}</strong>{' '}
            {krsToRemove.length === 1 ? 'KR vinculado' : 'KRs vinculados'} (incluindo sub-KRs).
          </>
        )}
        <br />
        <br />
        Esta operação é permanente e não pode ser desfeita.
      </p>
    </Modal>
  );
}
