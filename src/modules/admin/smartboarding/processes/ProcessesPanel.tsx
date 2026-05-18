import { useState } from 'react';
import { Button } from '@smartleader/ui';
import { Plus } from 'lucide-react';
import { useSmartboarding } from '../useSmartboarding';
import { ProcessCard } from './ProcessCard';
import { ProcessEditorModal } from './ProcessEditorModal';
import styles from '../styles/smartboarding.module.css';

export function ProcessesPanel() {
  const { draft } = useSmartboarding();
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <h2 className={styles.toolbarTitle}>Processos de onboarding</h2>
          <p className={styles.toolbarHint}>
            Cada processo é uma sequência de itens aplicada a um conjunto de cargos · vendedores, gerentes, etc.
          </p>
        </div>
        <div className={styles.toolbarActions}>
          <Button
            variant="primary"
            size="sm"
            iconLeading={<Plus size={14} strokeWidth={2.4} />}
            onClick={() => setEditingId('new')}
          >
            Novo processo
          </Button>
        </div>
      </div>

      {draft.processes.length === 0 ? (
        <div className={styles.emptyState}>
          <strong>Sem processos cadastrados</strong>
          <p>Crie um processo pra começar · admin associa items do catálogo a roles.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {draft.processes.map((process) => (
            <ProcessCard
              key={process.id}
              process={process}
              onEdit={() => setEditingId(process.id)}
            />
          ))}
        </ul>
      )}

      <ProcessEditorModal
        processId={editingId}
        onClose={() => setEditingId(null)}
      />
    </div>
  );
}
