import { Avatar, Icon } from '@smartleader/ui';
import type { AuthorizedNodeCard } from '../types';
import styles from './OrgNodeCard.module.css';

interface OrgNodeCardProps {
  card: AuthorizedNodeCard;
  expanded: boolean;
  loadingChildren: boolean;
  highlighted: boolean;
  onOpen: (id: string) => void;
  onToggleExpand: (id: string) => void;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatPercent(value: number): string {
  return `${value.toFixed(0)}%`;
}

export default function OrgNodeCard({
  card,
  expanded,
  loadingChildren,
  highlighted,
  onOpen,
  onToggleExpand,
}: OrgNodeCardProps) {
  const cardClass = [
    styles.card,
    card.clickable ? styles.clickable : styles.locked,
    card.isSelf ? styles.self : '',
    card.isCeo ? styles.ceo : '',
    highlighted ? styles.highlighted : '',
  ]
    .filter(Boolean)
    .join(' ');

  function handleActivate() {
    if (card.clickable) onOpen(card.id);
  }

  return (
    <div className={styles.node}>
      <div
        className={cardClass}
        role={card.clickable ? 'button' : undefined}
        tabIndex={card.clickable ? 0 : undefined}
        aria-disabled={card.clickable ? undefined : true}
        onClick={handleActivate}
        onKeyDown={(e) => {
          if (card.clickable && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleActivate();
          }
        }}
      >
        {card.isSelf && (
          <span className={styles.youAreHere}>
            <Icon name="marker-pin-01" variant="single" size={12} strokeWidth={2} />
            Você está aqui
          </span>
        )}
        {!card.clickable && (
          <span className={styles.lock} title="Fora do seu escopo de visualização">
            <Icon name="lock-03" variant="single" size={14} strokeWidth={1.75} />
          </span>
        )}

        <div className={styles.identity}>
          <Avatar
            size="lg"
            src={card.avatarUrl}
            initials={initialsOf(card.name)}
            alt={card.name}
            color={card.isCeo ? 'var(--sl-orange-500)' : undefined}
          />
          <div className={styles.identityText}>
            <p className={styles.name}>{card.name}</p>
            <p className={styles.role}>{card.role}</p>
            {card.area && <p className={styles.area}>{card.area}</p>}
          </div>
        </div>

        {card.metrics ? (
          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span className={styles.metricValue}>{formatPercent(card.metrics.goals)}</span>
              <span className={styles.metricLabel}>Metas</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricValue}>{formatPercent(card.metrics.competencies)}</span>
              <span className={styles.metricLabel}>Competências</span>
            </div>
            <div className={styles.metric}>
              <span className={styles.metricValue}>{formatPercent(card.metrics.average)}</span>
              <span className={styles.metricLabel}>Média</span>
            </div>
          </div>
        ) : (
          <div className={styles.metricsHidden} aria-hidden="true" />
        )}
      </div>

      {card.childrenCount > 0 && (
        <button
          type="button"
          className={styles.expander}
          aria-expanded={expanded}
          aria-label={expanded ? 'Recolher subordinados' : `Expandir ${card.childrenCount} subordinados`}
          onClick={() => onToggleExpand(card.id)}
        >
          {loadingChildren ? (
            <Icon name="loading-01" variant="single" size={14} strokeWidth={2} className={styles.spin} />
          ) : (
            <Icon
              name={expanded ? 'minus' : 'plus'}
              variant="single"
              size={14}
              strokeWidth={2.25}
            />
          )}
          <span className={styles.expanderCount}>{card.childrenCount}</span>
        </button>
      )}
    </div>
  );
}
