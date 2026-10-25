import { useId } from 'react';
import { FREQUENCY_OPTIONS, frequencyHint, type Frequency } from '../logic/settings';
import styles from '../styles/settings.module.css';

type Profile = 'collaborator' | 'leader';

interface SettingsFrequencySectionProps {
  profile: Profile;
  title: string;
  description: string;
  value: Frequency;
  onChange: (value: Frequency) => void;
  disabled?: boolean;
  /** Dia que abre a semana · é dele que sai o dia de referência da cobrança. */
  startsOn: number;
}

export default function SettingsFrequencySection({
  profile,
  title,
  description,
  value,
  onChange,
  disabled,
  startsOn,
}: SettingsFrequencySectionProps) {
  const groupName = useId();

  const containerClass = `${styles.settingRowStack} ${disabled ? styles.frequencyDisabled : ''}`;

  return (
    <section className={containerClass} aria-disabled={disabled}>
      <div>
        <h3 className={styles.frequencyTitle}>{title}</h3>
        <p className={styles.frequencyDescription} style={{ marginTop: 4 }}>
          {description}
        </p>
      </div>

      <div className={styles.frequencyList}>
        {FREQUENCY_OPTIONS.map(option => {
          const selected = option.value === value;
          const inputId = `${groupName}-${option.value}`;
          const optionClass = `${styles.frequencyOptionV5} ${selected ? styles.frequencyOptionV5Selected : ''}`;
          return (
            <label key={option.value} htmlFor={inputId} className={optionClass}>
              <input
                id={inputId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className={styles.frequencyRadio}
                disabled={disabled}
              />
              <span className={styles.frequencyOptionText}>
                <span className={styles.frequencyOptionLabel}>{option.label}</span>
                <span className={styles.frequencyOptionHint}>{frequencyHint(option.value, profile, startsOn)}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
