import { Button, Modal } from '@smartleader/ui';
import type { OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmCloseOkrModalProps {
  open: boolean;
  onClose: () => void;
  okr: OKR | null;
  /** Disparado após encerrar com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
  /** B (Nova) · ids que saem (OKR + OKRs de Time + KRs em cascata) · exibição
   *  transitória de 3s + fade antes de sumir da árvore. */
  onLeaving?: (ids: string[]) => void;
}

export default function ConfirmCloseOkrModal({ open, onClose, okr, onConfirmed, onLeaving }: ConfirmCloseOkrModalProps) {
  const { deactivateOKR, okrs, krs, deletedOkrIds } = useMetas();
  if (!okr) return null;

  // Encerramento em cascata · o próprio OKR + os OKRs de Time descendentes ativos
  // (qualquer profundidade) e os KRs vinculados a eles. Espelha o provider.
  const cascadeOkrIds = new Set<string>([okr.id]);
  const stack = [okr.id];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    for (const o of okrs) {
      if (o.parentOkrId === cur && o.active && !cascadeOkrIds.has(o.id) && !deletedOkrIds.has(o.id)) {
        cascadeOkrIds.add(o.id);
        stack.push(o.id);
      }
    }
  }
  const childOkrCount = cascadeOkrIds.size - 1;
  const linkedKrCount = krs.filter(kr => cascadeOkrIds.has(kr.okrId) && kr.active).length;

  const handleConfirm = () => {
    // Sinaliza a saída (OKR + descendentes + KRs) pra Nova tocar a graça+fade antes de sumir.
    const leavingKrIds = krs.filter(kr => cascadeOkrIds.has(kr.okrId)).map(kr => kr.id);
    onLeaving?.([...cascadeOkrIds, ...leavingKrIds]);
    deactivateOKR(okr.id);
    onConfirmed?.();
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
        Você está prestes a encerrar o OKR <strong>{okr.title}</strong>.
        {(childOkrCount > 0 || linkedKrCount > 0) && (
          <>
            {' '}
            Ao encerrar, todos os itens vinculados também serão encerrados:
            {childOkrCount > 0 && (
              <>
                {' '}
                <strong>{childOkrCount}</strong>{' '}
                {childOkrCount === 1 ? 'OKR de Time' : 'OKRs de Time'}
              </>
            )}
            {childOkrCount > 0 && linkedKrCount > 0 && ' e'}
            {linkedKrCount > 0 && (
              <>
                {' '}
                <strong>{linkedKrCount}</strong> {linkedKrCount === 1 ? 'KR' : 'KRs'}
              </>
            )}
            .
          </>
        )}
        {' '}
        Os itens encerrados saem da lista de ativos do ciclo e deixam de receber atualizações.
      </p>
    </Modal>
  );
}
