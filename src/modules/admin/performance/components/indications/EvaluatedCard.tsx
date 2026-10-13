import { Avatar, Button, Icon } from '@smartleader/ui';
import {
  findCrossEvaluation,
  isAlreadyEvaluator,
  type CyclePerson,
  type EvaluatedGroup,
  type Indication,
  type IndicationContext,
} from '../../rules/indications';
import { IndicatedTile } from './IndicatedTile';
import { initialsOf } from './initials';
import styles from './IndicationValidation.module.css';

interface EvaluatedCardProps {
  group: EvaluatedGroup;
  context: IndicationContext;
  people: ReadonlyMap<string, CyclePerson>;
  onAccept: (indication: Indication) => void;
  onReject: (indication: Indication) => void;
  onUndo: (indication: Indication) => void;
  onAcceptAll: (evaluated: CyclePerson) => void;
  onRejectAll: (evaluated: CyclePerson) => void;
}

/**
 * Cartão de um avaliado · quem indicou à esquerda (com Aceitar todos / Rejeitar
 * todos enquanto houver pendente, e Notificar quando houver rejeitada) e os
 * indicados lado a lado. O cruzamento de cada indicado é calculado com a situação
 * atual de TODAS as indicações do ciclo (`context`), não só as deste cartão.
 */
export function EvaluatedCard({
  group,
  context,
  people,
  onAccept,
  onReject,
  onUndo,
  onAcceptAll,
  onRejectAll,
}: EvaluatedCardProps) {
  const { evaluated, items } = group;
  const hasPending = items.some((item) => item.status === 'pending');
  const hasRejected = items.some((item) => item.status === 'rejected');

  return (
    <li className={styles.card}>
      <div className={styles.evaluated}>
        <Avatar size="2xl" src={evaluated.photo} initials={initialsOf(evaluated.name)} alt="" />
        <p className={styles.evaluatedName} title={evaluated.name}>
          {evaluated.name}
        </p>
        <p className={styles.meta} title={`${evaluated.jobRole}, ${evaluated.department}`}>
          {evaluated.jobRole}, {evaluated.department}
        </p>
        {(hasPending || hasRejected) && (
          <div className={styles.evaluatedActions}>
            {hasPending && (
              <>
                <Button size="sm" variant="primary" onClick={() => onAcceptAll(evaluated)}>
                  Aceitar todos
                </Button>
                <Button size="sm" variant="destructive-primary" onClick={() => onRejectAll(evaluated)}>
                  Rejeitar todos
                </Button>
              </>
            )}
            {/* Só visual por enquanto · no Smartleader atual abre a mensagem de
                notificação para o avaliado refazer as indicações rejeitadas. */}
            {hasRejected && (
              <Button size="sm" variant="secondary" iconLeading={<Icon name="mail-01" size={16} />}>
                Notificar
              </Button>
            )}
          </div>
        )}
      </div>

      <ul className={styles.indicatedRow} aria-label={`Indicações de ${evaluated.name}`}>
        {items.map((indication) => {
          const indicated = people.get(indication.indicatedId);
          if (!indicated) return null;
          return (
            <IndicatedTile
              key={indication.id}
              indication={indication}
              evaluated={evaluated}
              indicated={indicated}
              cross={findCrossEvaluation(indication, context)}
              alreadyEvaluator={isAlreadyEvaluator(indication, context)}
              onAccept={onAccept}
              onReject={onReject}
              onUndo={onUndo}
            />
          );
        })}
      </ul>
    </li>
  );
}
