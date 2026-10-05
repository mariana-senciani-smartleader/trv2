import { useEffect } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './ResultsLoading.module.css';

export interface ResultsLoadingProps {
  /** Chamado quando o carregamento termina (auto-dismiss). */
  onDone: () => void;
  /** Duração até abrir o relatório em ms. Default 2200. */
  durationMs?: number;
}

export function ResultsLoading({ onDone, durationMs = 2200 }: ResultsLoadingProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDone, durationMs]);

  return (
    <div className={styles.overlay} role="dialog" aria-live="polite" aria-label="Carregando seus resultados">
      <div className={styles.card}>
        <span className={styles.ring} aria-hidden="true">
          <span className={styles.spinner} />
          <span className={styles.icon}>
            <Icon name="clipboard-check" size={28} />
          </span>
        </span>
        <h2 className={styles.title}>Carregando seus resultados</h2>
        <p className={styles.text}>Estamos organizando o relatório final da avaliação.</p>
      </div>
    </div>
  );
}
