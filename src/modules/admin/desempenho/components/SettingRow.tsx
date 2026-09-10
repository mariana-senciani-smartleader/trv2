import { SectionLabel, Select, Toggle } from '@smartleader/ui';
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
 * Linha de configuração do modal.
 *
 * Configuração de toggle é o próprio `Toggle` do DS · ele já traz rótulo e texto
 * de apoio. Configuração de nível usa `SectionLabel` pro texto e o `Select`
 * abaixo, ocupando a largura do modal.
 */
export default function SettingRow({
  item,
  checked,
  level,
  onToggleChange,
  onLevelChange,
}: SettingRowProps) {
  if (item.control === 'toggle') {
    return (
      <Toggle
        checked={checked}
        onChange={onToggleChange}
        label={item.title}
        supportingText={item.description}
      />
    );
  }

  return (
    <div className={styles.levelRow}>
      <SectionLabel size="sm" title={item.title} supportingText={item.description} />
      <Select
        id={`setting-${item.key}`}
        options={PERMISSION_LEVEL_OPTIONS}
        value={level}
        onChange={(value) => {
          if (isLevel(value)) onLevelChange(value);
        }}
      />
    </div>
  );
}
