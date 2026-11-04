import { Button, Modal } from '@smartleader/ui';
import type { KeyResult } from '../../types';
import { useMetas } from '../../../../../hooks/useMetas';

interface ConfirmDeleteKrModalProps {
  open: boolean;
  onClose: () => void;
  kr: KeyResult | null;
  /** Disparado após excluir com sucesso · usado pra toast de sucesso no pai. */
  onConfirmed?: () => void;
  /** B (Nova) · exclusão vira soft-delete retido (revelável por "Mostrar excluídos")
   *  em vez de hard-delete. A versão A (atual) mantém a remoção definitiva. */
  softDelete?: boolean;
  /** B (Nova) · ids soft-excluídos (KR + subárvore). Usado pra exibição transitória
   *  de 2s + fade antes de sumir da árvore. */
  onExcluded?: (krIds: string[]) => void;
}

export default function ConfirmDeleteKrModal({ open, onClose, kr, onConfirmed, softDelete, onExcluded }: ConfirmDeleteKrModalProps) {
  const { deleteKR, updateKR, krs } = useMetas();
  if (!kr) return null;

  const subKrs = krs.filter(child => child.parentKrId === kr.id);

  // Excluir SEMPRE desconsidera o resultado do consolidado da origem · não há mais
  // política de "preservar ao excluir" (quem quer manter o resultado usa Encerrar).
  const parent = kr.parentKrId ? krs.find(k => k.id === kr.parentKrId) : undefined;
  const childHasResult = !!kr.parentKrId && kr.lastCheckinDate != null;

  const recalcParentIfLastChild = () => {
    if (!(childHasResult && parent)) return;
    // recomputeParents ignora o excluído; se era o último sub-KR que contava
    // (não-excluído), a origem volta ao valor inicial.
    const remaining = krs.filter(
      k => k.id !== kr.id && k.parentKrId === kr.parentKrId && !k.deleted,
    );
    if (remaining.length === 0) {
      updateKR(parent.id, { currentValue: parent.initialValue, lastCheckinDate: undefined });
    }
  };

  const handleConfirm = () => {
    if (softDelete) {
      // B (Nova) · soft-delete: o KR fica retido no estado (revelável por
      // "Visibilidade › Excluídos") e o resultado sai do consolidado.
      updateKR(kr.id, { active: false, deleted: true });
      subKrs.forEach(sk => updateKR(sk.id, { active: false, deleted: true }));
      recalcParentIfLastChild();
      onExcluded?.([kr.id, ...subKrs.map(s => s.id)]);
    } else {
      // A (atual) · hard-delete (remove KR + sub-KRs do estado) e recalcula a origem.
      deleteKR(kr.id);
      recalcParentIfLastChild();
    }
    onConfirmed?.();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={kr.parentKrId ? 'Remover sub-KR?' : 'Excluir KR?'}
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={handleConfirm}>
            {kr.parentKrId ? 'Remover sub-KR' : 'Excluir KR'}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {childHasResult ? (
          <>
            Você está prestes a excluir o sub-KR <strong>{kr.title}</strong>, que já possui
            resultado apurado.
            <br />
            <br />
            O resultado será <strong>desconsiderado do consolidado</strong>: o KR de origem é
            recalculado sem este sub-KR (e volta ao valor inicial se for o último).
            <br />
            <br />
            <span style={{ color: 'var(--sl-text-tertiary)' }}>
              Para manter o resultado no consolidado, use <strong>Encerrar</strong> em vez de
              Excluir.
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
            {softDelete
              ? 'O resultado sai do consolidado. Você pode restaurar depois em Visibilidade › Excluídos.'
              : 'Esta operação é permanente e não pode ser desfeita.'}
          </>
        )}
      </p>
    </Modal>
  );
}
