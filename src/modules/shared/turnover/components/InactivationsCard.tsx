import { StackedBarChart } from '@smartleader/ui';
import { formatCount, formatPercent, reasonShares } from '../rules';
import type { InactivationsByReason } from '../types';
import { ChartCard, FooterMetric } from './ChartCard';
import { REASON_BAR_COLOR } from './seriesColors';

/** Escala de 0% a 100%, de 10 em 10, como o eixo do legado. */
const PERCENT_TICKS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

interface InactivationsCardProps {
  data: InactivationsByReason;
}

/**
 * "Inativações por tipo" · gráfico de barras horizontais, como o legado: o
 * motivo com a contagem à esquerda, a barra na escala de 0% a 100% e a
 * participação no fim. Todos os motivos aparecem, inclusive os zerados.
 */
export function InactivationsCard({ data }: InactivationsCardProps) {
  const shares = reasonShares(data.reasons);
  return (
    <ChartCard
      title="Inativações por tipo"
      footer={
        <>
          <FooterMetric label="Total de inativações no período" value={formatCount(data.totalInactivePeriod)} />
          <FooterMetric label="Total de inativações" value={formatCount(data.totalInactiveCompanyWide)} />
        </>
      }
    >
      <StackedBarChart
        rows={shares.map((s) => ({
          label: `${s.label} (${formatCount(s.count)})`,
          /* O nome do segmento é a linha do tooltip · "Inativações (%)", como no legado. */
          segments: [{ name: 'Inativações (%)', value: s.percentage, color: REASON_BAR_COLOR }],
          trailing: formatPercent(s.percentage),
        }))}
        maxValue={100}
        scaleTicks={PERCENT_TICKS}
        formatScaleTick={(v) => `${v}%`}
        labelWidth={300}
        trailingWidth={64}
        trackColor="transparent"
        /* Motivo zerado vira traço azul com "0,00%", como o 0 do comparativo
           (e o tooltip dele mostra "Inativações (%) 0,00%"). */
        showZero
        /* Tooltip do legado: título = o rótulo da linha, "Sem motivo (20)". */
        formatTooltipValue={formatPercent}
        ariaLabel="Inativações por tipo de motivo no período"
      />
    </ChartCard>
  );
}
