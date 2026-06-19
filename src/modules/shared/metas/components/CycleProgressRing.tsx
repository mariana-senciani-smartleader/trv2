import styles from '../styles/kr.module.css';

interface CycleProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
}

export default function CycleProgressRing({
  value,
  size = 56,
  stroke = 5,
}: CycleProgressRingProps) {
  // Arco trava em 100%; o label mostra o valor real (superávit visível).
  const clamped = Math.min(100, Math.max(0, value));
  const display = Math.max(0, Math.round(value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={styles.cycleRing} style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sl-border-secondary)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--sl-brand-500)"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 300ms ease' }}
        />
      </svg>
      <span className={styles.cycleRingLabel}>{display}%</span>
    </div>
  );
}
