import { Button, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmDeleteKrModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Disparado após excluir com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
}

export default function ConfirmDeleteKrModal({ open, onClose, kr, onConfirmed }: ConfirmDeleteKrModalProps) {
  const { deleteKR, krs } = useMetas();
  if (!kr) return null;

  const subKrs = krs.filter(child => child.parentKrId === kr.id);

  const handleConfirm = () => {
    deleteKR(kr.id);
    onConfirmed?.();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={kr.parentKrId ? 'Excluir KR filho?' : 'Excluir KR?'}
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            Excluir KR
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a excluir o KR <strong>{kr.title}</strong>.
        {subKrs.length > 0 && (
          <>
            {' '}
            Esta ação também excluirá <strong>{subKrs.length}</strong>{' '}
            {subKrs.length === 1 ? 'sub-KR' : 'sub-KRs'} e todos os check-ins relacionados.
          </>
        )}
        {subKrs.length === 0 && <> Esta ação também excluirá os check-ins relacionados.</>}
        <br />
        <br />
        Esta operação é permanente e não pode ser desfeita.
      </p>
    </Modal>
  );
}
