import { useState } from 'react';
import { Button, Icon, Modal } from '@smartleader/ui';
import { FEEDBACK_CATEGORIES, FEEDBACK_TECHNIQUES } from '../../data/mock';
import styles from './RegistrarFeedbackModal.module.css';

export interface RegistrarFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (categoryLabel: string) => void;
}

export function RegistrarFeedbackModal({ open, onClose, onSaved }: RegistrarFeedbackModalProps) {
  const [category, setCategory] = useState<string | null>(null);
  const [technique, setTechnique] = useState<string | null>(null);

  const selected = FEEDBACK_CATEGORIES.find((c) => c.value === category) ?? null;
  const canSave = category !== null && technique !== null;

  function reset() {
    setCategory(null);
    setTechnique(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleSave() {
    if (!selected) return;
    onSaved(selected.label);
    reset();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      size="md"
      title="Registrar feedback"
      subtitle="Selecione uma categoria de feedback para enviar para o seu colaborador"
      actions={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Fechar
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={handleSave}>
            Salvar Feedback
          </Button>
        </>
      }
    >
      <div className={styles.content}>
        <div className={styles.categories}>
          {FEEDBACK_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              className={styles.category}
              data-selected={category === cat.value ? 'true' : 'false'}
              data-tone={cat.tone}
              onClick={() => {
                setCategory(cat.value);
                setTechnique(null);
              }}
            >
              <span className={styles.categoryIcon}>
                <Icon name={cat.icon} size={22} />
              </span>
              <span className={styles.categoryLabel}>{cat.label}</span>
            </button>
          ))}
        </div>

        {selected && (
          <>
            <p className={styles.hint}>
              <Icon name="lightbulb-02" size={14} /> {selected.hint}
            </p>
            <p className={styles.subLabel}>Escolha qual feedback deseja aplicar:</p>
            <div className={styles.techniques}>
              {FEEDBACK_TECHNIQUES.map((tech) => (
                <button
                  key={tech.value}
                  type="button"
                  className={styles.technique}
                  data-selected={technique === tech.value ? 'true' : 'false'}
                  onClick={() => setTechnique(tech.value)}
                >
                  {tech.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
