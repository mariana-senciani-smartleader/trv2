import styles from './ProgressRing.module.css';

export interface ProgressRingProps {
  /** Progresso 0-100. */
  percent: number;
  /** Diâmetro em px. Default 44. */
  size?: number;
  /** Espessura do traço. Default 4. */
  stroke?: number;
}

/**
 * Anel de progresso com o percentual no centro · peça nova, não existe no
 * `@smartleader/ui`. Referência do Xbox citada na análise (rev 2): o anel é o
 * que identifica o componente quando ele vira pílula ou bolinha.
 *
 * Usa os mesmos tokens da `ProgressBar` do DS (`--sl-gray-200` no trilho,
 * `--sl-brand-600` no preenchimento), então acompanha o tema.
 */
export function ProgressRing({ percent, size = 44, stroke = 4 }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <span className={styles.ring} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className={styles.track}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className={styles.fill}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className={styles.value}>{clamped}%</span>
    </span>
  );
}

export default ProgressRing;
