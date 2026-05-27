import { Button } from '@smartleader/ui';
import { AlertTriangle, MoreVertical, Users } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { daysSince, formatKrValue } from '../logic/format';
import MiniProgress from './MiniProgress';
import styles from '../styles/overview.module.css';

interface PendingKrCardProps {
  kr: KeyResult;
  okr?: OKR;
  isV7?: boolean;
  /** Rótulo do time (setor · "Outro N" pra squad). Calculado pelo parent. */
  teamLabel?: string;
  onCheckIn: () => void;
  onDetail: () => void;
}

export default function PendingKrCard({ kr, okr, isV7 = false, teamLabel, onCheckIn, onDetail }: PendingKrCardProps) {
  const progress = calculateKRProgress(kr);
  const days = Number.isFinite(daysSince(kr.lastCheckinDate))
    ? daysSince(kr.lastCheckinDate)
    : daysSince(kr.createdAt);
  const isLate = days > 14;
  // V7 · mostra o time/área dono (sector do OKR de Time) como chip roxo.
  const showTeamChip = Boolean(isV7 && teamLabel);

  return (
    <div className={styles.pendingCard}>
      <div className={styles.pendingCardLeft}>
        <div className={styles.pendingTitleRow}>
          <p className={styles.pendingTitle}>{kr.title}</p>
          <span className={`${styles.daysBadge} ${isLate ? styles.daysBadgeLate : ''}`}>
            <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
            {days} {days === 1 ? 'dia' : 'dias'} sem atualização
          </span>
        </div>
        <div className={styles.pendingResponsible}>
          <span>{kr.responsible}</span>
          {showTeamChip ? (
            <span className={styles.teamTag}>
              <Users size={11} strokeWidth={2} aria-hidden="true" />
              {teamLabel}
            </span>
          ) : (
            okr && <span>· {okr.owner}</span>
          )}
        </div>
      </div>
      <div className={styles.pendingProgressWrap}>
        <MiniProgress value={progress} label={`${progress}%`} />
      </div>
      <span className={styles.pendingValue}>
        {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
      </span>
      <div className={styles.pendingActions}>
        <Button variant="primary" size="sm" onClick={onCheckIn}>
          Check-in
        </Button>
        <button
          type="button"
          className={styles.pendingIconButton}
          onClick={onDetail}
          aria-label={`Ver detalhes de ${kr.title}`}
        >
          <MoreVertical size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
