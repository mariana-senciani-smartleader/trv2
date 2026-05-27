import { useId, type ReactNode } from 'react';
import {
  FREQUENCY_OPTIONS,
  type Frequency,
  type FrequencyOption,
} from '../logic/settings';
import styles from '../styles/settings.module.css';

type Profile = 'collaborator' | 'leader';

interface SettingsFrequencySectionProps {
  profile: Profile;
  icon: ReactNode;
  title: string;
  description: string;
  value: Frequency;
  onChange: (value: Frequency) => void;
  disabled?: boolean;
  /* V5 · layout inline sem card e sem ícone de header */
  isV5?: boolean;
}

function hintFor(option: FrequencyOption, profile: Profile): string {
  return profile === 'leader' ? option.hintLeader : option.hintCollaborator;
}

export default function SettingsFrequencySection({
  profile,
  icon,
  title,
  description,
  value,
  onChange,
  disabled,
  isV5 = false,
}: SettingsFrequencySectionProps) {
  const groupName = useId();

  const containerClass = isV5
    ? `${styles.sectionRowV5Stack} ${disabled ? styles.frequencyDisabled : ''}`
    : `${styles.sectionCard} ${styles.frequencySection} ${disabled ? styles.frequencyDisabled : ''}`;

  return (
    <section className={containerClass} aria-disabled={disabled}>
      <div>
        {isV5 ? (
          <h3 className={styles.frequencyTitle}>{title}</h3>
        ) : (
          <div className={styles.frequencyHeader}>
            <span className={styles.frequencyHeaderIcon} aria-hidden="true">
              {icon}
            </span>
            <h3 className={styles.frequencyTitle}>{title}</h3>
          </div>
        )}
        <p className={styles.frequencyDescription} style={{ marginTop: 4 }}>
          {description}
        </p>
      </div>

      <div className={styles.frequencyList}>
        {FREQUENCY_OPTIONS.map(option => {
          const selected = option.value === value;
          const inputId = `${groupName}-${option.value}`;
          const optionClass = isV5
            ? `${styles.frequencyOptionV5} ${selected ? styles.frequencyOptionV5Selected : ''}`
            : `${styles.frequencyOption} ${selected ? styles.frequencyOptionSelected : ''}`;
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
                <span className={styles.frequencyOptionHint}>{hintFor(option, profile)}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
