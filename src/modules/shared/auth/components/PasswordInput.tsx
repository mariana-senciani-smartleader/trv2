import { Input } from '@smartleader/ui';
import { Eye, EyeOff } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';
import styles from './PasswordInput.module.css';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  autoComplete: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  showLabel: string;
  hideLabel: string;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  required,
  disabled,
  error,
  showLabel,
  hideLabel,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <Input
      id={id}
      label={label}
      type={show ? 'text' : 'password'}
      autoComplete={autoComplete}
      placeholder={placeholder}
      required={required}
      value={value}
      onChange={onChange}
      error={error}
      disabled={disabled}
      iconTrailing={
        <button
          type="button"
          className={styles.toggle}
          aria-label={show ? hideLabel : showLabel}
          aria-pressed={show}
          disabled={disabled}
          onClick={() => setShow((prev) => !prev)}
        >
          {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        </button>
      }
    />
  );
}
