import { Button, Modal } from '@smartleader/ui';
import type { OKR } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmDeleteOkrModalProps {
  open: boolean;
  onClose: () => void;
  okr: OKR | null;
  /** Disparado após excluir com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
  /** B (Nova) · ids que saem (OKR + OKRs de Time + KRs em cascata) · exibição
   *  transitória de 2s + fade antes de sumir da árvore. */
  onLeaving?: (ids: string[]) => void;
}

export default function ConfirmDeleteOkrModal({
  open,
  onClose,
  okr,
  onConfirmed,
  onLeaving,
}: ConfirmDeleteOkrModalProps) {
  const { deleteOKR, okrs, krs, deletedOkrIds } = useMetas();
  if (!okr) return null;

  // Exclusão em cascata · o próprio OKR + os OKRs de Time descendentes (qualquer
  // profundidade) e todos os KRs vinculados a eles. Espelha o comportamento do provider.
  const cascadeOkrIds = new Set<string>([okr.id]);
  const stack = [okr.id];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    for (const o of okrs) {
      if (o.parentOkrId === cur && !cascadeOkrIds.has(o.id) && !deletedOkrIds.has(o.id)) {
        cascadeOkrIds.add(o.id);
        stack.push(o.id);
      }
    }
  }
  const childOkrCount = cascadeOkrIds.size - 1;
  const krsToRemove = krs.filter(kr => cascadeOkrIds.has(kr.okrId));

  const handleConfirm = () => {
    // Antes de excluir, sinaliza a saída (OKR + descendentes + KRs) pra Nova tocar a
    // animação de graça+fade · o deleteOKR remove do cálculo, mas o render segura 2s.
    onLeaving?.([...cascadeOkrIds, ...krsToRemove.map(k => k.id)]);
    deleteOKR(okr.id);
    onConfirmed?.();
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
        {(childOkrCount > 0 || krsToRemove.length > 0) && (
          <>
            {' '}
            Esta ação é em cascata e também excluirá
            {childOkrCount > 0 && (
              <>
                {' '}
                <strong>{childOkrCount}</strong>{' '}
                {childOkrCount === 1 ? 'OKR de Time vinculado' : 'OKRs de Time vinculados'}
              </>
            )}
            {childOkrCount > 0 && krsToRemove.length > 0 && ' e'}
            {krsToRemove.length > 0 && (
              <>
                {' '}
                <strong>{krsToRemove.length}</strong>{' '}
                {krsToRemove.length === 1 ? 'KR vinculado' : 'KRs vinculados'} (incluindo sub-KRs)
              </>
            )}
            .
          </>
        )}
        <br />
        <br />
        O OKR sai da árvore e deixa de contar no ciclo, mas pode ser restaurado depois
        em Visibilidade › Excluídos.
      </p>
    </Modal>
  );
}
