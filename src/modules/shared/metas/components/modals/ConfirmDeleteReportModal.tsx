import { Button, Modal } from '@smartleader/ui';
import type { ReportRow } from '../../logic/reports';

interface ConfirmDeleteReportModalProps {
  open: boolean;
  onClose: () => void;
  targets: ReportRow[];
  onConfirm: () => void;
}

export default function ConfirmDeleteReportModal({
  open,
  onClose,
  targets,
  onConfirm,
}: ConfirmDeleteReportModalProps) {
  const count = targets.length;
  const single = count === 1;

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={single ? 'Excluir relatório?' : 'Excluir relatórios?'}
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
            {single ? 'Excluir relatório' : 'Excluir relatórios'}
          </Button>
        </>
      }
    >
      <p style={{ color: 'var(--sl-text-secondary)', fontSize: 'var(--sl-text-sm)', margin: 0 }}>
        {single ? (
          <>
            Você está prestes a excluir o relatório{' '}
            <strong>{targets[0].name}</strong>.
            <br />
            <br />
            Ao prosseguir com a exclusão, todas as informações deste relatório serão perdidas. Deseja continuar?
          </>
        ) : (
          <>
            Você está prestes a excluir <strong>{count} relatórios</strong>.
            <br />
            <br />
            Ao prosseguir com a exclusão, todas as informações destes relatórios serão perdidas. Deseja continuar?
          </>
        )}
      </p>
    </Modal>
  );
}
