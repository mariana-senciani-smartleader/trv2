import { Button, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmCloseKrModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Disparado após encerrar com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
  /** B (Nova) · ids encerrados (KR + subárvore). Usado pra exibição transitória de
   *  2s + fade antes de sumir da árvore (mesma animação do soft-delete). */
  onClosed?: (krIds: string[]) => void;
}

export default function ConfirmCloseKrModal({ open, onClose, kr, onConfirmed, onClosed }: ConfirmCloseKrModalProps) {
  const { closeKR, krs } = useMetas();
  if (!kr) return null;

  const subKrs = krs.filter(child => child.parentKrId === kr.id);

  const handleConfirm = () => {
    closeKR(kr.id);
    onClosed?.([kr.id, ...subKrs.map(s => s.id)]);
    onConfirmed?.();
    onClose();
  };

  const isChild = Boolean(kr.parentKrId);
  const activeSubKrs = krs.filter(child => child.parentKrId === kr.id && child.active);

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
        check-ins e cobranças de atualização/atraso, e sai da lista de KRs ativos. Você pode
        reabrir depois.
        {activeSubKrs.length > 0 && (
          <>
            {' '}
            Os <strong>{activeSubKrs.length}</strong>{' '}
            {activeSubKrs.length === 1 ? 'sub-KR ativo' : 'sub-KRs ativos'} também{' '}
            {activeSubKrs.length === 1 ? 'será encerrado' : 'serão encerrados'} em cascata.
          </>
        )}
      </p>
    </Modal>
  );
}
