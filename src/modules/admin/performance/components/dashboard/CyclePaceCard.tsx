import { useState } from 'react';
import { ProgressBar, SegmentedControl, Tag } from '@smartleader/ui';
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
  const buckets = trend[period];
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
          onChange={setPeriod}
          options={[
            { value: 'week', label: 'Semana' },
            { value: 'month', label: 'Mês' },
          ]}
        />
      </div>
      <div className={styles.trend}>
        {buckets.map((bucket, index) => {
          const current = index === buckets.length - 1;
          return (
            <div key={bucket.label} className={styles.trendItem}>
              <span className={styles.trendValue}>{bucket.cumulativePercent}%</span>
              {/* O Tooltip do DS embrulha o gatilho num inline-flex, e a barra perde a altura
                  relativa à trilha · o detalhe do período vai no title. */}
              <div
                className={styles.trendTrack}
                title={`${bucket.cumulative} finalizadas acumuladas (${bucket.cumulativePercent}%) · +${bucket.added} ${period === 'week' ? 'na semana' : 'no mês'}`}
              >
                <span
                  className={[styles.trendBar, current ? styles.trendBarCurrent : ''].filter(Boolean).join(' ')}
                  style={{ height: `${bucket.cumulativePercent}%` }}
                />
              </div>
              <span className={styles.trendLabel}>{bucket.label}</span>
            </div>
          );
        })}
      </div>
    </BlockCard>
  );
}
