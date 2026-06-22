import { Icon, type IconName } from '@smartleader/ui';
import {
  MODALIDADE_OPTIONS,
  type Modalidade,
} from '../../../data/nova-vaga-options';
import styles from './ModalidadePicker.module.css';

export interface ModalidadePickerProps {
  value: Modalidade | '';
  onChange: (value: Modalidade) => void;
  name?: string;
}

export function ModalidadePicker({ value, onChange, name = 'modalidade' }: ModalidadePickerProps) {
  return (
    <div className={styles.group} role="radiogroup" aria-label="Modalidade">
      {MODALIDADE_OPTIONS.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={styles.option}
            data-selected={selected}
          >
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
            />
            <div className={styles.content}>
              <span className={styles.featuredIcon} aria-hidden="true">
                <Icon name={opt.iconName as IconName} size={16} />
              </span>
              <div className={styles.text}>
                <span className={styles.label}>{opt.label}</span>
                <span className={styles.description}>{opt.description}</span>
              </div>
            </div>
            <span className={styles.control} aria-hidden="true">
              {selected && <span className={styles.controlDot} />}
            </span>
          </label>
        );
      })}
    </div>
  );
}
