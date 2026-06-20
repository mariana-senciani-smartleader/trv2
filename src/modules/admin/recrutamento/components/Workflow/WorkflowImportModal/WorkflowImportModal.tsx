import { useEffect, useMemo, useState } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';
import { MOCK_WORKFLOWS, type Workflow } from '../../../data/workflows';
import { WorkflowImportCard } from './WorkflowImportCard';
import styles from './WorkflowImportModal.module.css';

export interface WorkflowImportModalProps {
  open: boolean;
  onClose: () => void;
  /** Confirma a importação do workflow selecionado. */
  onConfirm: (workflow: Workflow) => void;
}

/* Modal de importação de workflow (Figma 58-12661) · busca + lista de
   workflows prontos (radio-select) · cada card expande pra mostrar as etapas
   via ProgressSteps featured vertical. Confirmar aplica o selecionado. */
export function WorkflowImportModal({
  open,
  onClose,
  onConfirm,
}: WorkflowImportModalProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  /* Reset ao abrir · nada selecionado e todas as etapas ocultas. */
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset do estado a cada abertura (nada selecionado, etapas ocultas) · reset por mudança de prop
      setSearch('');
      setSelectedId(null);
      setExpandedId(null);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MOCK_WORKFLOWS;
    return MOCK_WORKFLOWS.filter((w) => w.name.toLowerCase().includes(q));
  }, [search]);

  function handleConfirm() {
    const workflow = MOCK_WORKFLOWS.find((w) => w.id === selectedId);
    if (workflow) onConfirm(workflow);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      maxHeight="viewport"
      headerType="horizontalLeftAligned"
      featuredIcon={<Icon name="upload-01" size={24} />}
      title="Importar Workflow"
      subtitle="Importe um workflow pronto de outra vaga para você usar"
      divider
      actions={
        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconTrailing={<Icon name="arrow-right" size={20} />}
            disabled={!selectedId}
            onClick={handleConfirm}
          >
            Confirmar
          </Button>
        </div>
      }
    >
      <div className={styles.body}>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar workflow..."
          iconLeading={<Icon name="search-lg" size={16} />}
          aria-label="Pesquisar workflow"
        />

        <div className={styles.list} role="radiogroup" aria-label="Workflows disponíveis">
          {filtered.length === 0 && (
            <p className={styles.empty}>Nenhum workflow encontrado.</p>
          )}
          {filtered.map((w) => (
            <WorkflowImportCard
              key={w.id}
              workflow={w}
              selected={selectedId === w.id}
              expanded={expandedId === w.id}
              onSelect={() => setSelectedId(w.id)}
              onToggleExpand={() =>
                setExpandedId((prev) => (prev === w.id ? null : w.id))
              }
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
