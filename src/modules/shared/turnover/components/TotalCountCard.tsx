import { BarChart, HelpIcon } from '@smartleader/ui';
import { STATUS_SERIES_LABELS, TURNOVER_RATE_FORMULA, formatPercent } from '../rules';
import type { StatusSeriesKey, TotalCounting } from '../types';
import { ChartCard, FooterMetric } from './ChartCard';
import { SERIES_COLORS } from './seriesColors';

const SERIES_ORDER: readonly StatusSeriesKey[] = ['active', 'entries', 'exits'];

interface TotalCountCardProps {
  data: TotalCounting;
}

/**
 * "Contagem total no período" · ativos, entradas e saídas, com a taxa de turnover.
 *
 * Uma série só, com uma categoria do X por contagem (como o legado): cada
 * barra fica separada das outras e o hover realça só a coluna dela. A cor vem
 * por barra (`colors`), e os rótulos do X nomeiam as barras, então não há legenda.
 */
export function TotalCountCard({ data }: TotalCountCardProps) {
  return (
    <ChartCard
      title="Contagem total no período"
      footer={
        <FooterMetric
          label={
            <>
              Taxa de Turnover no período
              <HelpIcon
                text="A fórmula da taxa de Turnover"
                supportingText={TURNOVER_RATE_FORMULA}
                ariaLabel="Como a taxa de Turnover é calculada"
                size={14}
              />
            </>
          }
          value={formatPercent(data.turnoverRate)}
        />
      }
    >
      <BarChart
        series={[
          {
            name: 'Colaboradores',
            colors: SERIES_ORDER.map((key) => SERIES_COLORS[key]),
            data: SERIES_ORDER.map((key) => data[key]),
          },
        ]}
        xLabels={SERIES_ORDER.map((key) => STATUS_SERIES_LABELS[key])}
        height={220}
        showValues
        ariaLabel={`Contagem total no período: ${data.active} ativos, ${data.entries} entradas e ${data.exits} saídas`}
      />
    </ChartCard>
  );
}
