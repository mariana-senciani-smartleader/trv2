import { useState } from 'react';
import { BarChart, Button, Icon, ProgressBar, SegmentedControl, Tag, Tooltip } from '@smartleader/ui';
import type { TrendBucket } from '../../data/dashboard';
import {
  PACE_STATUS_LABELS,
  honestPercent,
  paceMetaLabel,
  type CyclePace,
  type PaceStatus,
  type StatusCounts,
} from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

type TrendPeriod = 'week' | 'month';

/* O barrel do sml-ui não reexporta `TagColor` · subconjunto usado aqui. */
type TagColor = 'gray' | 'brand' | 'error';

/** Períodos visíveis no gráfico de evolução · as setas andam pelos demais. */
const VISIBLE_PERIODS = 4;

const formatTrendPercent = (value: number) => `${value}%`;

const STATUS_COLOR: Record<PaceStatus, TagColor> = {
  'not-started': 'gray',
  'in-progress': 'brand',
  closed: 'error',
};

interface CyclePaceCardProps {
  pace: CyclePace;
  startDate: string;
  endDate: string | null;
  counts: StatusCounts;
  trend: { week: readonly TrendBucket[]; month: readonly TrendBucket[] };
  className?: string;
}

/**
 * "Ritmo do ciclo" (só admin) · o ciclo está no ritmo do prazo? Prazo decorrido
 * contra avaliações finalizadas, e a evolução acumulada por semana ou mês.
 */
export function CyclePaceCard({ pace, startDate, endDate, counts, trend, className }: CyclePaceCardProps) {
  const [period, setPeriod] = useState<TrendPeriod>('week');
  /* Quantos períodos a janela recuou a partir do mais recente · 0 = os últimos. */
  const [offset, setOffset] = useState(0);
  const buckets = trend[period];
  const end = Math.max(0, buckets.length - offset);
  const visible = buckets.slice(Math.max(0, end - VISIBLE_PERIODS), end);
  const canGoBack = end - VISIBLE_PERIODS > 0;
  const canGoForward = offset > 0;
  const finishedPercent = honestPercent(counts.finished, counts.total);

  return (
    <BlockCard
      id="dashboard-cycle-pace"
      title="Ritmo do ciclo"
      className={className}
      actions={
        <Tag size="sm" icon="dot" color={STATUS_COLOR[pace.status]}>
          {PACE_STATUS_LABELS[pace.status]}
        </Tag>
      }
    >
      {pace.elapsedPercent !== null && (
        <div className={styles.meter}>
          <div className={styles.meterHead}>
            <span>Prazo decorrido</span>
            <span className={styles.meterValue}>{pace.elapsedPercent}%</span>
          </div>
          <ProgressBar value={pace.elapsedPercent} label="Prazo decorrido" />
        </div>
      )}
      <div className={styles.meter}>
        <div className={styles.meterHead}>
          <span>Avaliações finalizadas</span>
          <span className={styles.meterValue}>{finishedPercent}%</span>
        </div>
        <ProgressBar value={finishedPercent} label="Avaliações finalizadas" />
      </div>
      <div className={styles.paceMeta}>
        <span>{paceMetaLabel(pace, startDate, endDate)}</span>
        <span>
          {counts.finished} de {counts.total} finalizadas
        </span>
      </div>

      <div className={styles.trendHead}>
        <span>Evolução das finalizadas</span>
        <SegmentedControl<TrendPeriod>
          ariaLabel="Período da evolução"
          value={period}
          onChange={(next) => {
            setPeriod(next);
            setOffset(0);
          }}
          options={[
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mês' },
          ]}
        />
      </div>
      <div className={styles.trendRow}>
        <Tooltip text="Períodos anteriores">
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            aria-label="Períodos anteriores"
            disabled={!canGoBack}
            onClick={() => setOffset((current) => current + 1)}
          >
            <Icon name="chevron-left" size={16} />
          </Button>
        </Tooltip>
        {/* `BarChart` do DS · as barras eram desenhadas à mão aqui.
            O eixo Y é automático (o DS não tem `yMax` ·
            `.sml-ui-pending/2026-11-04-barchart-ymax.md`), então o rótulo de
            cada barra fica visível: é ele que diz o percentual, não a altura. */}
        <div className={styles.trend}>
          <BarChart
            ariaLabel="Evolução das avaliações finalizadas"
            height={160}
            legend="none"
            showValues
            formatValue={formatTrendPercent}
            formatTooltipValue={formatTrendPercent}
            formatYTick={formatTrendPercent}
            xLabels={visible.map((bucket) => bucket.label)}
            series={[
              {
                name: 'Finalizadas acumuladas',
                color: 'var(--sl-brand-200)',
                /* O período em curso é o último do ciclo, não o último da janela. */
                colors: visible.map((bucket) =>
                  bucket === buckets[buckets.length - 1] ? 'var(--sl-brand-600)' : undefined,
                ),
                data: visible.map((bucket) => bucket.cumulativePercent),
              },
            ]}
            tooltipExtra={(index) => {
              const bucket = visible[index];
              if (!bucket) return [];
              return [
                { label: 'Finalizadas acumuladas', value: bucket.cumulative },
                { label: period === 'week' ? 'Novas na semana' : 'Novas no mês', value: `+${bucket.added}` },
              ];
            }}
          />
        </div>
        <Tooltip text="Próximos períodos">
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            aria-label="Próximos períodos"
            disabled={!canGoForward}
            onClick={() => setOffset((current) => Math.max(0, current - 1))}
          >
            <Icon name="chevron-right" size={16} />
          </Button>
        </Tooltip>
      </div>
    </BlockCard>
  );
}
