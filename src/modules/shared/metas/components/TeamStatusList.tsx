import type { TeamStat } from '../logic/overview';
import styles from '../styles/overview.module.css';

interface TeamStatusListProps {
  teams: TeamStat[];
  /** V7 · anima o preenchimento das barras ao montar (com leve stagger). */
  animate?: boolean;
  /** Copy do vazio · o card de KRs organizacionais não fala em "time". */
  emptyLabel?: string;
  /**
   * Grupo selecionado como FILTRO da Overview (setor, "Squad N" ou "Organização") ·
   * `null` é sem filtro.
   *
   * Sem `onSelect` a lista vira só letreiro · nenhum card do V7 usa esse modo hoje (o de
   * KRs organizacionais passou a filtrar em 22/08/2026), mas ele é o que mantém o
   * componente reusável em card de leitura pura.
   */
  selected?: string | null;
  onSelect?: (team: string) => void;
}

const TONE_FILL_CLASS = {
  ok: styles.teamProgressFillOk,
  warn: styles.teamProgressFillWarn,
  late: styles.teamProgressFillLate,
} as const;

export default function TeamStatusList({
  teams,
  animate = false,
  emptyLabel = 'Nenhum time com KRs neste ciclo.',
  selected = null,
  onSelect,
}: TeamStatusListProps) {
  if (teams.length === 0) {
    return <p className={styles.pendingEmpty}>{emptyLabel}</p>;
  }

  return (
    <div className={styles.teamList}>
      {teams.map(({ team, percent, tone, updated, total }, index) => {
        const isSelected = selected === team;
        /* `<button>` só quando filtra · linha clicável que não faz nada seria promessa
           falsa. Com `onSelect` a linha é alvo, sem ele é letreiro. */
        const RowTag = onSelect ? 'button' : 'div';
        return (
        <RowTag
          key={team}
          className={`${styles.teamRow} ${onSelect ? styles.teamRowClickable : ''} ${isSelected ? styles.teamRowSelected : ''}`.trim()}
          {...(onSelect
            ? {
                type: 'button' as const,
                onClick: () => onSelect(team),
                /* `aria-pressed` e não `aria-selected` · é um toggle de filtro, e clicar de
                   novo no setor ativo limpa o recorte (quem trata é o parent). */
                'aria-pressed': isSelected,
                'aria-label': isSelected
                  ? `Remover o filtro do setor ${team}`
                  : `Filtrar a Overview pelo setor ${team}`,
              }
            : {})}
        >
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
        </RowTag>
        );
      })}
    </div>
  );
}
