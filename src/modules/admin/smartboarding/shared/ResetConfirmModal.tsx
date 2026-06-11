import { Modal, Button } from '@smartleader/ui';
import { useSmartboarding } from '../useSmartboarding';

interface ResetConfirmModalProps {
  /** itemId do item oficial a restaurar · null = modal fechado. */
  itemId: string | null;
  onClose: () => void;
}

/**
 * Confirma o reset de um item oficial · volta texto, mídia e config aos
 * valores default seedados de CANONICAL_STEPS. Só itens oficiais aparecem
 * aqui (o ItemCard só mostra o botão de restaurar pra isOfficial=true).
 */
export function ResetConfirmModal({ itemId, onClose }: ResetConfirmModalProps) {
  const { resetOfficialItem, getItem } = useSmartboarding();
  const item = itemId ? getItem(itemId) : undefined;

  function handleConfirm() {
    if (itemId) resetOfficialItem(itemId);
    onClose();
  }

  return (
    <Modal
      open={itemId !== null}
      onClose={onClose}
      title={item ? `Restaurar "${item.name}" ao padrão?` : 'Restaurar item ao padrão?'}
      subtitle="O texto, mídia e config voltam aos valores oficiais. Esta ação não pode ser desfeita."
      size="sm"
      featuredIconVariant="warning"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={handleConfirm}>
            Restaurar
          </Button>
        </>
      }
    />
  );
}
