import { useState, useMemo, useEffect } from 'react';
import { Check } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps, ChecklistItem } from '../types';
import styles from './checklist.module.css';

interface ChecklistValue {
  checkedIds: string[];
  completedAt: string | null;
}

interface ChecklistStepProps extends OnboardingStepProps<ChecklistValue> {
  items: ChecklistItem[];
  stepNumber?: number;
  totalSteps?: number;
}

/* ChecklistStep · usado em custom steps de kind 'checklist'.
   Lista de processos · colaborador marca um por um · avança quando todos
   checados. */
export function ChecklistStep({
  content,
  value,
  onChange,
  onComplete,
  items,
  stepNumber = 1,
  totalSteps = 1,
}: ChecklistStepProps) {
  const [checked, setChecked] = useState<Set<string>>(
    () => new Set(value?.checkedIds ?? []),
  );

  /* Sincroniza onChange quando o conjunto muda · admin pode salvar o
     estado parcial pra retomar depois. */
  useEffect(() => {
    onChange({
      checkedIds: Array.from(checked),
      completedAt: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked]);

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const total = items.length;
  const done = useMemo(
    () => items.filter((it) => checked.has(it.id)).length,
    [items, checked],
  );
  const allDone = total > 0 && done === total;
  const progressPct = total === 0 ? 0 : Math.round((done / total) * 100);

  function handleContinue() {
    onComplete({
      checkedIds: Array.from(checked),
      completedAt: new Date().toISOString(),
    });
  }

  return (
    <StepFrame
      stepNumber={stepNumber}
      totalSteps={totalSteps}
      title={content.title}
      body={content.body}
      onContinue={handleContinue}
      continueDisabled={!allDone}
      continueLabel={allDone ? 'Continuar' : `Faltam ${total - done}`}
    >
      <div className={styles.progress}>
        <span className={styles.progressLabel}>
          {done} de {total} concluídos
        </span>
        <div className={styles.progressTrack}>
          <div
            className={styles.progressFill}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <ul className={styles.list} role="list">
        {items.map((item) => {
          const isChecked = checked.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`${styles.item} ${isChecked ? styles.itemChecked : ''}`}
                onClick={() => toggle(item.id)}
                aria-pressed={isChecked}
              >
                <span
                  className={`${styles.checkbox} ${isChecked ? styles.checkboxChecked : ''}`}
                  aria-hidden="true"
                >
                  {isChecked && <Check size={14} strokeWidth={3} />}
                </span>
                <span className={styles.text}>
                  <p className={`${styles.label} ${isChecked ? styles.labelChecked : ''}`}>
                    {item.label}
                  </p>
                  {item.description && (
                    <p className={styles.description}>{item.description}</p>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </StepFrame>
  );
}

export default ChecklistStep;
