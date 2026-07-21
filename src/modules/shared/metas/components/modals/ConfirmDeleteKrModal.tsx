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
   *  de 5s + fade antes de sumir da árvore. */
  onExcluded?: (krIds: string[]) => void;
}

export default function ConfirmDeleteKrModal({ open, onClose, kr, onConfirmed, softDelete, onExcluded }: ConfirmDeleteKrModalProps) {
  const { deleteKR, updateKR, krs, preserveChildResultOnRemoval } = useMetas();
  if (!kr) return null;

  const subKrs = krs.filter(child => child.parentKrId === kr.id);

  // Card 86ahbgzaa / alinhamento técnico · a decisão sobre o resultado de um KR filho
  // removido é uma POLÍTICA do Admin (Configurações), não uma escolha por exclusão:
  //  - Preservar: o filho vira read-only e segue contando no consolidado da origem.
  //  - Limpar: o filho sai e o consolidado é recalculado sem ele.
  const parent = kr.parentKrId ? krs.find(k => k.id === kr.parentKrId) : undefined;
  const childHasResult = !!kr.parentKrId && kr.lastCheckinDate != null;

  const recalcParentIfLastChild = () => {
    if (!(childHasResult && parent)) return;
    const remaining = krs.filter(
      k => k.id !== kr.id && k.parentKrId === kr.parentKrId && (k.active || k.resultPreserved),
    );
    if (remaining.length === 0) {
      updateKR(parent.id, { currentValue: parent.initialValue, lastCheckinDate: undefined });
    }
  };

  const handleConfirm = () => {
    const preserve = childHasResult && !!parent && preserveChildResultOnRemoval;

    if (softDelete) {
      // B (Nova) · soft-delete: o KR fica retido no estado (recycle bin) e a árvore
      // o esconde · "Mostrar excluídos" revela. `resultPreserved` segue sendo o
      // subcaso de filho-com-resultado que continua no consolidado da origem.
      updateKR(kr.id, { active: false, deleted: true, resultPreserved: preserve });
      // Cascata · sub-KRs saem junto (não preservam · não são filho-com-resultado).
      subKrs.forEach(sk => updateKR(sk.id, { active: false, deleted: true }));
      // Limpar (política off) · recomputeParents já ignora deletado não-preservado;
      // se era o último filho que contava, volta a origem ao valor inicial.
      if (!preserve) recalcParentIfLastChild();
      onExcluded?.([kr.id, ...subKrs.map(s => s.id)]);
    } else if (preserve) {
      // A (atual) · preserva sem soft-delete de árvore (comportamento baseline).
      updateKR(kr.id, { active: false, resultPreserved: true });
    } else if (childHasResult && parent) {
      // A (atual) · limpar · remove e recalcula.
      deleteKR(kr.id);
      recalcParentIfLastChild();
    } else {
      // A (atual) · hard-delete (remove KR + sub-KRs do estado).
      deleteKR(kr.id);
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
            {preserveChildResultOnRemoval ? (
              <>
                Pela configuração atual, o resultado será <strong>preservado no KR de origem</strong>:
                o filho fica somente leitura e continua contando no progresso consolidado.
              </>
            ) : (
              <>
                Pela configuração atual, o resultado será <strong>removido do consolidado</strong>:
                o KR de origem é recalculado sem este filho (e volta ao valor inicial se for o
                último).
              </>
            )}
            <br />
            <br />
            <span style={{ color: 'var(--sl-text-tertiary)' }}>
              O Admin define essa política em Configurações · Decomposição de KR.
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
