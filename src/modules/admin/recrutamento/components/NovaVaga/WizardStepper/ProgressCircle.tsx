import { useMemo } from 'react';

interface ProgressCircleProps {
  current: number;
  total: number;
  size?: number;
}

/* SVG ring · fundo cinza + arco brand-600 proporcional ao progresso atual.
   Texto centralizado "X/N". Stroke-dasharray escolhido por tamanho · 4px no
   64 e 2.5px no 32 mantém a proporção visualmente. Arco anima entre etapas
   via transition CSS no `stroke-dasharray` · respeita reduced-motion. */
export function ProgressCircle({ current, total, size = 64 }: ProgressCircleProps) {
  const strokeWidth = size >= 48 ? 4 : 2.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.max(0, Math.min(1, current / total));
  const arc = ratio * circumference;
  const cx = size / 2;
  const cy = size / 2;
  const fontSize = size >= 48 ? 14 : 11;

  const arcStyle = useMemo(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    return { transition: 'stroke-dasharray 600ms cubic-bezier(0.16, 1, 0.3, 1)' };
  }, []);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        stroke="var(--sl-gray-200)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        stroke="var(--sl-brand-600)"
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={`${arc} ${circumference}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={arcStyle}
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="var(--sl-font-family-body)"
        fontSize={fontSize}
        fontWeight={600}
        fill="var(--sl-text-primary)"
      >
        {current}/{total}
      </text>
    </svg>
  );
}
