import { Button, Modal } from '@smartleader/ui';

interface ConfirmDeleteRowModalProps {
  open: boolean;
  onClose: () => void;
  /** Título do modal · default "Excluir registro?". */
  title?: string;
  /** Nome do item sendo excluído (colaborador/time/ciclo). */
  itemLabel?: string;
  onConfirm: () => void;
}

/**
 * Confirmação de exclusão de uma linha de relatório (colaborador/time/ciclo).
 * Genérico · só recebe o rótulo do item e o callback de confirmação.
 */
export default function ConfirmDeleteRowModal({
  open,
  onClose,
  title = 'Excluir registro?',
  itemLabel,
  onConfirm,
}: ConfirmDeleteRowModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={title}
      size="md"
      actions={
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
            Excluir
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {itemLabel ? (
          <>
            Você está prestes a excluir <strong>{itemLabel}</strong>.
            <br />
            <br />
            Essa ação não pode ser desfeita. Deseja continuar?
          </>
        ) : (
          <>Essa ação não pode ser desfeita. Deseja continuar?</>
        )}
      </p>
    </Modal>
  );
}
