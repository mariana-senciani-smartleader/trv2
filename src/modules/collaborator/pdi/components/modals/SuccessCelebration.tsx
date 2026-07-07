import { useEffect } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './SuccessCelebration.module.css';

export interface SuccessCelebrationProps {
  /** Chamado quando a celebração termina (auto-dismiss). */
  onDone: () => void;
  /** Duração até o auto-dismiss em ms. Default 2800. */
  durationMs?: number;
}

const CONFETTI = Array.from({ length: 28 });

export function SuccessCelebration({ onDone, durationMs = 2800 }: SuccessCelebrationProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDone, durationMs]);

  return (
    <div className={styles.overlay} role="dialog" aria-live="polite" aria-label="Avaliação finalizada">
      <div className={styles.confetti} aria-hidden="true">
        {CONFETTI.map((_, i) => (
          <span
            key={i}
            className={styles.piece}
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i % 7) * 0.12}s`,
              background: [
                'var(--sl-brand-600)',
                'var(--sl-success-500)',
                'var(--sl-warning-500)',
                'var(--sl-error-500)',
              ][i % 4],
            }}
          />
        ))}
      </div>

      <div className={styles.card}>
        <span className={styles.trophy}>
          <Icon name="trophy-01" size={40} />
        </span>
        <h2 className={styles.title}>Muito bem!</h2>
        <p className={styles.text}>Você finalizou todas as etapas.</p>
      </div>
    </div>
  );
}
