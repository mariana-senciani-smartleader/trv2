interface AreaChartDatum {
  label: string;
  value: number;
  secondary?: number;
}

interface AreaChartProps {
  data: AreaChartDatum[];
  height?: number;
  primaryColor?: string;
  secondaryColor?: string;
  labelCount?: number;
}

/* Pure-SVG area chart. No deps, no tooltips — decorative-but-accurate.
   Labels live OUTSIDE the SVG (as HTML) so they don't stretch/squeeze
   when the chart fills fluid widths with preserveAspectRatio="none". */
export default function AreaChart({
  data,
  height = 180,
  primaryColor = 'var(--sl-brand-600)',
  secondaryColor = 'var(--sl-error-500)',
  labelCount = 6,
}: AreaChartProps) {
  if (data.length === 0) return null;

  const width = 720;
  const paddingX = 16;
  const paddingY = 18;
  const innerW = width - paddingX * 2;
  const innerH = height - paddingY * 2;

  const maxValue = Math.max(1, ...data.map((d) => d.value));
  const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const xAt = (i: number) => paddingX + i * stepX;
  const yAt = (v: number) => paddingY + innerH - (v / maxValue) * innerH;

  /* Primary line path */
  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(2)} ${yAt(d.value).toFixed(2)}`)
    .join(' ');

  /* Area fill path — same line + close to baseline */
  const areaPath =
    `M ${xAt(0).toFixed(2)} ${(paddingY + innerH).toFixed(2)} ` +
    data.map((d, i) => `L ${xAt(i).toFixed(2)} ${yAt(d.value).toFixed(2)}`).join(' ') +
    ` L ${xAt(data.length - 1).toFixed(2)} ${(paddingY + innerH).toFixed(2)} Z`;

  /* Horizontal grid lines (4 steps) */
  const gridLines = [0.25, 0.5, 0.75, 1].map((p) => paddingY + innerH * p);

  /* Pick evenly-spaced labels (first, last, plus evenly-distributed middles) */
  const effectiveCount = Math.min(labelCount, data.length);
  const labelIndexes: number[] = [];
  if (effectiveCount === 1) {
    labelIndexes.push(0);
  } else {
    for (let i = 0; i < effectiveCount; i++) {
      labelIndexes.push(Math.round((i * (data.length - 1)) / (effectiveCount - 1)));
    }
  }

  return (
    <div className="area-chart-wrap">
      <svg
        className="area-chart"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        width="100%"
        height={height}
        role="img"
        aria-label="Gráfico de chamadas ao longo do tempo"
      >
        <defs>
          <linearGradient id="areaChartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={primaryColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Grid */}
        {gridLines.map((y, i) => (
          <line
            key={i}
            x1={paddingX}
            x2={width - paddingX}
            y1={y}
            y2={y}
            stroke="var(--sl-border-secondary)"
            strokeWidth="1"
            strokeDasharray="2 4"
          />
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="url(#areaChartFill)" />

        {/* Error dots (if provided) */}
        {data.map((d, i) => {
          if (!d.secondary || d.secondary <= 0) return null;
          const r = Math.min(4, 2 + Math.log2(d.secondary + 1) / 2);
          return (
            <circle
              key={`err-${i}`}
              cx={xAt(i)}
              cy={yAt(d.value)}
              r={r}
              fill={secondaryColor}
              opacity="0.75"
            />
          );
        })}

        {/* Line */}
        <path
          d={linePath}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* X-axis labels — HTML, so they don't stretch with preserveAspectRatio="none" */}
      <div className="area-chart-labels" aria-hidden="true">
        {labelIndexes.map((i) => {
          const leftPct =
            data.length > 1 ? (i / (data.length - 1)) * 100 : 50;
          return (
            <span
              key={i}
              className="area-chart-label"
              style={{ left: `${leftPct}%` }}
            >
              {data[i].label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
