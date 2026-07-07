import { Button, Icon, Modal } from '@smartleader/ui';

export interface FinishConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function FinishConfirmModal({ open, onClose, onConfirm }: FinishConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      headerType="centerAligned"
      featuredIcon={<Icon name="alert-triangle" size={24} />}
      featuredIconVariant="warning"
      title="Deseja finalizar a avaliação?"
      subtitle="Ao confirmar, as respostas não poderão ser alteradas."
      actionsType="verticalFill"
      actions={
        <>
          <Button variant="primary" onClick={onConfirm}>
            Finalizar Avaliação
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Voltar e continuar editando
          </Button>
        </>
      }
    />
  );
}
