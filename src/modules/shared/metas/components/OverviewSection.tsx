import { type ReactNode } from 'react';
import styles from '../styles/overview.module.css';

interface OverviewSectionProps {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export default function OverviewSection({
  title,
  subtitle,
  trailing,
  children,
  className,
}: OverviewSectionProps) {
  return (
    <div className={className}>
      <div className={styles.cardHeader}>
        <div className={styles.sectionTitleGroup}>
          <div>
            <h2 className={styles.sectionTitle}>{title}</h2>
            {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
          </div>
        </div>
        {trailing}
      </div>
      {children}
    </div>
  );
}
