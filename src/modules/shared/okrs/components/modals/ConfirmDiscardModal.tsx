import { Button, Modal } from '@smartleader/ui';

interface ConfirmDiscardModalProps {
  open: boolean;
  /** Volta pro formulário · não descarta nada. */
  onClose: () => void;
  /** Confirma o descarte · fecha o formulário e perde os dados digitados. */
  onConfirm: () => void;
}

/**
 * Confirmação de descarte ao cancelar um formulário (Criar/Editar KR). Sai do
 * formulário só após o usuário confirmar que perde os dados digitados · evita
 * fechamento acidental (por isso o form não tem mais X nem fechar por overlay).
 */
export default function ConfirmDiscardModal({ open, onClose, onConfirm }: ConfirmDiscardModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Descartar alterações?"
      size="sm"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Continuar editando
          </Button>
          <Button variant="destructive-primary" size="md" onClick={onConfirm}>
            Descartar
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Os dados digitados serão perdidos. Tem certeza que deseja sair sem salvar?
      </p>
    </Modal>
  );
}
