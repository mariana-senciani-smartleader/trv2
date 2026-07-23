import styles from '../styles/kr.module.css';

interface MiniProgressProps {
  value: number;
  label?: string;
  tone?: 'brand' | 'team';
  hideLabel?: boolean;
  /** Sobrescreve o peso da fonte do valor · omitido = peso padrão (500) do estilo. */
  labelWeight?: number;
  /** Sobrescreve a cor do valor · omitido = cor padrão (text-secondary) do estilo. */
  labelColor?: string;
}

export default function MiniProgress({
  value,
  label,
  tone = 'brand',
  hideLabel = false,
  labelWeight,
  labelColor,
}: MiniProgressProps) {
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
        <span
          className={styles.miniProgressLabel}
          style={labelWeight || labelColor ? { fontWeight: labelWeight, color: labelColor } : undefined}
        >
          {label ?? `${display}%`}
        </span>
      )}
    </div>
  );
}
