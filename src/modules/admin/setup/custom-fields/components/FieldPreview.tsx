import { useState } from 'react';
import { Checkbox, Icon, Input, SectionLabel, Select, type IconName } from '@smartleader/ui';
import type { FieldDraft } from '../rules/customFields';
import type { FieldTypeId } from '../types';
import styles from './FieldPreview.module.css';

/* Como cada tipo aparece pra quem preenche o perfil · máscara e ícone seguem o
   `CustomFieldsModal.vue` da produção (telefone, celular, hora) e a data ganha
   o calendário. */
const INPUT_LOOK: Record<Exclude<FieldTypeId, 'options'>, { placeholder: string; icon?: IconName; numeric?: boolean }> = {
  input_single_line: { placeholder: 'Digite a resposta' },
  only_numbers: { placeholder: '0', numeric: true },
  input_multilines: { placeholder: 'Digite a resposta (aceita várias linhas)' },
  phone_number: { placeholder: '(00) 0000-0000', icon: 'phone-01' },
  cellphone_number: { placeholder: '(00) 00000-0000', icon: 'phone' },
  date: { placeholder: 'dd/mm/aaaa', icon: 'calendar' },
  time: { placeholder: '00:00', icon: 'clock' },
};

/**
 * Prévia do campo no perfil do colaborador · interativa, para o admin testar a
 * lista antes de salvar. Nada do que se marca aqui é gravado.
 */
export function FieldPreview({ draft }: { draft: FieldDraft }) {
  const [single, setSingle] = useState('');
  const [multiple, setMultiple] = useState<string[]>([]);
  const label = draft.name.trim() || 'Nome do campo';
  const hint = draft.description.trim() || undefined;

  if (draft.type === null) {
    return <p className={styles.empty}>Escolha o tipo de campo para ver como ele aparece no perfil.</p>;
  }

  if (draft.type === 'options') {
    const options = draft.options.map((option) => option.trim()).filter(Boolean);
    if (options.length === 0) {
      return <p className={styles.empty}>Adicione as opções para ver como a lista aparece no perfil.</p>;
    }
    if (draft.multiple) {
      return (
        <div className={styles.group}>
          <SectionLabel size="sm" title={label} required={draft.required} supportingText={hint} />
          <div className={styles.checks}>
            {options.map((option) => (
              <Checkbox
                key={option}
                size="sm"
                checked={multiple.includes(option)}
                onChange={(checked) =>
                  setMultiple((current) => (checked ? [...current, option] : current.filter((item) => item !== option)))
                }
              >
                {option}
              </Checkbox>
            ))}
          </div>
        </div>
      );
    }
    return (
      <Select
        id="custom-field-preview-select"
        label={label}
        required={draft.required}
        hint={hint}
        placeholder="Selecione uma opção"
        searchable={false}
        options={options.map((option) => ({ value: option, label: option }))}
        value={options.includes(single) ? single : ''}
        onChange={setSingle}
      />
    );
  }

  const look = INPUT_LOOK[draft.type];
  return (
    <Input
      id="custom-field-preview-input"
      label={label}
      required={draft.required}
      hint={hint}
      placeholder={look.placeholder}
      inputMode={look.numeric ? 'numeric' : undefined}
      iconLeading={look.icon ? <Icon name={look.icon} size={20} /> : undefined}
    />
  );
}
