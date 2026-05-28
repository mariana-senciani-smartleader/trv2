import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from '../styles/select.module.css';

export interface MetasSelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Renderiza um divider sutil acima desta option (separa grupos visualmente). */
  separatorBefore?: boolean;
}

interface MetasSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: MetasSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  triggerText?: ReactNode;
}

export default function MetasSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  ariaLabel,
  triggerText,
}: MetasSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const selected = options.find(o => o.value === value);
  const displayLabel = triggerText ?? selected?.label;

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => !disabled && setOpen(prev => !prev)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
      >
        {displayLabel != null && displayLabel !== '' ? (
          <span>{displayLabel}</span>
        ) : (
          <span className={styles.placeholder}>{placeholder ?? 'Selecione'}</span>
        )}
        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </button>
      {open && (
        <ul className={styles.menu} role="listbox" id={listboxId}>
          {options.map(option => (
            <Fragment key={option.value}>
              {option.separatorBefore && (
                <li className={styles.separator} role="separator" aria-hidden="true" />
              )}
              <li role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  className={styles.option}
                  disabled={option.disabled}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}
                </button>
              </li>
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
