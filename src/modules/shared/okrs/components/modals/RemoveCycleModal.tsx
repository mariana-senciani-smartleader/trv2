import { Button, Modal } from '@smartleader/ui';

interface RemoveCycleModalProps {
  open: boolean;
  onClose: () => void;
  cycleName?: string;
  onConfirm: () => void;
}

/**
 * Aviso ao remover um ciclo do dropdown · deixa claro que NÃO exclui o ciclo:
 * ele só sai da lista do dropdown, continua salvo e no Relatório de Ciclo.
 */
export default function RemoveCycleModal({
  open,
  onClose,
  cycleName,
  onConfirm,
}: RemoveCycleModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title="Remover ciclo do dropdown?"
      size="md"
      actions={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            Remover
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {cycleName ? (
          <>
            O ciclo <strong>{cycleName}</strong>{' '}
          </>
        ) : (
          'Este ciclo '
        )}
        sai apenas do <strong>dropdown de seleção</strong>. Nada é excluído · o ciclo continua
        salvo e segue aparecendo no <strong>Relatório Completo do Ciclo</strong>.
      </p>
    </Modal>
  );
}
