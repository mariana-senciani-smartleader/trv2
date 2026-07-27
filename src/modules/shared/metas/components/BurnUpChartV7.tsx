import { useState, type CSSProperties, type MouseEvent } from 'react';
import { useMetas } from '../../../../hooks/useMetas';
import type { Cycle } from '../types';
import { computeBurnUpData } from '../logic/overview';
import styles from '../styles/overview.module.css';

interface BurnUpChartV7Props {
  cycle: Cycle;
  /** Progresso real do ciclo · vira o último ponto da linha "Realizado". */
  currentProgress?: number;
}

/* Plot em coordenadas próprias (igual ao LineChart do DS · 1000×400, esticado
 * via preserveAspectRatio="none"). O plot começa 56px da esquerda, alinhado
 * com a coluna dos rótulos do eixo Y, exatamente como o ChartShell do DS. */
const VB_W = 1000;
const VB_H = 400;
const Y_TICKS = [100, 80, 60, 40, 20, 0];

/**
 * V7 · réplica fiel do LineChart do DS (mesma fonte, espaçamento, tooltip,
 * crosshair e marcadores, via os mesmos tokens), mas com a linha Realizado
 * "desenhada" da esquerda pra direita ao longo da diagonal real
 * (stroke-dashoffset). Referência (azul, cheia 0→100%) e eixos ficam estáticos.
 * Respeita prefers-reduced-motion.
 */
export default function BurnUpChartV7({ cycle, currentProgress }: BurnUpChartV7Props) {
  const { simulatedToday } = useMetas();
  const { xLabels, reference, realized } = computeBurnUpData(
    cycle,
    true,
    currentProgress,
    new Date(simulatedToday).getTime(),
  );
  const [hover, setHover] = useState<number | null>(null);
  const n = xLabels.length;

  /* "Hoje" = onde a linha Realizado termina (última semana com dado). Só marca
   * quando há futuro à frente (realized não cobre o ciclo inteiro). */
  const todayIndex = realized.length - 1;
  const showToday = todayIndex >= 1 && todayIndex < n - 1;
  const todayPct = showToday && n > 1 ? (todayIndex / (n - 1)) * 100 : 0;
  const todayAlign =
    todayPct > 88 ? 'translateX(-100%)' : todayPct < 12 ? 'translateX(0)' : 'translateX(-50%)';

  const xAt = (i: number) => (n > 1 ? (i / (n - 1)) * VB_W : 0);
  const yAt = (v: number) => VB_H - (v / 100) * VB_H;
  const toPoints = (arr: number[]) =>
    arr.map((v, i) => `${xAt(i).toFixed(2)},${yAt(v).toFixed(2)}`).join(' ');

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || n <= 1) return;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setHover(Math.round(frac * (n - 1)));
  };

  // Geometria do hover (só quando há ponto sob o cursor).
  const hoverInfo =
    hover !== null
      ? (() => {
          const k = n > 1 ? (hover / (n - 1)) * 100 : 0;
          const hasReal = hover < realized.length;
          const maxVal = Math.max(reference[hover], hasReal ? realized[hover] : 0);
          const align =
            k < 12 ? 'translateX(0)' : k > 88 ? 'translateX(-100%)' : 'translateX(-50%)';
          return { k, hasReal, maxVal, align };
        })()
      : null;

  return (
    <div className={styles.chartV7}>
      <ul className={styles.chartV7Legend}>
        <li className={styles.chartV7LegendItem}>
          <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-brand-500)' }} />
          <span className={styles.chartV7LegendLabel}>Referência</span>
        </li>
        <li className={styles.chartV7LegendItem}>
          <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-success-500)' }} />
          <span className={styles.chartV7LegendLabel}>Realizado</span>
        </li>
      </ul>

      <div className={styles.chartV7PlotColumn}>
        <div className={styles.chartV7PlotArea}>
          <div className={styles.chartV7YAxis}>
            {Y_TICKS.map(tick => (
              <div key={tick} className={styles.chartV7YAxisRow} style={{ top: `${100 - tick}%` }}>
                <span className={styles.chartV7YAxisValue}>{tick}%</span>
                <span className={styles.chartV7YAxisLine} />
              </div>
            ))}
          </div>

          <div
            className={styles.chartV7PlotInner}
            onMouseMove={handleMove}
            onMouseLeave={() => setHover(null)}
          >
            <svg
              className={styles.chartV7Plot}
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="none"
              role="img"
              aria-label="Saúde do ciclo · burn-up"
            >
              <polyline
                points={toPoints(reference)}
                className={styles.chartV7RefLine}
                vectorEffect="non-scaling-stroke"
              />
              <polyline
                points={toPoints(realized)}
                className={styles.chartV7RealizedLine}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
              />
              {showToday && (
                <line
                  className={styles.chartV7TodayLine}
                  x1={xAt(todayIndex).toFixed(2)}
                  y1={0}
                  x2={xAt(todayIndex).toFixed(2)}
                  y2={VB_H}
                  vectorEffect="non-scaling-stroke"
                />
              )}
              {hover !== null && (
                <line
                  className={styles.chartV7Crosshair}
                  x1={xAt(hover).toFixed(2)}
                  y1={0}
                  x2={xAt(hover).toFixed(2)}
                  y2={VB_H}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>

            {showToday && (
              <span
                className={styles.chartV7TodayLabel}
                style={{ left: `${todayPct}%`, transform: todayAlign }}
                aria-hidden="true"
              >
                Hoje
              </span>
            )}

            {hover !== null && hoverInfo && (
              <>
                <span
                  className={styles.chartV7HoverDot}
                  style={{
                    left: `${hoverInfo.k}%`,
                    top: `${100 - reference[hover]}%`,
                    backgroundColor: 'var(--sl-brand-500)',
                  }}
                  aria-hidden="true"
                />
                {hoverInfo.hasReal && (
                  <span
                    className={styles.chartV7HoverDot}
                    style={{
                      left: `${hoverInfo.k}%`,
                      top: `${100 - realized[hover]}%`,
                      backgroundColor: 'var(--sl-success-500)',
                    }}
                    aria-hidden="true"
                  />
                )}
                <div
                  className={styles.chartV7Tooltip}
                  style={
                    {
                      left: `${hoverInfo.k}%`,
                      bottom: `calc(${hoverInfo.maxVal}% + 8px)`,
                      transform: hoverInfo.align,
                    } as CSSProperties
                  }
                >
                  <span className={styles.chartV7TooltipTitle}>{xLabels[hover]}</span>
                  <div className={styles.chartV7TooltipRow}>
                    <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-brand-500)' }} />
                    <span className={styles.chartV7TooltipLabel}>Referência</span>
                    <span className={styles.chartV7TooltipValue}>{reference[hover]}%</span>
                  </div>
                  {hoverInfo.hasReal && (
                    <div className={styles.chartV7TooltipRow}>
                      <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-success-500)' }} />
                      <span className={styles.chartV7TooltipLabel}>Realizado</span>
                      <span className={styles.chartV7TooltipValue}>{realized[hover]}%</span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <div className={styles.chartV7XAxis}>
          {xLabels.map((label, i) => (
            <span
              key={label}
              className={styles.chartV7XAxisTick}
              style={{
                left: `${n > 1 ? (i / (n - 1)) * 100 : 0}%`,
                transform:
                  i === 0
                    ? 'translateX(0)'
                    : i === n - 1
                      ? 'translateX(-100%)'
                      : 'translateX(-50%)',
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
