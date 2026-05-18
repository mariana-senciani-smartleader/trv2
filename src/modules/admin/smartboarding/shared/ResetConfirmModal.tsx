import { Modal, Button } from '@smartleader/ui';
import { useSmartboarding } from '../useSmartboarding';

interface ResetConfirmModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResetConfirmModal({ open, onClose }: ResetConfirmModalProps) {
  const { reset } = useSmartboarding();

  function handleConfirm() {
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Resetar todas as customizações?"
      subtitle="Todos os textos, ordens e steps desligados voltam pro padrão. Esta ação não pode ser desfeita."
      size="sm"
      featuredIconVariant="warning"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={handleConfirm}>
            Resetar tudo
          </Button>
        </>
      }
    />
  );
}
