import { useEffect, useState } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';

export interface NewWorkflowModalProps {
  open: boolean;
  onClose: () => void;
  /** Continuar · cria o workflow com o nome informado. */
  onConfirm: (name: string) => void;
}

/* Modal "Novo Workflow" (Figma 57-9349) · só pede o nome do workflow ·
   Continuar cria um workflow vazio (Triagem + Aprovados). Modal centralizado
   simples (sem sidebar) · usa o <Modal> Tier 1 do sml-ui. */
export function NewWorkflowModal({ open, onClose, onConfirm }: NewWorkflowModalProps) {
  const [name, setName] = useState('');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- limpa o campo nome a cada abertura do modal · reset por mudança de prop
    if (open) setName('');
  }, [open]);

  const canContinue = name.trim().length > 0;

  function handleContinue() {
    if (!canContinue) return;
    onConfirm(name.trim());
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Novo Workflow"
      subtitle="Dê um nome ao workflow para prosseguir com sua configuração"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconTrailing={<Icon name="arrow-right" size={20} />}
            disabled={!canContinue}
            onClick={handleContinue}
          >
            Continuar
          </Button>
        </>
      }
    >
      <Input
        id="new-workflow-name"
        label="Título"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Digite o título do workflow..."
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleContinue();
        }}
      />
    </Modal>
  );
}
