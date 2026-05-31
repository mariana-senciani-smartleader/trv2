import { Button, Modal } from '@smartleader/ui';
import { Lock } from 'lucide-react';

interface CycleLockedModalProps {
  open: boolean;
  onClose: () => void;
  cycleName: string;
}

/**
 * Ciclo encerrado · variante somente-leitura pra Líder/Colaborador. Encerrar e
 * Reabrir ciclo são exclusivos do Admin, então esses perfis só recebem o aviso
 * de que as ações estão indisponíveis (sem botão de Reabrir · ver BlockedActionModal
 * que é a variante do Admin).
 */
export default function CycleLockedModal({ open, onClose, cycleName }: CycleLockedModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      closeButton={false}
      size="sm"
      featuredIcon={<Lock size={24} strokeWidth={2} aria-hidden="true" />}
      title="Ciclo encerrado"
      subtitle={
        <>
          O ciclo <strong>"{cycleName}"</strong> está encerrado e as ações estão indisponíveis.
        </>
      }
      actions={
        <Button variant="primary" size="md" onClick={onClose}>
          Voltar
        </Button>
      }
    />
  );
}
