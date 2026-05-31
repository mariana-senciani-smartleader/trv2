import { Button, Tag } from '@smartleader/ui';
import { AlertTriangle } from 'lucide-react';
import type { ResponsibleEntry } from '../logic/overview';
import KrAvatarsWithTooltips from './KrAvatarsWithTooltips';
import styles from '../styles/overview.module.css';

interface ResponsiblePendingCardProps {
  entry: ResponsibleEntry;
  onDetail: () => void;
}

export default function ResponsiblePendingCard({ entry, onDetail }: ResponsiblePendingCardProps) {
  const { name, teamLabel, isTeam, manager, days, count } = entry;
  const isLate = days > 14;

  return (
    <div className={styles.responsibleCard}>
      <div className={styles.responsibleInfo}>
        <p className={styles.responsibleName}>{name}</p>
        {teamLabel && (
          <Tag size="sm" color={isTeam ? 'purple' : 'brand'}>
            {teamLabel}
          </Tag>
        )}
      </div>
      <span
        className={`${styles.daysBadge} ${isLate ? styles.daysBadgeLate : ''} ${styles.responsibleDays}`}
      >
        <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
        {days} {days === 1 ? 'dia' : 'dias'} sem atualização
      </span>
      <div className={styles.responsibleRight}>
        <span className={styles.responsibleAvatars}>
          <KrAvatarsWithTooltips responsible={name} manager={manager} />
        </span>
        <span className={styles.responsibleCount}>
          {count} {count === 1 ? 'KR' : 'KRs'}
        </span>
        <Button variant="primary" size="sm" onClick={onDetail}>
          Detalhe
        </Button>
      </div>
    </div>
  );
}
