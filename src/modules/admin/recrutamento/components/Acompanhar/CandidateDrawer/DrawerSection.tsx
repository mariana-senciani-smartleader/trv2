import type { ReactNode } from 'react';
import { Button, Icon, type IconName } from '@smartleader/ui';
import styles from './DrawerSection.module.css';

export interface DrawerSectionProps {
  icon: IconName;
  title: string;
  editing: boolean;
  saveDisabled?: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  children: ReactNode;
  /** `drawer` (default) · full-bleed + link "Editar". `card` · card com borda +
      botão de lápis (usado na página de perfil do candidato). */
  variant?: 'drawer' | 'card';
  /** Só no variant `card` · linha divisória sob o header. */
  divider?: boolean;
  /** Só no variant `card` · subtítulo abaixo do título (header tipo onboarding). */
  subtitle?: string;
}

/* Wrapper de seção · header (ícone + título + Editar / Salvar+Cancelar) + conteúdo.
   O estado de edição vive no componente da seção (que decide view vs form).
   Presentacional. Variante `card` reaproveita a mesma interação num card de
   página (perfil do candidato), trocando o link "Editar" por um botão de lápis. */
export function DrawerSection({
  icon,
  title,
  editing,
  saveDisabled,
  onEdit,
  onSave,
  onCancel,
  children,
  variant = 'drawer',
  divider = false,
  subtitle,
}: DrawerSectionProps) {
  const isCard = variant === 'card';
  return (
    <section className={`${styles.section} ${isCard ? styles.card : ''}`}>
      <header className={styles.header}>
        <span className={styles.headIcon} aria-hidden="true">
          <Icon name={icon} size={18} />
        </span>
        {isCard && subtitle ? (
          <div className={styles.headText}>
            <h3 className={styles.title}>{title}</h3>
            <span className={styles.subtitle}>{subtitle}</span>
          </div>
        ) : (
          <h3 className={styles.title}>{title}</h3>
        )}
        {editing ? (
          <div className={styles.editActions}>
            <Button variant="secondary" size="sm" onClick={onCancel}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" disabled={saveDisabled} onClick={onSave}>
              Salvar
            </Button>
          </div>
        ) : isCard ? (
          <button type="button" className={styles.editIconBtn} onClick={onEdit} aria-label={`Editar ${title}`}>
            <Icon name="edit-03" size={18} />
          </button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            aria-label={`Editar ${title}`}
            onClick={onEdit}
          >
            <Icon name="edit-03" size={16} />
          </Button>
        )}
      </header>
      {isCard && divider && <div className={styles.headerDivider} />}
      {children}
    </section>
  );
}
