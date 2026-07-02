import { useId } from 'react';
import { Radio } from '@smartleader/ui';
import type { FieldRequirement } from '../../data/aplicacao-fields';
import styles from './FieldConfigRow.module.css';

export interface FieldConfigRowProps {
  label: string;
  value: FieldRequirement;
  onChange: (value: FieldRequirement) => void;
}

const OPTIONS: { value: FieldRequirement; label: string }[] = [
  { value: 'hidden', label: 'Não' },
  { value: 'optional', label: 'Opcional' },
  { value: 'required', label: 'Obrigatório' },
];

/* Cada campo do config exibe seu título + 3 Radios em linha que compartilham
   `name` único (gerado via useId) pra exclusividade nativa do browser. */
export function FieldConfigRow({ label, value, onChange }: FieldConfigRowProps) {
  const groupId = useId();
  const name = `field-config-${groupId}`;

  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <div
        className={styles.options}
        role="radiogroup"
        aria-label={`Definir requisito de "${label}"`}
      >
        {OPTIONS.map((opt) => (
          <Radio
            key={opt.value}
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
            size="sm"
          >
            {opt.label}
          </Radio>
        ))}
      </div>
    </div>
  );
}
