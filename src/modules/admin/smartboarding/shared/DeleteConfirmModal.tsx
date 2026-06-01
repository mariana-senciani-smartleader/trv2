import { Modal, Button } from '@smartleader/ui';
import { useSmartboarding } from '../useSmartboarding';

interface DeleteConfirmModalProps {
  /** itemId do item custom a remover · null = modal fechado. */
  itemId: string | null;
  onClose: () => void;
}

/**
 * Confirma a remoção de um item custom · processos que referenciam o item
 * perdem a referência. Só itens custom devem chegar aqui (o ItemCard só
 * mostra o botão de excluir pra isOfficial=false).
 */
export function DeleteConfirmModal({ itemId, onClose }: DeleteConfirmModalProps) {
  const { deleteItem, getItem } = useSmartboarding();
  const item = itemId ? getItem(itemId) : undefined;

  function handleConfirm() {
    if (itemId) deleteItem(itemId);
    onClose();
  }

  return (
    <Modal
      open={itemId !== null}
      onClose={onClose}
      title={item ? `Remover "${item.name}"?` : 'Remover item?'}
      subtitle="Processos que referenciam este item perdem a referência. Esta ação não pode ser desfeita."
      size="sm"
      featuredIconVariant="warning"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={handleConfirm}>
            Remover
          </Button>
        </>
      }
    />
  );
}
