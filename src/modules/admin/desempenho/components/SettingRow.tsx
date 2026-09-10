import { Toggle } from '@smartleader/ui';
import type { EvaluationSetting } from '../types';

interface SettingRowProps {
  item: EvaluationSetting;
  checked: boolean;
  onToggleChange: (checked: boolean) => void;
}

/**
 * Linha de configuração do modal · o próprio `Toggle` do DS, que já traz rótulo
 * e texto de apoio. Sem markup local: o texto é prop do componente.
 */
export default function SettingRow({ item, checked, onToggleChange }: SettingRowProps) {
  return <Toggle checked={checked} onChange={onToggleChange} label={item.title} supportingText={item.description} />;
}
