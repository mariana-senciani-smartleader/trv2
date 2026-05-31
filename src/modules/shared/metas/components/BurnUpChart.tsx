import { LineChart } from '@smartleader/ui';
import type { Cycle } from '../types';
import { computeBurnUpData } from '../logic/overview';

interface BurnUpChartProps {
  cycle: Cycle;
  /** Progresso real do ciclo · vira o último ponto da linha "Realizado". */
  currentProgress?: number;
}

export default function BurnUpChart({ cycle, currentProgress }: BurnUpChartProps) {
  const { xLabels, reference, realized } = computeBurnUpData(cycle, false, currentProgress);

  return (
    <LineChart
      xLabels={xLabels}
      yAxisLabel="%"
      legend="top"
      height={220}
      formatYTick={v => `${v}%`}
      formatTooltipValue={v => `${v}%`}
      ariaLabel="Saúde do ciclo · burn-up"
      series={[
        {
          name: 'Referência',
          color: 'var(--sl-brand-500)',
          data: reference,
        },
        {
          name: 'Realizado',
          color: 'var(--sl-success-500)',
          data: realized,
        },
      ]}
    />
  );
}
