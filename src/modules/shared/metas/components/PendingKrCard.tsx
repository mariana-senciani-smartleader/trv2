import { Button, Tag } from '@smartleader/ui';
import { AlertTriangle, MoreVertical } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { daysSince, formatKrValue } from '../logic/format';
import KrAvatarsWithTooltips from './KrAvatarsWithTooltips';
import MiniProgress from './MiniProgress';
import styles from '../styles/overview.module.css';

interface PendingKrCardProps {
  kr: KeyResult;
  okr?: OKR;
  /** Rótulo do time (setor · "Squad N" pra squad). Calculado pelo parent. */
  teamLabel?: string;
  /** Gestor do KR (avatar secundário com tooltip). */
  manager?: string;
  onCheckIn: () => void;
  onDetail: () => void;
  /** KR com "Bloquear check-in" · quando false, esconde o botão de check-in
   *  (só o Admin faz check-in do KR travado). Default true. */
  canCheckIn?: boolean;
}

export default function PendingKrCard({
  kr,
  okr,
  teamLabel,
  manager,
  onCheckIn,
  onDetail,
  canCheckIn = true,
}: PendingKrCardProps) {
  const progress = calculateKRProgress(kr);
  const days = Number.isFinite(daysSince(kr.lastCheckinDate))
    ? daysSince(kr.lastCheckinDate)
    : daysSince(kr.createdAt);
  const isLate = days > 14;
  const isTeam = okr?.ownerType === 'team';
  const chipLabel = isTeam ? (teamLabel ?? 'Time') : 'Organização';

  return (
    <div className={styles.pendingCard}>
      <div className={styles.pendingCardLeft}>
        <p className={styles.pendingTitle} title={kr.title}>{kr.title}</p>
        {okr && (
          <span className={styles.pendingChip}>
            <Tag size="sm" color={isTeam ? 'purple' : 'brand'}>
              {chipLabel}
            </Tag>
          </span>
        )}
      </div>
      <span
        className={`${styles.daysBadge} ${isLate ? styles.daysBadgeLate : ''} ${styles.pendingDays}`}
      >
        <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
        {days} {days === 1 ? 'dia' : 'dias'} sem atualização
      </span>
      <div className={styles.pendingRight}>
        <div className={styles.pendingProgressGroup}>
          <KrAvatarsWithTooltips responsible={kr.responsible} manager={manager} />
          <div className={styles.pendingProgressWrap}>
            <MiniProgress value={progress} hideLabel />
          </div>
          <span className={styles.pendingPercent}>{progress}%</span>
        </div>
        <span className={styles.pendingValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
        </span>
        <div className={styles.pendingActions}>
          {canCheckIn && (
            <Button variant="primary" size="sm" onClick={onCheckIn}>
              Check-in
            </Button>
          )}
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
    </div>
  );
}
