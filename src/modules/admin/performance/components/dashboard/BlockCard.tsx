import type { ReactNode } from 'react';
import { Icon, Tooltip } from '@smartleader/ui';
import styles from './Dashboard.module.css';

interface BlockCardProps {
  /** Id do título · nomeia a seção (`aria-labelledby`) e serve de âncora de rolagem. */
  id: string;
  title: string;
  /** Ícone de informação ao lado do título, com a explicação do bloco. */
  helper?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Moldura dos blocos da dashboard · título, subtítulo e ações à direita. */
export function BlockCard({ id, title, helper, subtitle, actions, className, children }: BlockCardProps) {
  return (
    <section className={[styles.card, className].filter(Boolean).join(' ')} aria-labelledby={id}>
      <header className={styles.cardHeader}>
        <div className={styles.heading}>
          <h3 id={id} className={styles.cardTitle}>
            {title}
            {helper && (
              <Tooltip text={helper}>
                <span className={styles.titleHelper} aria-label={helper}>
                  <Icon name="info-circle" size={16} />
                </span>
              </Tooltip>
            )}
          </h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
