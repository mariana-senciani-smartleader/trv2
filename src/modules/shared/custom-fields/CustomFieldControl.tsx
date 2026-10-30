import { Icon, Input, MultiselectField, Select, Textarea, type IconName } from '@smartleader/ui';
import type { CustomFieldAnswer } from './answers';
import type { CustomField, FieldTypeId } from './types';

/* Como cada tipo aparece pra quem preenche o perfil · máscara e ícone seguem o
   `CustomFieldsModal.vue` da produção (telefone, celular, hora) e a data ganha
   o calendário. */
const INPUT_LOOK: Record<Exclude<FieldTypeId, 'options' | 'input_multilines'>, { placeholder: string; icon?: IconName; numeric?: boolean }> = {
  input_single_line: { placeholder: 'Digite a resposta' },
  only_numbers: { placeholder: '0', numeric: true },
  phone_number: { placeholder: '(00) 0000-0000', icon: 'phone-01' },
  cellphone_number: { placeholder: '(00) 00000-0000', icon: 'phone' },
  date: { placeholder: 'dd/mm/aaaa', icon: 'calendar' },
  time: { placeholder: '00:00', icon: 'clock' },
};

export type CustomFieldSpec = Pick<CustomField, 'name' | 'type' | 'description' | 'required' | 'options' | 'multiple'>;

interface CustomFieldControlProps {
  id: string;
  field: CustomFieldSpec;
  value: CustomFieldAnswer | undefined;
  onChange: (value: CustomFieldAnswer) => void;
  error?: string;
  disabled?: boolean;
}

/**
 * Controle de um campo personalizado no perfil · o mesmo na prévia do Setup e
 * no modal de edição do perfil: rótulo, asterisco de obrigatório, descrição de
 * ajuda embaixo e o controle do DS que o tipo pede.
 */
export function CustomFieldControl({ id, field, value, onChange, error, disabled }: CustomFieldControlProps) {
  const label = field.name;
  const hint = field.description.trim() || undefined;
  const text = typeof value === 'string' ? value : '';

  if (field.type === 'options') {
    const options = field.options.map((option) => ({ value: option, label: option }));
    if (field.multiple) {
      const selected = Array.isArray(value) ? value.filter((item) => field.options.includes(item)) : [];
      return (
        <MultiselectField
          id={id}
          label={label}
          required={field.required}
          hint={hint}
          error={error}
          disabled={disabled}
          placeholder="Selecione as opções"
          options={options}
          value={selected}
          onChange={onChange}
        />
      );
    }
    return (
      <Select
        id={id}
        label={label}
        required={field.required}
        hint={hint}
        error={error}
        disabled={disabled}
        placeholder="Selecione uma opção"
        searchable={false}
        options={options}
        value={field.options.includes(text) ? text : ''}
        onChange={onChange}
      />
    );
  }

  if (field.type === 'input_multilines') {
    return (
      <Textarea
        id={id}
        label={label}
        required={field.required}
        hint={hint}
        error={error}
        disabled={disabled}
        placeholder="Digite a resposta (aceita várias linhas)"
        rows={3}
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  const look = INPUT_LOOK[field.type];
  return (
    <Input
      id={id}
      label={label}
      required={field.required}
      hint={hint}
      error={error}
      disabled={disabled}
      placeholder={look.placeholder}
      inputMode={look.numeric ? 'numeric' : undefined}
      iconLeading={look.icon ? <Icon name={look.icon} size={20} /> : undefined}
      value={text}
      onChange={(event) => onChange(look.numeric ? event.target.value.replace(/\D/g, '') : event.target.value)}
    />
  );
}
