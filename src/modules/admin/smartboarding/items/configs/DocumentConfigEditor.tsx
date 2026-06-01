import { Plus, X } from 'lucide-react';
import type {
  DocumentSlot,
  ItemConfig,
} from '../../../../shared/onboarding/types';
import {
  DOCUMENT_TYPE_OPTIONS,
  DEFAULT_DOCUMENT_SLOTS,
  genDocumentSlotId,
} from '../../../../shared/onboarding/documentSlots';
import editorStyles from '../ItemEditorModal.module.css';
import styles from './ConfigEditor.module.css';

interface DocumentConfigEditorProps {
  config: ItemConfig | undefined;
  onChange: (config: ItemConfig) => void;
}

function readSlots(config: ItemConfig | undefined): DocumentSlot[] {
  if (config && config.kind === 'document-upload' && Array.isArray(config.slots)) {
    return config.slots;
  }
  return [];
}

function emptySlot(): DocumentSlot {
  return {
    id: genDocumentSlotId(),
    label: '',
    description: '',
    documentType: '',
    required: true,
  };
}

export function DocumentConfigEditor({
  config,
  onChange,
}: DocumentConfigEditorProps) {
  const slots = readSlots(config);

  function updateSlots(next: DocumentSlot[]) {
    onChange({ kind: 'document-upload', slots: next });
  }

  function addSlot() {
    updateSlots([...slots, emptySlot()]);
  }

  function useDefaults() {
    updateSlots(DEFAULT_DOCUMENT_SLOTS.map((s) => ({ ...s })));
  }

  function removeSlot(id: string) {
    updateSlots(slots.filter((s) => s.id !== id));
  }

  function patchSlot(id: string, patch: Partial<DocumentSlot>) {
    updateSlots(slots.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  return (
    <div className={editorStyles.row}>
      <span className={editorStyles.label}>Documentos a coletar</span>

      {slots.length === 0 ? (
        <div className={styles.list}>
          <span className={editorStyles.hint}>
            Nenhum documento configurado · o passo usa os 3 padrão (identidade,
            comprovante de residência e carteira de trabalho).
          </span>
          <div className={styles.btnGroup}>
            <button type="button" className={styles.addBtn} onClick={useDefaults}>
              <Plus size={14} strokeWidth={2.4} />
              Usar os 3 padrão
            </button>
            <button type="button" className={styles.addBtn} onClick={addSlot}>
              <Plus size={14} strokeWidth={2.4} />
              Adicionar documento
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.list}>
            {slots.map((slot, idx) => (
              <div key={slot.id} className={styles.itemRow}>
                <span className={styles.index}>{idx + 1}</span>
                <div className={styles.itemBody}>
                  <input
                    type="text"
                    className={editorStyles.input}
                    placeholder="Nome do documento · ex Identidade (RG ou CNH)"
                    value={slot.label}
                    onChange={(e) => patchSlot(slot.id, { label: e.target.value })}
                  />
                  <div className={styles.inlineRow}>
                    <select
                      className={editorStyles.input}
                      value={slot.documentType}
                      onChange={(e) =>
                        patchSlot(slot.id, { documentType: e.target.value })
                      }
                    >
                      {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <label className={styles.requiredLabel}>
                      <input
                        type="checkbox"
                        checked={slot.required}
                        onChange={(e) =>
                          patchSlot(slot.id, { required: e.target.checked })
                        }
                      />
                      Obrigatório
                    </label>
                  </div>
                  <input
                    type="text"
                    className={editorStyles.input}
                    placeholder="Descrição / instrução (opcional)"
                    value={slot.description ?? ''}
                    onChange={(e) =>
                      patchSlot(slot.id, {
                        description: e.target.value || undefined,
                      })
                    }
                  />
                </div>
                <button
                  type="button"
                  className={styles.removeBtn}
                  onClick={() => removeSlot(slot.id)}
                  aria-label={`Remover documento ${idx + 1}`}
                >
                  <X size={14} strokeWidth={2.4} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" className={styles.addBtn} onClick={addSlot}>
            <Plus size={14} strokeWidth={2.4} />
            Adicionar documento
          </button>
        </>
      )}
    </div>
  );
}
