import { useState } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';

export interface EditarTituloModalProps {
  open: boolean;
  onClose: () => void;
  /** Nome atual do workflow · pré-preenche o input ao abrir. */
  currentName: string;
  /** Salvar · aplica o novo título (já trimado). */
  onSave: (name: string) => void;
}

/* Modal "Editar título do workflow" · um único campo (Título) pré-preenchido
   com o nome atual · Salvar aplica. Aberto pelo dropdown "Ações" da tela de
   workflow preenchido. Modal centralizado simples (sml-ui <Modal>, sem sidebar). */
export function EditarTituloModal({
  open,
  onClose,
  currentName,
  onSave,
}: EditarTituloModalProps) {
  const [name, setName] = useState(currentName);
  const [prevOpen, setPrevOpen] = useState(open);

  /* Reset ao abrir · reinit com o nome atual ("adjust state during render" ·
     sem setState-in-effect · invariante #10). */
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setName(currentName);
  }

  const canSave = name.trim().length > 0;

  function handleSave() {
    if (!canSave) return;
    onSave(name.trim());
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Editar título do workflow"
      subtitle="Altere o nome do workflow do processo seletivo"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="save-01" size={20} />}
            disabled={!canSave}
            onClick={handleSave}
          >
            Salvar
          </Button>
        </>
      }
    >
      <Input
        id="workflow-title-edit"
        label="Título"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Digite o título do workflow..."
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave();
        }}
      />
    </Modal>
  );
}
