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
  const { deleteKR, updateKR, krs } = useMetas();
  if (!kr) return null;

  const subKrs = krs.filter(child => child.parentKrId === kr.id);

  // Excluir SEMPRE desconsidera o resultado do consolidado da origem · não há mais
  // política de "preservar ao excluir" (quem quer manter o resultado usa Encerrar).
  const parent = kr.parentKrId ? krs.find(k => k.id === kr.parentKrId) : undefined;
  const childHasResult = !!kr.parentKrId && kr.lastCheckinDate != null;

  const handleConfirm = () => {
    deleteKR(kr.id);
    if (childHasResult && parent) {
      // Sem mais filhos, a origem volta ao valor inicial e a receber check-in direto.
      const remaining = krs.filter(k => k.id !== kr.id && k.parentKrId === kr.parentKrId);
      if (remaining.length === 0) {
        updateKR(parent.id, { currentValue: parent.initialValue, lastCheckinDate: undefined });
      }
    }
    onConfirmed?.();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={kr.parentKrId ? 'Remover KR filho?' : 'Excluir KR?'}
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            {kr.parentKrId ? 'Remover KR filho' : 'Excluir KR'}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {childHasResult ? (
          <>
            Você está prestes a remover o KR filho <strong>{kr.title}</strong>, que já possui
            resultado apurado.
            <br />
            <br />
            O resultado será <strong>desconsiderado do consolidado</strong>: o KR de origem é
            recalculado sem este filho (e volta ao valor inicial se for o último).
            <br />
            <br />
            <span style={{ color: 'var(--sl-text-tertiary)' }}>
              Para manter o resultado no consolidado, use <strong>Encerrar</strong> em vez de
              Remover.
            </span>
          </>
        ) : (
          <>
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
          </>
        )}
      </p>
    </Modal>
  );
}
