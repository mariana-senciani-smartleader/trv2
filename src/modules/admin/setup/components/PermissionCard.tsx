import { Icon, Select, Toggle } from '@smartleader/ui';
import { PERMISSION_LEVEL_OPTIONS } from '../data/permissionSections';
import type { PermissionItem, PermissionLevel } from '../types';
import styles from './PermissionCard.module.css';

interface PermissionCardProps {
  item: PermissionItem;
  checked: boolean;
  level: PermissionLevel;
  onToggleChange: (checked: boolean) => void;
  onLevelChange: (level: PermissionLevel) => void;
}

function isLevel(value: string): value is PermissionLevel {
  return PERMISSION_LEVEL_OPTIONS.some((option) => option.value === value);
}

/**
 * Card de uma permissão · ícone em quadrado arredondado, título, subtítulo e o
 * controle à direita (Toggle pra permitido/não permitido, Select pros três
 * níveis).
 *
 * O `Toggle` do DS já é um `<label>` · nunca embrulhar num label externo, senão
 * o clique no texto liga e desliga no mesmo evento.
 */
export default function PermissionCard({
  item,
  checked,
  level,
  onToggleChange,
  onLevelChange,
}: PermissionCardProps) {
  const titleId = `permission-${item.key}-title`;

  return (
    <div className={styles.card}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={item.icon} variant="single" size={18} strokeWidth={1.75} />
      </span>

      <div className={styles.text}>
        <p className={styles.title} id={titleId}>
          {item.title}
        </p>
        <p className={styles.description}>{item.description}</p>
      </div>

      {item.control === 'toggle' ? (
        <div className={styles.control}>
          <Toggle checked={checked} onChange={onToggleChange} aria-label={item.title} />
        </div>
      ) : (
        /* O Select do DS não aceita aria-label · o grupo empresta o título do
           card pro leitor de tela, já que o print não tem label visível. */
        <div className={`${styles.control} ${styles.controlSelect}`} role="group" aria-labelledby={titleId}>
          <Select
            id={`permission-${item.key}`}
            options={PERMISSION_LEVEL_OPTIONS}
            value={level}
            onChange={(value) => {
              if (isLevel(value)) onLevelChange(value);
            }}
          />
        </div>
      )}
    </div>
  );
}
