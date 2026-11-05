import { DatePicker, Input, MultiselectField, PhoneInput, Select, Textarea, TimePicker } from '@smartleader/ui';
import type { CustomFieldAnswer } from './answers';
import type { CustomField } from './types';

/* Os tipos que sobram depois que data, hora e telefone passaram a usar o
   componente próprio do DS · aqui ficam só os que são mesmo um `Input`. */
const INPUT_LOOK: Record<'input_single_line' | 'only_numbers', { placeholder: string; numeric?: boolean }> = {
  input_single_line: { placeholder: 'Digite a resposta' },
  only_numbers: { placeholder: '0', numeric: true },
};

/* A resposta é gravada como texto `dd/mm/aaaa` · é o formato do seed e o que a
   seção do perfil mostra sem reformatar. O `DatePicker` trabalha com `Date`,
   então a conversão mora aqui, na fronteira, e o armazenamento não muda. */
function parseAnswerDate(text: string): Date | null {
  const parts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!parts) return null;
  const day = Number(parts[1]);
  const month = Number(parts[2]);
  const year = Number(parts[3]);
  const date = new Date(year, month - 1, day);
  /* `new Date(2026, 6, 32)` vira 01/08 em silêncio · só aceita a data que
     volta igual à que entrou. */
  const roundTrips = date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year;
  return roundTrips ? date : null;
}

function formatAnswerDate(date: Date | null): string {
  if (!date) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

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

  if (field.type === 'date') {
    return (
      <DatePicker
        id={id}
        label={label}
        required={field.required}
        hint={hint}
        error={error}
        disabled={disabled}
        placeholder="dd/mm/aaaa"
        value={parseAnswerDate(text)}
        onChange={(date) => onChange(formatAnswerDate(date))}
      />
    );
  }

  if (field.type === 'time') {
    return (
      <TimePicker
        id={id}
        label={label}
        required={field.required}
        hint={hint}
        error={error}
        disabled={disabled}
        value={text}
        onChange={onChange}
      />
    );
  }

  if (field.type === 'phone_number' || field.type === 'cellphone_number') {
    /* Um componente só para os dois: a máscara vem do país escolhido no próprio
       `PhoneInput`, e ela cobre fixo e celular. Antes a diferença entre os dois
       tipos era só o `placeholder` · a máscara não existia. */
    return (
      <PhoneInput
        id={id}
        label={label}
        required={field.required}
        hint={hint}
        error={error}
        disabled={disabled}
        value={text}
        onChange={onChange}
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
      value={text}
      onChange={(event) => onChange(look.numeric ? event.target.value.replace(/\D/g, '') : event.target.value)}
    />
  );
}
