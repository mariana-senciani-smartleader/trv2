import { Plus, X } from 'lucide-react';
import type {
  ItemConfig,
  ChecklistItem,
} from '../../../../shared/onboarding/types';
import editorStyles from '../ItemEditorModal.module.css';
import styles from './ConfigEditor.module.css';

interface ChecklistConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

function emptyItem(): ChecklistItem {
  return {
    id: `i-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    label: '',
  };
}

export function ChecklistConfigEditor({
  config,
  onChange,
}: ChecklistConfigEditorProps) {
  const items =
    config && config.kind === 'checklist'
      ? ((config as { items: ChecklistItem[] }).items ?? [])
      : [];

  function updateItems(next: ChecklistItem[]) {
    onChange({ kind: 'checklist', items: next });
  }

  function addItem() {
    updateItems([...items, emptyItem()]);
  }

  function removeItem(id: string) {
    updateItems(items.filter((i) => i.id !== id));
  }

  function patchItem(id: string, patch: Partial<ChecklistItem>) {
    updateItems(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  return (
    <div className={editorStyles.row}>
      <span className={editorStyles.label}>Itens do checklist</span>
      <div className={styles.list}>
        {items.map((item, idx) => (
          <div key={item.id} className={styles.itemRow}>
            <span className={styles.index}>{idx + 1}</span>
            <div className={styles.itemBody}>
              <input
                type="text"
                className={editorStyles.input}
                placeholder="Título do item"
                value={item.label}
                onChange={(e) => patchItem(item.id, { label: e.target.value })}
              />
              <input
                type="text"
                className={editorStyles.input}
                placeholder="Descrição (opcional)"
                value={item.description ?? ''}
                onChange={(e) =>
                  patchItem(item.id, {
                    description: e.target.value || undefined,
                  })
                }
              />
            </div>
            <button
              type="button"
              className={styles.removeBtn}
              onClick={() => removeItem(item.id)}
              aria-label={`Remover item ${idx + 1}`}
            >
              <X size={14} strokeWidth={2.4} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className={styles.addBtn} onClick={addItem}>
        <Plus size={14} strokeWidth={2.4} />
        Adicionar item
      </button>
    </div>
  );
}
