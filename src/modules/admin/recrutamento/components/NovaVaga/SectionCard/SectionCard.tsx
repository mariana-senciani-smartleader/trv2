import type { ReactNode } from 'react';
import { Icon, type IconName } from '@smartleader/ui';
import styles from './SectionCard.module.css';

export type SectionTone = 'brand' | 'success' | 'warning' | 'purple' | 'orange' | 'gray';

export interface SectionCardProps {
  title: string;
  subtitle?: string;
  iconName: IconName;
  tone?: SectionTone;
  /* Quando `true`, renderiza só o ícone cinza inline (sem o círculo
     colorido). Usado nas PreviewSections do step 2 · matches Figma 39:3796.
     Default `false` (mantém comportamento da step 1 com tone visual). */
  minimal?: boolean;
  children: ReactNode;
}

export function SectionCard({
  title,
  subtitle,
  iconName,
  tone = 'brand',
  minimal = false,
  children,
}: SectionCardProps) {
  return (
    <section className={styles.section} data-minimal={minimal ? 'true' : undefined}>
      <div className={styles.header}>
        {minimal ? (
          <span className={styles.minimalIcon} aria-hidden="true">
            <Icon name={iconName} size={20} />
          </span>
        ) : (
          <span className={styles.featuredIcon} data-tone={tone} aria-hidden="true">
            <Icon name={iconName} size={20} />
          </span>
        )}
        <div className={styles.labels}>
          <h2 className={styles.title}>{title}</h2>
          {/* No modo minimal o subtitle é suprimido · matches Figma 39:3796
             onde o card preview tem só ícone + título + linha → conteúdo. */}
          {!minimal && subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      {minimal && <hr className={styles.headerDivider} aria-hidden="true" />}
      <div className={styles.form}>{children}</div>
    </section>
  );
}
