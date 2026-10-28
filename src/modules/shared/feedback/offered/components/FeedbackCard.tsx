import { useState } from 'react';
import { Avatar, Button, Checkbox, Icon, Tag, Textarea } from '@smartleader/ui';
import { useBadges } from '../../badges/data/badges';
import {
  FEEDBACK_FIELD_LABELS,
  FEEDBACK_TYPE_FIELDS,
  FEEDBACK_TYPE_LABELS,
  addFeedbackComment,
  formatFeedbackDate,
  personById,
  setFeedbackVisibility,
  type GivenFeedback,
} from '../data/feedbacks';
import { BadgeArt } from '../../badges/components/BadgeArt';
import styles from './FeedbackCard.module.css';

/** "Bruno Cavalcanti" → "BC" · o mock do módulo não tem foto. */
function initialsOf(name: string) {
  const parts = name.split(' ').filter(Boolean);
  return parts.length > 1 ? `${parts[0][0]}${parts[parts.length - 1][0]}` : (parts[0]?.[0] ?? '');
}

/**
 * Item da linha do tempo de Oferecidos · ícone do tipo à esquerda, card com
 * avatar, campos do feedback (com o emblema no topo quando houver), impacto do
 * evento, "Visível para" e comentários.
 */
export function FeedbackCard({ feedback }: { feedback: GivenFeedback }) {
  const badges = useBadges();
  const [expanded, setExpanded] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState('');

  const person = personById(feedback.personId);
  const badge = badges.find((item) => item.id === feedback.badgeId);
  const fields = FEEDBACK_TYPE_FIELDS[feedback.type].filter((key) => feedback.fields[key]);

  function sendComment() {
    if (!comment.trim()) return;
    addFeedbackComment(feedback.id, comment.trim());
    setComment('');
    setCommenting(false);
  }

  return (
    <li className={styles.item} data-type={feedback.type}>
      <span className={styles.typeIcon} aria-hidden>
        <Icon name={feedback.type === 'improvement' ? 'rocket-01' : 'thumbs-up'} size={24} strokeWidth={1.5} />
      </span>

      <article className={styles.card}>
        <Avatar size="2xl" initials={initialsOf(person?.name ?? '')} alt={person?.name} />

        <div className={styles.main}>
          <header className={styles.header}>
            <div>
              <h3 className={styles.title}>{FEEDBACK_TYPE_LABELS[feedback.type]}</h3>
              <p className={styles.meta}>
                Você ofereceu para <strong>{person?.name}</strong>{' '}
                <span className={styles.date}>em {formatFeedbackDate(feedback.date)}</span>
              </p>
            </div>
            <Button
              variant="tertiary"
              size="sm"
              iconOnly
              aria-label={expanded ? 'Recolher feedback' : 'Expandir feedback'}
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              <span className={styles.chevron} data-expanded={expanded || undefined}>
                <Icon name="chevron-down" size={16} />
              </span>
            </Button>
          </header>

          {expanded && (
            <>
              <div className={styles.content} data-centered={badge ? true : undefined}>
                {badge && (
                  <div className={styles.badge}>
                    <span className={styles.badgeRing}>
                      <BadgeArt artwork={badge.artwork} imageUrl={badge.imageUrl} />
                    </span>
                    <span className={styles.badgeName}>{badge.name}</span>
                  </div>
                )}
                <dl className={styles.fields}>
                  {fields.map((key) => (
                    <div key={key}>
                      <dt>{FEEDBACK_FIELD_LABELS[key]}:</dt>
                      <dd>{feedback.fields[key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {feedback.eventImpact !== undefined && (
                <div className={styles.row}>
                  <span className={styles.rowLabel}>Impacto do evento:</span>
                  <Tag size="sm" color="orange">
                    {feedback.eventImpact > 0 ? `+ ${feedback.eventImpact}` : `- ${Math.abs(feedback.eventImpact)}`}
                  </Tag>
                </div>
              )}

              <div className={styles.row}>
                <span className={styles.rowLabel}>Visível para:</span>
                <Checkbox
                  size="sm"
                  checked={feedback.visibleTo.collaborator}
                  onChange={(checked) =>
                    setFeedbackVisibility(feedback.id, { ...feedback.visibleTo, collaborator: checked })
                  }
                >
                  Colaborador
                </Checkbox>
                <Checkbox
                  size="sm"
                  checked={feedback.visibleTo.leader}
                  onChange={(checked) => setFeedbackVisibility(feedback.id, { ...feedback.visibleTo, leader: checked })}
                >
                  Líder
                </Checkbox>
              </div>

              {feedback.comments.length > 0 && (
                <ul className={styles.comments}>
                  {feedback.comments.map((item) => (
                    <li key={item.id}>
                      <span className={styles.commentMeta}>Você · {formatFeedbackDate(item.date)}</span>
                      <p>{item.text}</p>
                    </li>
                  ))}
                </ul>
              )}

              <div className={styles.commentArea}>
                {commenting ? (
                  <>
                    <div className={styles.commentField}>
                      <Textarea
                        label="Comentário"
                        rows={3}
                        placeholder="Escreva um comentário"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>
                    <div className={styles.commentActions}>
                      <Button variant="secondary" size="sm" onClick={() => setCommenting(false)}>
                        Cancelar
                      </Button>
                      <Button variant="primary" size="sm" onClick={sendComment}>
                        Comentar
                      </Button>
                    </div>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    iconLeading={<Icon name="message-circle-01" size={16} />}
                    onClick={() => setCommenting(true)}
                  >
                    Comentar
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </article>
    </li>
  );
}
