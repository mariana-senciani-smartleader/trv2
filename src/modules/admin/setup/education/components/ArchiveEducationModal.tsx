import { Button, Icon, Modal } from '@smartleader/ui';
import type { Education } from '../types';

interface ArchiveEducationModalProps {
  open: boolean;
  /** Uma (ação da linha) ou várias (ação em massa). Continua preenchido enquanto o modal anima a saída. */
  targets: Education[];
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmação de arquivar · a escolaridade sai das opções, mas quem já tem ela
 * no perfil continua com ela. Desarquivar não pede confirmação: não tem efeito
 * colateral.
 */
export function ArchiveEducationModal({ open, targets, onCancel, onConfirm }: ArchiveEducationModalProps) {
  const single = targets.length === 1 ? targets[0] : null;

  return (
    <Modal
      open={open}
      onClose={onCancel}
      featuredIcon={<Icon name="archive" size={24} />}
      featuredIconVariant="warning"
      title={single ? 'Arquivar escolaridade?' : `Arquivar ${targets.length} escolaridades?`}
      subtitle={
        single
          ? `"${single.name}" sai das opções de escolaridade. Os colaboradores que já têm essa escolaridade no perfil continuam com ela, e você pode desarquivar quando quiser.`
          : 'As escolaridades selecionadas saem das opções de escolaridade. Os colaboradores que já têm uma delas no perfil continuam com ela, e você pode desarquivar quando quiser.'
      }
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button onClick={onConfirm}>Arquivar</Button>
        </>
      }
    />
  );
}
