import { Button, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmCloseKrModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Disparado após encerrar com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
}

export default function ConfirmCloseKrModal({ open, onClose, kr, onConfirmed }: ConfirmCloseKrModalProps) {
  const { updateKR } = useMetas();
  if (!kr) return null;

  const handleConfirm = () => {
    updateKR(kr.id, { active: false });
    onConfirmed?.();
    onClose();
  };

  const isChild = Boolean(kr.parentKrId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={isChild ? 'Encerrar KR filho?' : 'Encerrar KR?'}
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            {isChild ? 'Encerrar KR filho' : 'Encerrar KR'}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Você está prestes a encerrar o KR <strong>{kr.title}</strong>. O resultado apurado fica
        <strong> congelado e continua contando no consolidado</strong>; ele deixa de receber
        check-ins e sai da lista de KRs ativos. Você pode reabrir depois.
      </p>
    </Modal>
  );
}
