import { BarChart, Icon, Select, type SelectOption } from '@smartleader/ui';
import { STATUS_SERIES_LABELS, startYearOptions } from '../rules';
import type {
  ComparisonGrouping,
  PeriodGranularity,
  StatusComparison,
  StatusSeriesKey,
} from '../types';
import { ChartCard } from './ChartCard';
import { SERIES_COLORS } from './seriesColors';
import styles from './StatusComparisonCard.module.css';

const GROUPING_OPTIONS: Array<SelectOption & { value: ComparisonGrouping }> = [
  { value: 'period', label: 'Período' },
  { value: 'tenure', label: 'Tempo de casa' },
  { value: 'age-range', label: 'Faixa etária' },
];

const GRANULARITY_OPTIONS: Array<SelectOption & { value: PeriodGranularity }> = [
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
];

function isGrouping(value: string): value is ComparisonGrouping {
  return GROUPING_OPTIONS.some((o) => o.value === value);
}

function isGranularity(value: string): value is PeriodGranularity {
  return GRANULARITY_OPTIONS.some((o) => o.value === value);
}

function labelOf(options: SelectOption[], value: string): string {
  const label = options.find((o) => o.value === value)?.label;
  return typeof label === 'string' ? label : value;
}

interface StatusComparisonCardProps {
  data: StatusComparison;
  grouping: ComparisonGrouping;
  granularity: PeriodGranularity;
  startYear: number;
  filterYear: number;
  onGroupingChange: (grouping: ComparisonGrouping) => void;
  onGranularityChange: (granularity: PeriodGranularity) => void;
  onStartYearChange: (year: number) => void;
}

/**
 * "Comparativo de status dos colaboradores no período" · com os números
 * sempre visíveis sobre as barras (HU do card 86afa8v7n).
 */
export function StatusComparisonCard({
  data,
  grouping,
  granularity,
  startYear,
  filterYear,
  onGroupingChange,
  onGranularityChange,
  onStartYearChange,
}: StatusComparisonCardProps) {
  const seriesKeys: StatusSeriesKey[] = data.active ? ['active', 'entries', 'exits'] : ['entries', 'exits'];
  const yearOptions: SelectOption[] = startYearOptions(filterYear).map((y) => ({
    value: String(y),
    label: String(y),
  }));
  const isByYear = grouping === 'period' && granularity === 'year';

  return (
    <ChartCard
      title="Comparativo de status dos colaboradores no período"
      controls={
        <>
          <div className={styles.grouping}>
            <Select
              id="turnover-comparison-grouping"
              size="sm"
              ariaLabel="Agrupamento"
              searchable={false}
              options={GROUPING_OPTIONS}
              value={grouping}
              triggerText={`Agrupamento: ${labelOf(GROUPING_OPTIONS, grouping)}`}
              onChange={(value) => {
                if (isGrouping(value)) onGroupingChange(value);
              }}
            />
          </div>
          {grouping === 'period' && (
            <div className={styles.granularity}>
              <Select
                id="turnover-comparison-granularity"
                size="sm"
                ariaLabel="Ver por"
                searchable={false}
                iconLeading={<Icon name="calendar" size={16} />}
                options={GRANULARITY_OPTIONS}
                value={granularity}
                triggerText={`Ver por: ${labelOf(GRANULARITY_OPTIONS, granularity)}`}
                onChange={(value) => {
                  if (isGranularity(value)) onGranularityChange(value);
                }}
              />
            </div>
          )}
          {isByYear && (
            <div className={styles.startYear}>
              <Select
                id="turnover-comparison-start-year"
                size="sm"
                ariaLabel="Ano de início"
                searchable={false}
                options={yearOptions}
                value={String(startYear)}
                triggerText={`Ano de início: ${startYear}`}
                onChange={(value) => onStartYearChange(Number(value))}
              />
            </div>
          )}
        </>
      }
    >
      <BarChart
        series={seriesKeys.map((key) => ({
          name: STATUS_SERIES_LABELS[key],
          color: SERIES_COLORS[key],
          data: data[key] ?? [],
        }))}
        xLabels={data.labels}
        legend="top"
        height={220}
        showValues
        ariaLabel="Comparativo de status dos colaboradores no período"
      />
    </ChartCard>
  );
}
