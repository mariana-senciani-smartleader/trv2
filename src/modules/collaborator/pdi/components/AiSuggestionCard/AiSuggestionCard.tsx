import { Button, Icon } from '@smartleader/ui';
import type { AiActionSuggestion } from '../../data/types';
import styles from './AiSuggestionCard.module.css';

export interface AiSuggestionCardProps {
  suggestion: AiActionSuggestion;
  applied?: boolean;
  onApply: (suggestion: AiActionSuggestion) => void;
  onView: (suggestion: AiActionSuggestion) => void;
}

export function AiSuggestionCard({ suggestion, applied = false, onApply, onView }: AiSuggestionCardProps) {
  return (
    <article className={styles.card} data-applied={applied ? 'true' : 'false'}>
      <div className={styles.top}>
        <span className={styles.badge}>
          <Icon name="stars-02" size={14} /> Sugestão da SIA
        </span>
        {applied ? (
          <span className={styles.appliedFlag}>
            <Icon name="check-circle" size={14} /> Aplicada
          </span>
        ) : (
          <span className={styles.competency}>{suggestion.competencyName}</span>
        )}
      </div>
      <h3 className={styles.title}>{suggestion.title}</h3>
      <p className={styles.develop}>{suggestion.develop}</p>
      {suggestion.training && (
        <p className={styles.training}>
          <Icon name="graduation-hat-01" size={14} /> {suggestion.training}
        </p>
      )}
      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="magic-wand-02" size={16} />}
          onClick={() => onApply(suggestion)}
        >
          Aplicar PDI
        </Button>
        <Button variant="link-gray" size="sm" iconLeading={<Icon name="eye" size={16} />} onClick={() => onView(suggestion)}>
          Ver PDI
        </Button>
      </div>
    </article>
  );
}
