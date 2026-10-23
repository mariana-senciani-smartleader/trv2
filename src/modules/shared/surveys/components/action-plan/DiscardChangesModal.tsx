import { Button, Icon, Modal } from '@smartleader/ui';

interface DiscardChangesModalProps {
  open: boolean;
  /** Novo plano ainda não existe · o texto muda de "alterações" pra "plano". */
  isNew?: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

/**
 * "Alterações não salvas" · sair do formulário do plano (X, Cancelar) com mudança
 * pendente pergunta antes de descartar (Victor, 13/10/2026). No modo leitura não
 * aparece: lá o andamento grava na hora.
 */
export function DiscardChangesModal({ open, isNew = false, onKeepEditing, onDiscard }: DiscardChangesModalProps) {
  return (
    <Modal
      open={open}
      onClose={onKeepEditing}
      size="md"
      title={isNew ? 'Descartar o novo plano?' : 'Descartar as alterações?'}
      subtitle={
        isNew
          ? 'O plano ainda não foi criado. Se sair agora, o que você preencheu se perde.'
          : 'Este plano tem alterações não salvas. Se sair agora, elas se perdem.'
      }
      featuredIcon={<Icon name="alert-triangle" size={24} />}
      featuredIconVariant="warning"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onKeepEditing}>
            Continuar editando
          </Button>
          <Button variant="destructive-primary" size="md" onClick={onDiscard}>
            {isNew ? 'Descartar plano' : 'Descartar alterações'}
          </Button>
        </>
      }
    />
  );
}
