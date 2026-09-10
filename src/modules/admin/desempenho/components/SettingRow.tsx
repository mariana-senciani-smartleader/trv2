import { Select, Toggle } from '@smartleader/ui';
import { PERMISSION_LEVEL_OPTIONS } from '../data/evaluationSettings';
import type { EvaluationSetting, PermissionLevel } from '../types';
import styles from './SettingRow.module.css';

interface SettingRowProps {
  item: EvaluationSetting;
  checked: boolean;
  level: PermissionLevel;
  onToggleChange: (checked: boolean) => void;
  onLevelChange: (level: PermissionLevel) => void;
}

function isLevel(value: string): value is PermissionLevel {
  return PERMISSION_LEVEL_OPTIONS.some((option) => option.value === value);
}

/**
 * Linha de configuração do drawer · título e toggle na mesma linha, descrição
 * abaixo. Configuração de nível troca o toggle por um Select de largura cheia
 * logo abaixo do texto, que é o que cabe na largura do drawer.
 *
 * O `Toggle` do DS já é um `<label>` · nunca embrulhar num label externo, senão
 * o clique no texto liga e desliga no mesmo evento.
 */
export default function SettingRow({
  item,
  checked,
  level,
  onToggleChange,
  onLevelChange,
}: SettingRowProps) {
  const titleId = `setting-${item.key}-title`;

  return (
    <div className={styles.row}>
      <div className={styles.head}>
        <p className={styles.title} id={titleId}>
          {item.title}
        </p>
        {item.control === 'toggle' && (
          <Toggle checked={checked} onChange={onToggleChange} aria-label={item.title} />
        )}
      </div>

      <p className={styles.description}>{item.description}</p>

      {item.control === 'level' && (
        /* O Select do DS não aceita aria-label · o grupo empresta o título da
           linha pro leitor de tela, já que o campo não tem label visível. */
        <div className={styles.control} role="group" aria-labelledby={titleId}>
          <Select
            id={`setting-${item.key}`}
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
