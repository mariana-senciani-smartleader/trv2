import { LineChart } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import type { Cycle } from '../types';
import { computeBurnUpData } from '../logic/overview';

interface BurnUpChartProps {
  cycle: Cycle;
  /** Progresso real do ciclo · vira o último ponto da linha "Realizado". */
  currentProgress?: number;
}

export default function BurnUpChart({ cycle, currentProgress }: BurnUpChartProps) {
  const { simulatedToday } = useMetas();
  const { xLabels, reference, realized } = computeBurnUpData(
    cycle,
    false,
    currentProgress,
    new Date(simulatedToday).getTime(),
  );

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
