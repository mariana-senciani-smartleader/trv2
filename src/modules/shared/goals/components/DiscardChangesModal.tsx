import { Button, Modal } from '@smartleader/ui';
import { CircleAlert } from 'lucide-react';

interface DiscardChangesModalProps {
  open: boolean;
  /** Fica na tela · o usuário desistiu de sair. */
  onCancel: () => void;
  /** Sai e perde o que foi digitado. */
  onConfirm: () => void;
}

/**
 * Confirmação antes de descartar lançamentos não salvos.
 *
 * O comportamento não existia no modal antigo · lá fechar era fechar. Na página
 * o risco é outro: a pessoa pode ter preenchido doze meses e sair por um clique
 * no "Voltar" do topo.
 *
 * A ação destrutiva é a de sair, então é ela que leva a variante destrutiva e
 * fica à direita; o botão neutro ("Continuar editando") é o caminho seguro e
 * responde ao Esc e ao clique fora, que o `Modal` do DS já trata como fechar.
 */
export function DiscardChangesModal({ open, onCancel, onConfirm }: DiscardChangesModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      size="sm"
      featuredIcon={<CircleAlert size={20} strokeWidth={2} />}
      featuredIconVariant="warning"
      headerType="horizontalLeftAligned"
      divider
      title="Descartar a apuração preenchida?"
      subtitle="Os valores lançados e ainda não salvos serão perdidos."
      actions={
        <>
          <Button variant="secondary" onClick={onCancel}>
            Continuar editando
          </Button>
          <Button variant="destructive-primary" onClick={onConfirm}>
            Descartar e sair
          </Button>
        </>
      }
    >
      <span />
    </Modal>
  );
}
