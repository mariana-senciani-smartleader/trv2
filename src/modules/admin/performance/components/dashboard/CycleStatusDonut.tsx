import { Icon } from '@smartleader/ui';
import { honestPercent, type ProgressStatus, type StatusCounts } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

/* Geometria do anel do legado: 200px, raio 92, traço 16, 3px entre segmentos. */
const SIZE = 200;
const RADIUS = 92;
const STROKE = 16;
const GAP = 3;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface Segment {
  status: ProgressStatus;
  label: string;
  value: number;
  ringClass: string;
  dotClass: string;
}

interface CycleStatusDonutProps {
  counts: StatusCounts;
  className?: string;
  /** Leva ao Progresso detalhado filtrado · ausente quando aquele bloco está oculto. */
  onSelectStatus?: (status: ProgressStatus) => void;
}

/** "Avaliações do ciclo" · finalizadas, em progresso e não iniciadas. */
export function CycleStatusDonut({ counts, className, onSelectStatus }: CycleStatusDonutProps) {
  const segments: Segment[] = [
    { status: 'done', label: 'Finalizadas', value: counts.finished, ringClass: styles.segFinished, dotClass: styles.dotFinished },
    { status: 'in-progress', label: 'Em progresso', value: counts.inProgress, ringClass: styles.segInProgress, dotClass: styles.dotInProgress },
    { status: 'not-started', label: 'Não iniciadas', value: counts.notStarted, ringClass: styles.segNotStarted, dotClass: styles.dotNotStarted },
  ];

  /* Cada segmento começa onde o anterior terminou, a partir de 12h. */
  const filled = segments.filter((segment) => segment.value > 0);
  const gap = filled.length > 1 ? GAP : 0;
  let offset = 0;
  const arcs = filled.map((segment) => {
      const length = (segment.value / counts.total) * CIRCUMFERENCE;
      const arc = { segment, dash: Math.max(length - gap, 0), offset };
      offset += length;
      return arc;
    });

  return (
    <BlockCard id="dashboard-cycle-status" title="Avaliações do ciclo" className={className}>
      <div className={styles.donutBody}>
        <div className={styles.donut}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
            <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`} fill="none" strokeWidth={STROKE}>
              <circle className={styles.trackRing} cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
              {counts.total > 0 &&
                arcs.map(({ segment, dash, offset: start }) => (
                  <circle
                    key={segment.status}
                    className={segment.ringClass}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
                    strokeDashoffset={-start}
                  />
                ))}
            </g>
          </svg>
          <div className={styles.donutCenter}>
            <span className={styles.donutTotal}>{counts.total}</span>
            avaliações
          </div>
        </div>

        <ul className={styles.legend}>
          {segments.map((segment) => {
            const content = (
              <>
                <span className={[styles.dot, segment.dotClass].join(' ')} aria-hidden="true" />
                <span className={styles.legendLabel}>{segment.label}</span>
                <span className={styles.legendValue}>{segment.value}</span>
                <span className={styles.muted}>({honestPercent(segment.value, counts.total)}%)</span>
              </>
            );
            return (
              <li key={segment.status}>
                {onSelectStatus ? (
                  <button
                    type="button"
                    className={styles.legendRow}
                    title="Ver no Progresso detalhado"
                    onClick={() => onSelectStatus(segment.status)}
                  >
                    {content}
                    <Icon name="chevron-right" size={16} />
                  </button>
                ) : (
                  <div className={styles.legendRow}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </BlockCard>
  );
}
