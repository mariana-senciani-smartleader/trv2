import { Avatar, Badge, Button, Icon, Tooltip } from '@smartleader/ui';
import {
  alreadyEvaluatorText,
  crossEvaluationText,
  validationStamp,
  type CrossEvaluation,
  type CyclePerson,
  type Indication,
} from '../../rules/indications';
import { initialsOf } from './initials';
import styles from './IndicationValidation.module.css';

interface IndicatedTileProps {
  indication: Indication;
  evaluated: CyclePerson;
  indicated: CyclePerson;
  cross: CrossEvaluation | null;
  alreadyEvaluator: boolean;
  onAccept: (indication: Indication) => void;
  onReject: (indication: Indication) => void;
  onUndo: (indication: Indication) => void;
}

/**
 * Selo de aviso com o detalhe no tooltip do DS (hover e foco pelo teclado). O
 * tooltip não liga `aria-describedby`, então o detalhe também vai como texto só
 * pra leitor de tela, dentro do próprio selo.
 */
function WarningFlag({
  label,
  detail,
  color,
  icon,
}: {
  label: string;
  detail: string;
  color: 'warning' | 'gray';
  icon: 'alert-triangle' | 'user-check-01';
}) {
  return (
    <Tooltip text={detail} arrow>
      <Badge
        className={styles.flag}
        tabIndex={0}
        size="sm"
        color={color}
        icon="icon-leading"
        iconLeading={<Icon name={icon} size={12} />}
      >
        {label}
        <span className={styles.srOnly}>: {detail}</span>
      </Badge>
    </Tooltip>
  );
}

/**
 * Um indicado dentro do cartão do avaliado · avisos no topo (avaliação cruzada e
 * o "já é avaliador" que já existe hoje), avatar, nome, cargo e a situação:
 * aceitar/rejeitar quando pendente, ou o carimbo + Desfazer quando validado. O
 * aviso aparece em qualquer situação, pra quem desfaz também ver o cruzamento.
 */
export function IndicatedTile({
  indication,
  evaluated,
  indicated,
  cross,
  alreadyEvaluator,
  onAccept,
  onReject,
  onUndo,
}: IndicatedTileProps) {
  return (
    <li className={styles.tile}>
      <div className={styles.flags}>
        {cross && (
          <WarningFlag
            label="Avaliação cruzada"
            detail={crossEvaluationText(cross, evaluated.name, indicated.name)}
            color="warning"
            icon="alert-triangle"
          />
        )}
        {alreadyEvaluator && (
          <WarningFlag
            label="Já é avaliador"
            detail={alreadyEvaluatorText(evaluated.name, indicated.name)}
            color="gray"
            icon="user-check-01"
          />
        )}
      </div>

      <Avatar size="lg" src={indicated.photo} initials={initialsOf(indicated.name)} alt="" />
      <p className={styles.tileName} title={indicated.name}>
        {indicated.name}
      </p>
      <p className={styles.meta} title={`${indicated.jobRole}, ${indicated.department}`}>
        {indicated.jobRole}, {indicated.department}
      </p>

      <div className={styles.tileStatus}>
        {indication.status === 'pending' ? (
          <div className={styles.decision}>
            <Button
              variant="tertiary"
              size="sm"
              iconOnly
              aria-label={`Aceitar ${indicated.name} como avaliador de ${evaluated.name}`}
              onClick={() => onAccept(indication)}
            >
              <Icon name="check-circle" size={20} color="var(--sl-success-600)" />
            </Button>
            <Button
              variant="destructive-tertiary"
              size="sm"
              iconOnly
              aria-label={`Rejeitar ${indicated.name} como avaliador de ${evaluated.name}`}
              onClick={() => onReject(indication)}
            >
              <Icon name="x-circle" size={20} />
            </Button>
          </div>
        ) : (
          <>
            {indication.status === 'accepted' ? (
              <Badge size="md" color="success" icon="icon-leading" iconLeading={<Icon name="check-circle" size={12} />}>
                Aceito
              </Badge>
            ) : (
              <Badge size="md" color="error" icon="icon-leading" iconLeading={<Icon name="x-circle" size={12} />}>
                Rejeitado
              </Badge>
            )}
            <p className={styles.stamp}>{validationStamp(indication.resolvedAt, indication.resolvedBy)}</p>
            <Button
              className={styles.undo}
              variant="secondary"
              size="sm"
              iconLeading={<Icon name="refresh-ccw-01" size={16} />}
              aria-label={`Desfazer a validação de ${indicated.name}`}
              onClick={() => onUndo(indication)}
            >
              Desfazer
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
