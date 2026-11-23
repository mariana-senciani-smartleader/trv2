import { Button, Icon, Modal } from '@smartleader/ui';
import { fieldTypeLabel } from '../rules/customFields';
import type { CustomField, FieldTypeId } from '../../../../shared/custom-fields/types';

export interface PendingTypeChange {
  field: CustomField;
  nextType: FieldTypeId;
}

interface TypeChangeModalProps {
  change: PendingTypeChange | null;
  onCancel: () => void;
  onConfirm: (change: PendingTypeChange) => void;
}

function profilesLabel(count: number): string {
  return `${count} ${count === 1 ? 'perfil' : 'perfis'}`;
}

/**
 * Aviso antes de trocar o tipo de um campo que já tem respostas · as respostas
 * atuais não se convertem para o tipo novo e são apagadas na confirmação.
 */
export function TypeChangeModal({ change, onCancel, onConfirm }: TypeChangeModalProps) {
  return (
    <Modal
      open={change !== null}
      onClose={onCancel}
      /* Abre por cima do painel de edição, que continua montado atrás. */
      baseZIndex={400}
      featuredIcon={<Icon name="alert-triangle" size={24} />}
      featuredIconVariant="warning"
      title={change ? `Trocar o tipo para ${fieldTypeLabel(change.nextType)}?` : undefined}
      subtitle={
        change
          ? `O campo "${change.field.name}" (${fieldTypeLabel(change.field.type)}) tem resposta em ${profilesLabel(change.field.answeredCount)}. As respostas atuais não são convertidas para ${fieldTypeLabel(change.nextType)} e serão apagadas na troca, ficando esses colaboradores como Não informado até uma nova resposta.`
          : undefined
      }
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={() => change && onConfirm(change)}>
            Trocar e apagar respostas
          </Button>
        </>
      }
    />
  );
}
