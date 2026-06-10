import { Plus, X } from 'lucide-react';
import type {
  ItemConfig,
  TrainingItem,
} from '../../../../shared/onboarding/types';
import editorStyles from '../ItemEditorModal.module.css';
import styles from './ConfigEditor.module.css';

interface TrainingConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

function emptyTraining(): TrainingItem {
  return {
    id: `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
  };
}

export function TrainingConfigEditor({
  config,
  onChange,
}: TrainingConfigEditorProps) {
  const trainings =
    config && config.kind === 'training'
      ? ((config as { trainings: TrainingItem[] }).trainings ?? [])
      : [];

  function updateTrainings(next: TrainingItem[]) {
    onChange({ kind: 'training', trainings: next });
  }

  function addTraining() {
    updateTrainings([...trainings, emptyTraining()]);
  }

  function removeTraining(id: string) {
    updateTrainings(trainings.filter((t) => t.id !== id));
  }

  function patchTraining(id: string, patch: Partial<TrainingItem>) {
    updateTrainings(
      trainings.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    );
  }

  return (
    <div className={editorStyles.row}>
      <span className={editorStyles.label}>Treinamentos sugeridos</span>
      <div className={styles.list}>
        {trainings.map((t, idx) => (
          <div key={t.id} className={styles.itemRow}>
            <span className={styles.index}>{idx + 1}</span>
            <div className={styles.itemBody}>
              <input
                type="text"
                className={editorStyles.input}
                placeholder="Título do treinamento"
                value={t.title}
                onChange={(e) => patchTraining(t.id, { title: e.target.value })}
              />
              <div className={styles.inlineRow}>
                <input
                  type="text"
                  className={editorStyles.input}
                  placeholder="Descrição (opcional)"
                  value={t.description ?? ''}
                  onChange={(e) =>
                    patchTraining(t.id, {
                      description: e.target.value || undefined,
                    })
                  }
                />
                <input
                  type="number"
                  min={1}
                  className={`${editorStyles.input} ${styles.durationInput}`}
                  placeholder="min"
                  value={t.durationMin ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    const num = raw === '' ? undefined : Number(raw);
                    patchTraining(t.id, {
                      durationMin: num && num > 0 ? num : undefined,
                    });
                  }}
                />
              </div>
            </div>
            <button
              type="button"
              className={styles.removeBtn}
              onClick={() => removeTraining(t.id)}
              aria-label={`Remover treinamento ${idx + 1}`}
            >
              <X size={14} strokeWidth={2.4} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className={styles.addBtn} onClick={addTraining}>
        <Plus size={14} strokeWidth={2.4} />
        Adicionar treinamento
      </button>
    </div>
  );
}
