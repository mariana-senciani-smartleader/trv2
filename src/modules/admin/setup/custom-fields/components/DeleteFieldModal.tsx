import { Button, Icon, Modal } from '@smartleader/ui';
import type { CustomField } from '../../../../shared/custom-fields/types';

interface DeleteFieldModalProps {
  field: CustomField | null;
  onCancel: () => void;
  onConfirm: (field: CustomField) => void;
}

/** Confirmação da produção (SweetAlert) · apagar o campo apaga o valor dele em todos os perfis. */
export function DeleteFieldModal({ field, onCancel, onConfirm }: DeleteFieldModalProps) {
  return (
    <Modal
      open={field !== null}
      onClose={onCancel}
      featuredIcon={<Icon name="trash-01" size={24} />}
      featuredIconVariant="error"
      title="Excluir este campo?"
      subtitle={
        field
          ? `O campo "${field.name}" e todos os valores preenchidos nele serão excluídos dos perfis dos colaboradores.`
          : undefined
      }
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={() => field && onConfirm(field)}>
            Excluir campo
          </Button>
        </>
      }
    />
  );
}
