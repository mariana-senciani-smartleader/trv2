import styles from '../styles/kr.module.css';

interface SubsectionHeaderProps {
  count: number;
  label: string;
  /** V2 only · 'strong' reforça o divider e o peso da label */
  tone?: 'default' | 'strong';
  /** V2 only · aplica reforço de peso/cor na label */
  emphasized?: boolean;
}

export default function SubsectionHeader({
  count,
  label,
  tone = 'default',
  emphasized = false,
}: SubsectionHeaderProps) {
  const headerClass = `${styles.subsectionHeader} ${tone === 'strong' ? styles.subsectionHeaderStrongV2 : ''}`.trim();
  const labelClass = `${styles.subsectionLabel} ${emphasized ? styles.subsectionLabelV2 : ''}`.trim();
  return (
    <div className={headerClass}>
      <span className={styles.subsectionCount}>{count}</span>
      <span className={labelClass}>{label}</span>
    </div>
  );
}
