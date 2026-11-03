import { useState } from 'react';
import { EmptyState, Icon, Select } from '@smartleader/ui';
import { findPlanPerson, planPersonName } from '../../data/action-plans';
import {
  describeActionPlanChangeParts,
  formatEventTime,
  historyActors,
  historyForDisplay,
  isSystemChange,
  type HistoryTextPart,
} from '../../rules';
import type { ActionPlanEvent } from '../../types';
import { InactiveBadge, PersonAvatar } from './PersonLabel';
import styles from './ActionPlanHistory.module.css';

const ALL_PEOPLE = 'all';

/** Frase da linha com o que importa em negrito (atividade, %, pessoas, datas). */
function EventText({ parts }: { parts: readonly HistoryTextPart[] }) {
  return (
    <>
      {parts.map((part, index) =>
        part.strong ? (
          <strong key={index} className={styles.emphasis}>
            {part.text}
          </strong>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}

function EventLine({ event }: { event: ActionPlanEvent }) {
  const text = <EventText parts={describeActionPlanChangeParts(event, planPersonName)} />;
  if (isSystemChange(event)) {
    return (
      <li className={styles.item} data-system>
        <span className={styles.systemIcon} aria-hidden="true">
          <Icon name={event.kind === 'completed' ? 'check-circle' : 'refresh-cw-01'} size={16} />
        </span>
        <div className={styles.content}>
          <p className={styles.text}>{text}</p>
          <time className={styles.time} dateTime={event.at}>
            {formatEventTime(event.at)}
          </time>
        </div>
      </li>
    );
  }
  const actor = findPlanPerson(event.actorId);
  return (
    <li className={styles.item}>
      <PersonAvatar personId={event.actorId} size="sm" />
      <div className={styles.content}>
        <p className={styles.text}>
          <strong className={styles.actor}>{actor?.name ?? 'Pessoa removida'}</strong>
          {actor && !actor.active && (
            <>
              {' '}
              <InactiveBadge />
            </>
          )}{' '}
          {text}
        </p>
        <time className={styles.time} dateTime={event.at}>
          {formatEventTime(event.at)}
        </time>
      </div>
    </li>
  );
}

/**
 * Aba "Histórico" do modal · tudo o que aconteceu no plano, mais recente primeiro,
 * de qualquer pessoa que já passou por ele (inclusive quem saiu da empresa). O
 * filtro por pessoa responde "o que a Ana fez neste plano?".
 */
export function ActionPlanHistory({ history }: { history: readonly ActionPlanEvent[] }) {
  const [actorId, setActorId] = useState<string>(ALL_PEOPLE);
  const actors = historyActors(history);
  const events = historyForDisplay(history, actorId === ALL_PEOPLE ? null : actorId);

  return (
    <div className={styles.history}>
      <div className={styles.toolbar}>
        <p className={styles.summary}>
          {history.length === 1 ? '1 registro' : `${history.length} registros`} desde a criação do plano
        </p>
        <div className={styles.filter}>
          <Select
            id="action-plan-history-person"
            size="sm"
            ariaLabel="Filtrar o histórico por pessoa"
            searchable={false}
            value={actorId}
            onChange={setActorId}
            options={[
              { value: ALL_PEOPLE, label: 'Todas as pessoas' },
              ...actors.map((id) => ({ value: id, label: planPersonName(id) })),
            ]}
          />
        </div>
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={<Icon name="clock-rewind" size={24} />}
          title="Nada registrado para essa pessoa"
          subtitle="Escolha outra pessoa ou volte para todas."
        />
      ) : (
        <ol className={styles.list}>
          {events.map((event) => (
            <EventLine key={event.id} event={event} />
          ))}
        </ol>
      )}
    </div>
  );
}
