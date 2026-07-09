import styles from './Toggle.module.css';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  /** Hides the visible label, keeping it only for assistive tech. */
  hideLabel?: boolean;
  disabled?: boolean;
}

/* Small switch · no Toggle is exported from @smartleader/ui, so this is a local
   primitive scoped to the Hierarchy admin panel. Token-driven, dark-mode safe. */
export default function Toggle({ checked, onChange, label, hideLabel, disabled }: ToggleProps) {
  return (
    <label className={`${styles.root} ${disabled ? styles.disabled : ''}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel ? label : undefined}
        disabled={disabled}
        className={`${styles.track} ${checked ? styles.on : ''}`}
        onClick={() => !disabled && onChange(!checked)}
      >
        <span className={styles.thumb} />
      </button>
      {!hideLabel && <span className={styles.label}>{label}</span>}
    </label>
  );
}
