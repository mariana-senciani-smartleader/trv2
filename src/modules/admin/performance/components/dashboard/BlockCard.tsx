import type { ReactNode } from 'react';
import { HelpIcon } from '@smartleader/ui';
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
          {/* A ajuda fica fora do h3 · senão o texto dela entra no nome do título e da seção. */}
          <div className={styles.titleRow}>
            <h3 id={id} className={styles.cardTitle}>
              {title}
            </h3>
            {helper && <HelpIcon text={helper} ariaLabel={`Sobre ${title}`} color="var(--sl-text-quaternary)" />}
          </div>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
