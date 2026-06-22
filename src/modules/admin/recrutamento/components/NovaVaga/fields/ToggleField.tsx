import { useId } from 'react';
import styles from './ToggleField.module.css';

export interface ToggleFieldProps {
  /** Texto do label · omitido = switch puro (sem bloco de texto). */
  label?: string;
  supporting?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** aria-label do switch quando não há label visível (switch puro). */
  ariaLabel?: string;
}

export function ToggleField({
  label,
  supporting,
  checked,
  onChange,
  disabled,
  ariaLabel,
}: ToggleFieldProps) {
  const generatedId = useId();
  const fieldId = `toggle-${generatedId}`;
  return (
    <label htmlFor={fieldId} className={styles.field}>
      <input
        id={fieldId}
        type="checkbox"
        role="switch"
        className={styles.input}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        aria-checked={checked}
        aria-label={label ? undefined : ariaLabel}
      />
      <span
        className={styles.switch}
        data-checked={checked}
        data-disabled={disabled || undefined}
        aria-hidden="true"
      >
        <span className={styles.knob} />
      </span>
      {label && (
        <span className={styles.labelBlock}>
          <span className={styles.label}>{label}</span>
          {supporting && <span className={styles.supporting}>{supporting}</span>}
        </span>
      )}
    </label>
  );
}
