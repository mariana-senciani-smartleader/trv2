import { useState, type CSSProperties } from 'react';
import { Avatar, Badge, Button, Icon, Modal } from '@smartleader/ui';
import type { IconName } from '@smartleader/ui';
import { DEADLINE_PRESETS, JULIA } from '../../data/mock';
import type { AiActionSuggestion } from '../../data/types';
import styles from './PdiSuggestionPreviewModal.module.css';

export interface PdiSuggestionPreviewModalProps {
  suggestion: AiActionSuggestion;
  /** Cor de acento da categoria (CSS var). */
  accent?: string;
  /** Ícone da categoria. */
  icon?: IconName;
  onApply: (suggestion: AiActionSuggestion) => void;
  onClose: () => void;
}

function deadlineLabel(days: number): string {
  const preset = days === 30 || days === 60 || days === 90 ? String(days) : 'custom';
  return DEADLINE_PRESETS.find((p) => p.value === preset)?.label ?? `${days} dias`;
}

interface PreviewField {
  icon: IconName;
  label: string;
  value: string;
}

const RATING_HINTS = ['', 'Nada útil', 'Pouco útil', 'Razoável', 'Útil', 'Muito útil'];

export function PdiSuggestionPreviewModal({
  suggestion,
  accent,
  icon = 'stars-02',
  onApply,
  onClose,
}: PdiSuggestionPreviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const heroStyle = accent ? ({ '--hero-accent': accent } as CSSProperties) : undefined;

  const fields: PreviewField[] = [
    { icon: 'lightbulb-02', label: 'O que desenvolver', value: suggestion.develop },
    { icon: 'target-04', label: 'Ação a ser realizada', value: suggestion.title },
    { icon: 'award-03', label: 'Competências', value: suggestion.competencies.join(' · ') },
    { icon: 'calendar-check-01', label: 'Prazo', value: deadlineLabel(suggestion.deadlineOffsetDays) },
  ];
  if (suggestion.training) {
    fields.push({ icon: 'graduation-hat-01', label: 'Treinamento', value: suggestion.training });
  }

  const activeStars = hovered || rating;

  return (
    <Modal
      open
      onClose={onClose}
      maxWidth={880}
      closeButton
      divider={false}
      actionsType="horizontalFill"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="magic-wand-02" size={16} />}
            onClick={() => onApply(suggestion)}
          >
            Aplicar PDI
          </Button>
        </>
      }
    >
      <div className={styles.content}>
        <div className={styles.hero} style={heroStyle}>
          <div className={styles.heroAvatar}>
            <Avatar size="lg" src={JULIA.avatarUrl} alt={JULIA.name} />
            <span className={styles.heroSpark}>
              <Icon name={icon} size={14} />
            </span>
          </div>
          <div className={styles.heroText}>
            <span className={styles.heroEyebrow}>Recomendação da SIA</span>
            <h2 id="sl-modal-title" className={styles.heroTitle}>
              Sugestões de PDI para {JULIA.name}
            </h2>
            <span className={styles.heroSub}>{JULIA.role}</span>
          </div>
          <Badge type="pill-color" color="blue-light" size="sm">
            {suggestion.competencyName}
          </Badge>
        </div>

        <p className={styles.intro}>
          A SIA analisou os resultados da avaliação e o histórico recente e montou esta ação. Estes campos serão
          preenchidos ao aplicar · você poderá editar tudo depois.
        </p>

        <div className={styles.fieldsWrap}>
          {fields[0] && (
            <div className={`${styles.field} ${styles.fieldFeatured}`}>
              <span className={styles.fieldIcon}>
                <Icon name={fields[0].icon} size={18} />
              </span>
              <span className={styles.fieldLabel}>{fields[0].label}</span>
              <span className={styles.fieldValue}>{fields[0].value}</span>
            </div>
          )}
          <ul className={styles.fields}>
            {fields.slice(1).map((field) => (
              <li key={field.label} className={styles.field}>
                <span className={styles.fieldIcon}>
                  <Icon name={field.icon} size={16} />
                </span>
                <span className={styles.fieldLabel}>{field.label}</span>
                <span className={styles.fieldValue}>{field.value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.rating}>
          <p className={styles.ratingLabel}>
            <Icon name="message-smile-circle" size={16} /> Essa recomendação faz sentido pra você?
          </p>
          <div className={styles.starsRow}>
            <div className={styles.stars} role="radiogroup" aria-label="Avaliar recomendação da SIA">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={styles.star}
                  data-on={n <= activeStars ? 'true' : 'false'}
                  aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
                  aria-pressed={n <= rating}
                  onMouseEnter={() => setHovered(n)}
                  onMouseLeave={() => setHovered(0)}
                  onFocus={() => setHovered(n)}
                  onBlur={() => setHovered(0)}
                  onClick={() => setRating(n)}
                >
                  ★
                </button>
              ))}
            </div>
            {activeStars > 0 && <span className={styles.ratingHint}>{RATING_HINTS[activeStars]}</span>}
          </div>
          {rating > 0 && (
            <p className={styles.ratingThanks}>
              <Icon name="check-circle" size={14} /> Obrigado! Seu feedback ajuda a SIA a melhorar as sugestões.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
