import styles from '../styles/kr.module.css';

interface MiniProgressProps {
  value: number;
  label?: string;
  tone?: 'brand' | 'team';
  hideLabel?: boolean;
}

export default function MiniProgress({ value, label, tone = 'brand', hideLabel = false }: MiniProgressProps) {
  // Preenchimento trava em 100%; o label mostra o valor real (superávit visível).
  const fill = Math.min(100, Math.max(0, value));
  const display = Math.max(0, Math.round(value));
  const fillClass = tone === 'team'
    ? `${styles.miniProgressFill} ${styles.miniProgressFillTeam}`
    : styles.miniProgressFill;
  return (
    <div className={styles.miniProgress}>
      <div className={styles.miniProgressTrack} aria-hidden="true">
        <div
          className={fillClass}
          style={{ width: `${fill}%` }}
        />
      </div>
      {!hideLabel && (
        <span className={styles.miniProgressLabel}>{label ?? `${display}%`}</span>
      )}
    </div>
  );
}
