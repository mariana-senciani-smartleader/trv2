import { useState } from 'react';
import { Button, Icon, ProgressBar, SegmentedControl, Tag, Tooltip } from '@smartleader/ui';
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
        <div className={styles.trend}>
          {visible.map((bucket) => {
            /* O período em curso é o último do ciclo, não o último da janela. */
            const current = bucket === buckets[buckets.length - 1];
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
