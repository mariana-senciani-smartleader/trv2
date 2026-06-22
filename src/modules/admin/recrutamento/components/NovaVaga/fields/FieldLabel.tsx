import styles from './FieldLabel.module.css';

export interface FieldLabelProps {
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FieldLabel({ htmlFor, required, children }: FieldLabelProps) {
  return (
    <label htmlFor={htmlFor} className={styles.label}>
      <span>{children}</span>
      {required && <span className={styles.required} aria-hidden="true">*</span>}
    </label>
  );
}
