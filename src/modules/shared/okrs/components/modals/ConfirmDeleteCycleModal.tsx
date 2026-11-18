import { Button, Modal } from '@smartleader/ui';
import type { Cycle } from '../../types';

interface ConfirmDeleteCycleModalProps {
  open: boolean;
  onClose: () => void;
  cycle: Cycle | null;
  /** Chamado só quando o ciclo está encerrado · ciclo ativo é bloqueado. */
  onConfirm: () => void;
}

/**
 * Exclusão de ciclo · dois estados num modal só:
 *  - Ciclo ativo  → bloqueia · instrução para encerrar antes (sem ação destrutiva).
 *  - Ciclo encerrado → confirma a exclusão (soft-delete).
 */
export default function ConfirmDeleteCycleModal({
  open,
  onClose,
  cycle,
  onConfirm,
}: ConfirmDeleteCycleModalProps) {
  const isActive = cycle?.status === 'active';
  const cycleName = cycle?.name ?? '';

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={isActive ? 'Não é possível excluir' : 'Excluir ciclo?'}
      size="md"
      actions={
        isActive ? (
          <Button variant="primary" size="md" onClick={onClose}>
            Entendi
          </Button>
        ) : (
          <>
            <Button variant="secondary" size="md" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              size="md"
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              Excluir ciclo
            </Button>
          </>
        )
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {isActive ? (
          <>
            O ciclo <strong>{cycleName}</strong> está ativo e não pode ser excluído. Encerre o ciclo
            antes de excluí-lo.
          </>
        ) : (
          <>
            Tem certeza que deseja excluir o ciclo <strong>{cycleName}</strong>? Ele deixa de aparecer
            na seleção e nos cálculos. Essa ação não pode ser desfeita por aqui.
          </>
        )}
      </p>
    </Modal>
  );
}
