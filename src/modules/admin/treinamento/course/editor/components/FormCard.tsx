import type { ReactNode } from 'react';
import { Badge } from '@smartleader/ui';
import styles from './FormCard.module.css';

export interface FormCardProps {
  title: string;
  description?: ReactNode;
  /** Marca a seção como obrigatória para publicar (`*`) ou opcional (badge). */
  requirement?: 'required' | 'optional';
  actions?: ReactNode;
  children?: ReactNode;
}

/** Card de uma seção do editor · título, marcação e o conteúdo da seção. */
export function FormCard({ title, description, requirement, actions, children }: FormCardProps) {
  return (
    <section className={styles.card} aria-label={title}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h3 className={styles.title}>
            {title}
            {requirement === 'required' && (
              <span className={styles.required} aria-label="obrigatório">
                *
              </span>
            )}
            {requirement === 'optional' && (
              <Badge size="sm" color="gray">
                Opcional
              </Badge>
            )}
          </h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children && <div className={styles.body}>{children}</div>}
    </section>
  );
}
