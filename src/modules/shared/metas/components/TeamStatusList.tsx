import type { TeamStat } from '../logic/overview';
import styles from '../styles/overview.module.css';

interface TeamStatusListProps {
  teams: TeamStat[];
  /** V7 · anima o preenchimento das barras ao montar (com leve stagger). */
  animate?: boolean;
}

const TONE_FILL_CLASS = {
  ok: styles.teamProgressFillOk,
  warn: styles.teamProgressFillWarn,
  late: styles.teamProgressFillLate,
} as const;

export default function TeamStatusList({ teams, animate = false }: TeamStatusListProps) {
  if (teams.length === 0) {
    return (
      <p className={styles.pendingEmpty}>
        Nenhum time com KRs neste ciclo.
      </p>
    );
  }

  return (
    <div className={styles.teamList}>
      {teams.map(({ team, percent, tone, updated, total }, index) => (
        <div key={team} className={styles.teamRow}>
          <p className={styles.teamName}>{team}</p>
          <div className={styles.teamProgress}>
            <div className={`${styles.chartV7Tooltip} ${styles.rowTooltip}`} role="tooltip">
              <span className={styles.chartV7TooltipTitle}>{team}</span>
              {total > 0 ? (
                <>
                  <div className={styles.chartV7TooltipRow}>
                    <span className={styles.chartV7TooltipLabel}>Atualizados</span>
                    <span className={styles.chartV7TooltipValue}>
                      {updated} de {total} {total === 1 ? 'KR' : 'KRs'}
                    </span>
                  </div>
                  <div className={styles.chartV7TooltipRow}>
                    <span className={styles.chartV7TooltipLabel}>Pendentes</span>
                    <span className={styles.chartV7TooltipValue}>{total - updated}</span>
                  </div>
                </>
              ) : (
                <div className={styles.chartV7TooltipRow}>
                  <span className={styles.chartV7TooltipLabel}>Sem KRs neste time</span>
                </div>
              )}
            </div>
            <div className={styles.teamProgressTrack}>
              <div
                className={`${styles.teamProgressFill} ${TONE_FILL_CLASS[tone]} ${animate ? styles.teamProgressFillV7 : ''}`.trim()}
                style={{
                  width: `${Math.min(100, percent)}%`,
                  ...(animate ? { animationDelay: `${index * 0.08}s` } : {}),
                }}
              />
            </div>
            <span className={styles.teamPercent}>{percent}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}
