import { Avatar } from '@smartleader/ui';
import type { ConsolidatedEntry } from '../logic/consolidated';
import { getAvatarUrl } from '../logic/avatars';
import { getCollaboratorMeta } from '../logic/collaborators';
import styles from '../styles/overview.module.css';

interface ConsolidatedGoalsChartProps {
  /** Página já fatiada (paginação fica no container, 5/página). */
  entries: ConsolidatedEntry[];
}

/** Iniciais (1-2 letras) a partir do nome · primeiro + último nome. */
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Ranking de meta consolidada por colaborador · avatar + nome em cima, barra
 * fina embaixo. Lê como um placar de pessoas e pareia com o card de
 * Responsáveis (ambos sobre pessoas). O líder ("Você") ganha avatar brand.
 */
export default function ConsolidatedGoalsChart({ entries }: ConsolidatedGoalsChartProps) {
  if (entries.length === 0) {
    return <p className={styles.pendingEmpty}>Nenhum colaborador com KRs neste ciclo.</p>;
  }

  return (
    <div className={styles.goalsList}>
      {entries.map(({ name, percent, isSelf, directCount, indirectCount }, index) => {
        const meta = getCollaboratorMeta(name);
        return (
        <div key={name} className={styles.goalRow}>
          <Avatar
            size="sm"
            src={getAvatarUrl(name)}
            initials={initialsOf(name)}
            alt={name}
          />
          <div className={styles.goalBody}>
            <p className={styles.goalName}>
              {name}
              {isSelf && <span className={styles.selfTag}> · Você</span>}
              {/* Cargo e setor INLINE, na mesma linha do nome · aqui a linha de baixo é a
                  barra de progresso, e empilhar o cargo entre nome e barra separaria os dois
                  dados que se leem juntos (quem × quanto). Não usa o `PersonIdentity` por
                  isso: lá o avatar é irmão do nome, e neste placar ele fica à esquerda das
                  DUAS linhas. */}
              {meta && (
                <span className={styles.goalMeta}>
                  {meta.role} · {meta.sector}
                </span>
              )}
            </p>
            <div className={styles.teamProgress}>
              <div className={`${styles.chartV7Tooltip} ${styles.rowTooltip}`} role="tooltip">
                <span className={styles.chartV7TooltipTitle}>
                  {name}
                  {isSelf && ' · Você'}
                </span>
                <div className={styles.chartV7TooltipRow}>
                  <span className={styles.chartV7TooltipLabel}>Base</span>
                  <span className={styles.chartV7TooltipValue}>
                    {directCount + indirectCount} {directCount + indirectCount === 1 ? 'KR' : 'KRs'}
                  </span>
                </div>
                <div className={styles.chartV7TooltipRow}>
                  <span className={styles.chartV7TooltipLabel}>Diretos</span>
                  <span className={styles.chartV7TooltipValue}>{directCount}</span>
                </div>
                <div className={styles.chartV7TooltipRow}>
                  <span className={styles.chartV7TooltipLabel}>Indiretos</span>
                  <span className={styles.chartV7TooltipValue}>{indirectCount}</span>
                </div>
              </div>
              <div className={styles.teamProgressTrack}>
                <div
                  className={`${styles.teamProgressFill} ${styles.consolidatedFill} ${styles.teamProgressFillV7}`}
                  style={{ width: `${Math.min(100, percent)}%`, animationDelay: `${index * 0.08}s` }}
                />
              </div>
              <span className={styles.teamPercent}>{percent}%</span>
            </div>
          </div>
        </div>
        );
      })}
    </div>
  );
}
