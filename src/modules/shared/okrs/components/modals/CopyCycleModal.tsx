import { Button, Modal } from '@smartleader/ui';

interface CopyCycleModalProps {
  open: boolean;
  onClose: () => void;
  /** Nome do ciclo de origem (mostrado na explicação). */
  sourceCycleName?: string;
  /** Confirma a cópia · abre em seguida o modal de criação pra nomear o novo ciclo. */
  onConfirm: () => void;
}

/**
 * Explica o que a cópia de ciclo faz antes de abrir o form de criação.
 */
export default function CopyCycleModal({
  open,
  onClose,
  sourceCycleName,
  onConfirm,
}: CopyCycleModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Copiar ciclo"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" size="md" onClick={onConfirm}>
            Copiar
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        Vamos criar um novo ciclo a partir{' '}
        {sourceCycleName ? (
          <>
            de <strong>{sourceCycleName}</strong>
          </>
        ) : (
          'do ciclo atual'
        )}
        . Todos os OKRs, KRs e seus responsáveis serão copiados com a mesma estrutura e as
        mesmas metas, mas o atingimento começa zerado · tudo recomeça em 0%.
        <br />
        <br />
        No próximo passo você define o nome, o período e a descrição do novo ciclo.
      </p>
    </Modal>
  );
}
