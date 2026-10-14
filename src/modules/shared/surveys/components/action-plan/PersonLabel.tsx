import { Avatar, Badge } from '@smartleader/ui';
import { findPlanPerson } from '../../data/action-plans';
import styles from './PersonLabel.module.css';

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

export function PersonAvatar({ personId, size = 'xs' }: { personId: string; size?: 'xs' | 'sm' }) {
  const person = findPlanPerson(personId);
  return <Avatar size={size} initials={initialsOf(person?.name ?? '?')} alt={person?.name} />;
}

/** Selo de quem saiu da empresa · `warning` quando alguém precisa agir (transferir). */
export function InactiveBadge({ tone = 'gray' }: { tone?: 'gray' | 'warning' }) {
  return (
    <Badge type="pill-color" size="sm" color={tone}>
      Desligado(a)
    </Badge>
  );
}

/**
 * Pessoa no plano (responsável, criador, autor no histórico) · avatar + nome e,
 * se saiu da empresa, o selo "Desligado(a)". A pessoa continua aparecendo: o
 * histórico do plano é dela também.
 */
export function PersonLabel({
  personId,
  size = 'xs',
  inactiveTone = 'gray',
}: {
  personId: string;
  size?: 'xs' | 'sm';
  /** `warning` na linha da tabela que precisa de novo responsável. */
  inactiveTone?: 'gray' | 'warning';
}) {
  const person = findPlanPerson(personId);
  return (
    <span className={styles.label}>
      <PersonAvatar personId={personId} size={size} />
      <span className={styles.name}>{person?.name ?? 'Pessoa removida'}</span>
      {person && !person.active && <InactiveBadge tone={inactiveTone} />}
    </span>
  );
}
