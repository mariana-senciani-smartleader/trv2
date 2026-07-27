import { Icon, ProgressBar } from '@smartleader/ui';
import type { ProfilePanelStep } from '../ProfilePanel/ProfilePanel';
import styles from './StepperBar.module.css';

export interface StepperBarProps {
  steps: ProfilePanelStep[];
  onClose: () => void;
}

/** Remove o prefixo "N. " do label (o marcador já mostra o número). */
function cleanLabel(label: string): string {
  return label.replace(/^\d+\.\s*/, '');
}

/**
 * Stepper horizontal fixo no topo do conteúdo · indicador primário de
 * "onde estou" no fluxo da avaliação. À esquerda: chip do avaliado (abre um
 * popover com os resultados no hover/clique) + fechar.
 */
export function StepperBar({ steps, onClose }: StepperBarProps) {
  const doneCount = steps.filter((s) => s.state === 'done').length;
  const allDone = steps.length > 0 && doneCount === steps.length;
  const activeIdx = steps.findIndex((s) => s.state === 'active');
  const currentNumber = allDone ? steps.length : Math.max(0, activeIdx) + 1;
  const progress = steps.length > 0 ? (allDone ? 100 : (doneCount / steps.length) * 100) : 0;

  return (
    <div className={styles.bar}>
      <div className={styles.lead}>
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Fechar avaliação">
          <Icon name="x" size={18} />
        </button>
        <span className={styles.leadDivider} aria-hidden="true" />
      </div>

      <ol className={styles.steps}>
        {steps.map((step, idx) => (
          <li key={step.label} className={styles.step} data-state={step.state}>
            <span className={styles.marker}>
              {step.state === 'done' ? <Icon name="check" size={12} /> : idx + 1}
            </span>
            <span className={styles.label}>{cleanLabel(step.label)}</span>
            {idx < steps.length - 1 && <span className={styles.connector} aria-hidden="true" />}
          </li>
        ))}
      </ol>

      <div className={styles.meta}>
        <span className={styles.metaLabel}>
          Etapa {currentNumber} de {steps.length}
        </span>
        <div className={styles.metaProgress}>
          <ProgressBar value={progress} size="sm" label="Progresso da avaliação" />
        </div>
        <span className={styles.metaPct}>{Math.round(progress)}%</span>
      </div>
    </div>
  );
}
