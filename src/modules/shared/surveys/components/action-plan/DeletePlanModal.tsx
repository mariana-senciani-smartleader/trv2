import { Button, Icon, Modal } from '@smartleader/ui';

interface DeletePlanModalProps {
  open: boolean;
  planName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Confirmação de exclusão · só o criador chega aqui. */
export function DeletePlanModal({ open, planName, onCancel, onConfirm }: DeletePlanModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="md"
      title="Excluir plano de ação?"
      subtitle={`“${planName}” sai da lista de planos da pesquisa. O histórico fica guardado e os administradores ainda conseguem consultá-lo.`}
      featuredIcon={<Icon name="trash-01" size={24} />}
      featuredIconVariant="error"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" size="md" onClick={onConfirm}>
            Excluir plano
          </Button>
        </>
      }
    />
  );
}
