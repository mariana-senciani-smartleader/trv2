import type { ReactNode } from 'react';
import styles from './WizardHeader.module.css';

interface WizardHeaderProps {
  /** Título do header · "Nova vaga" na criação, título da vaga na edição. */
  title?: string;
  actions?: ReactNode;
}

export function WizardHeader({ title = 'Nova vaga', actions }: WizardHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
