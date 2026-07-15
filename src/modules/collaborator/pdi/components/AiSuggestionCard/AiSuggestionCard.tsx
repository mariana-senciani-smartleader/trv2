import type { CSSProperties } from 'react';
import { Button, Icon } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import type { AiActionSuggestion } from '../../data/types';
import styles from './AiSuggestionCard.module.css';

export interface AiSuggestionCardProps {
  suggestion: AiActionSuggestion;
  applied?: boolean;
  /** Nome do avaliado (mostrado no estado aplicado). */
  appliedToName?: string;
  /** Cor de acento da categoria (CSS var) · pinta a pill e os ícones. */
  accent?: string;
  /** Ícone da categoria (competência). */
  icon?: IconName;
  /** Nome da categoria (competência) · mostrado na pill. */
  categoryName?: string;
  /** Prazo já formatado (dd/mm/aaaa). */
  deadlineLabel?: string;
  onApply: (suggestion: AiActionSuggestion) => void;
  onView: (suggestion: AiActionSuggestion) => void;
}

export function AiSuggestionCard({
  suggestion,
  applied = false,
  appliedToName,
  accent,
  icon = 'stars-02',
  categoryName,
  deadlineLabel,
  onApply,
  onView,
}: AiSuggestionCardProps) {
  const style = accent ? ({ '--card-accent': accent } as CSSProperties) : undefined;
  return (
    <article
      className={styles.card}
      data-applied={applied ? 'true' : 'false'}
      style={style}
      role="button"
      tabIndex={0}
      aria-label={`Ver PDI: ${suggestion.title}`}
      onClick={() => onView(suggestion)}
      onKeyDown={(e) => {
        /* Só dispara quando o foco está no card em si (não em um botão interno). */
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onView(suggestion);
        }
      }}
    >
      <div className={styles.head}>
        <span className={styles.category}>
          <Icon name={icon} size={13} />
          {categoryName ?? suggestion.competencyName}
        </span>
        <div className={styles.actions}>
          {applied ? (
            <span className={styles.appliedBadge}>
              <Icon name="check-circle" size={15} /> Aplicada
            </span>
          ) : (
            <Button
              variant="tertiary"
              size="sm"
              iconLeading={<Icon name="eye" size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                onView(suggestion);
              }}
            >
              Ver detalhes
            </Button>
          )}
          <Button
            variant={applied ? 'secondary' : 'primary'}
            size="sm"
            iconLeading={<Icon name={applied ? 'edit-02' : 'magic-wand-02'} size={16} />}
            onClick={(e) => {
              e.stopPropagation();
              onApply(suggestion);
            }}
          >
            {applied ? 'Editar PDI' : 'Aplicar PDI'}
          </Button>
        </div>
      </div>

      <h3 className={styles.title}>{suggestion.title}</h3>
      <p className={styles.desc}>{suggestion.develop}</p>

      <div className={styles.meta}>
        {deadlineLabel && (
          <span className={styles.metaItem}>
            <Icon name="calendar-check-01" size={14} /> {deadlineLabel}
          </span>
        )}
        {suggestion.competencies.length > 0 && (
          <span className={styles.metaItem}>
            <Icon name="user-01" size={14} /> {suggestion.competencies.join(', ')}
          </span>
        )}
      </div>

      {applied && appliedToName && (
        <span className={styles.appliedNote}>Aplicado a {appliedToName}</span>
      )}
    </article>
  );
}
