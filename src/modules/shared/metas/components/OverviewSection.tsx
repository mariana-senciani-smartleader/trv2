import { type ReactNode } from 'react';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import styles from '../styles/overview.module.css';

type Tone = 'brand' | 'warn' | 'error';

interface OverviewSectionProps {
  title: string;
  subtitle?: string;
  tone?: Tone;
  trailing?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export default function OverviewSection({
  title,
  subtitle,
  tone = 'brand',
  trailing,
  children,
  className,
}: OverviewSectionProps) {
  const { version } = useMetasOkrVersion();
  // V3 herda o visual da V2 · V4 cai no fallback V1 · V5 esconde o rail colorido
  const isV2 = version === 'v2' || version === 'v3';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const toneClass =
    tone === 'warn'
      ? styles.sectionTitleBarWarn
      : tone === 'error'
        ? styles.sectionTitleBarError
        : '';

  return (
    <div className={className}>
      <div className={styles.cardHeader}>
        <div className={styles.sectionTitleGroup}>
          {!isV2 && !isV5 && (
            <span className={`${styles.sectionTitleBar} ${toneClass}`} aria-hidden="true" />
          )}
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
