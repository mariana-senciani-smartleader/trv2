import { Modal, Button, Icon } from '@smartleader/ui';

export interface ConfirmDeleteModalProps {
  open: boolean;
  count: number;
  singleJobTitle?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  count,
  singleJobTitle,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const isBulk = count > 1;
  const title = isBulk ? `Excluir ${count} vagas?` : 'Excluir vaga?';
  const subtitle = isBulk
    ? 'As vagas selecionadas serão removidas permanentemente. Esta ação é irreversível e candidaturas relacionadas perdem o vínculo.'
    : singleJobTitle
      ? `A vaga "${singleJobTitle}" será removida permanentemente. Esta ação é irreversível e candidaturas relacionadas perdem o vínculo.`
      : 'A vaga será removida permanentemente. Esta ação é irreversível e candidaturas relacionadas perdem o vínculo.';

  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      subtitle={subtitle}
      size="sm"
      featuredIcon={<Icon name="trash-03" size={24} />}
      featuredIconVariant="error"
      featuredIconShape="circle"
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant="destructive-primary" onClick={onConfirm}>
            Excluir
          </Button>
        </>
      }
    />
  );
}
