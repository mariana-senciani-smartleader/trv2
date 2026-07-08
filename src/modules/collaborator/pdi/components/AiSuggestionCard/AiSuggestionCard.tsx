import type { CSSProperties } from 'react';
import { Badge, Button, Icon } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import type { AiActionSuggestion } from '../../data/types';
import styles from './AiSuggestionCard.module.css';

export interface AiSuggestionCardProps {
  suggestion: AiActionSuggestion;
  applied?: boolean;
  /** Nome do avaliado (mostrado no estado aplicado). */
  appliedToName?: string;
  /** Cor de acento da categoria (CSS var) · pinta o gradiente lateral e o avatar. */
  accent?: string;
  /** Ícone da categoria (competência). */
  icon?: IconName;
  onApply: (suggestion: AiActionSuggestion) => void;
  onView: (suggestion: AiActionSuggestion) => void;
}

export function AiSuggestionCard({
  suggestion,
  applied = false,
  appliedToName,
  accent,
  icon = 'stars-02',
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
      <div className={styles.topRow}>
        <span className={styles.avatar} aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>

        <div className={styles.body}>
          <h3 className={styles.title}>{suggestion.title}</h3>
          <p className={styles.meta}>{suggestion.develop}</p>
          {applied ? (
            <span className={styles.appliedNote}>
              <Icon name="check-circle" size={13} /> Aplicado a {appliedToName ?? 'este colaborador'}
            </span>
          ) : (
            suggestion.training && (
              <span className={styles.trainingChip}>
                <Icon name="graduation-hat-01" size={13} /> {suggestion.training}
              </span>
            )
          )}
        </div>

        <Badge type="pill-color" color={applied ? 'success' : 'gray'} icon="dot" size="sm">
          {applied ? 'Aplicada' : 'Sugerida'}
        </Badge>
      </div>

      {!applied && (
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            iconLeading={<Icon name="magic-wand-02" size={16} />}
            onClick={(e) => {
              e.stopPropagation();
              onApply(suggestion);
            }}
          >
            Aplicar PDI
          </Button>
        </div>
      )}
    </article>
  );
}
