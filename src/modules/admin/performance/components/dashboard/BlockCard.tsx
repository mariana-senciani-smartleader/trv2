import type { ReactNode } from 'react';
import styles from './Dashboard.module.css';

interface BlockCardProps {
  /** Id do título · nomeia a seção (`aria-labelledby`) e serve de âncora de rolagem. */
  id: string;
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Moldura dos blocos da dashboard · título, subtítulo e ações à direita. */
export function BlockCard({ id, title, subtitle, actions, className, children }: BlockCardProps) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} aria-labelledby={id}>
      <header className={styles.cardHeader}>
        <div className={styles.heading}>
          <h3 id={id} className={styles.cardTitle}>
            {title}
          </h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
