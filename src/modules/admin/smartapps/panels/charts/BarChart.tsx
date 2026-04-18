interface BarChartDatum {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarChartDatum[];
  barColor?: string;
  formatValue?: (v: number) => string;
}

/* Horizontal bar chart with inline labels — one row per datum.
   Uses CSS for sizing so it reflows well. */
export default function BarChart({
  data,
  barColor = 'var(--sl-brand-600)',
  formatValue = (v) => v.toLocaleString('pt-BR'),
}: BarChartProps) {
  if (data.length === 0) return null;
  const maxValue = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="bar-chart">
      {data.map((d) => {
        const pct = (d.value / maxValue) * 100;
        return (
          <div key={d.label} className="bar-chart-row">
            <span className="bar-chart-label" title={d.label}>{d.label}</span>
            <div className="bar-chart-track">
              <div
                className="bar-chart-fill"
                style={{ width: `${pct}%`, backgroundColor: barColor }}
              />
            </div>
            <span className="bar-chart-value">{formatValue(d.value)}</span>
          </div>
        );
      })}
    </div>
  );
}
