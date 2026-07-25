import { AlertTriangle } from 'lucide-react';
import { Button, Modal } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { daysSince, formatKrValue } from '../../logic/format';
import MiniProgress from '../MiniProgress';
import overviewStyles from '../../styles/overview.module.css';

interface ResponsibleDetailModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  team: string;
  pendingKrs: KeyResult[];
  okrs: OKR[];
  onCheckInKr: (kr: KeyResult) => void;
  /** Predicado por KR · quando retorna false, esconde o botão de check-in do KR
   *  (ex.: "Bloquear check-in" · só o Admin registra). Default: sempre true. */
  canCheckIn?: (kr: KeyResult) => boolean;
  /** Classe extra no modal (ex.: grayscale quando o ciclo está encerrado). */
  className?: string;
}

export default function ResponsibleDetailModal({
  open,
  onClose,
  name,
  team,
  pendingKrs,
  okrs,
  onCheckInKr,
  canCheckIn,
  className,
}: ResponsibleDetailModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={false}
      title={`KRs pendentes · ${name}`}
      subtitle={`${team} · ${pendingKrs.length} ${pendingKrs.length === 1 ? 'KR' : 'KRs'} sem atualização`}
      size="lg"
      maxHeight="viewport"
      className={className}
    >
      <div className={overviewStyles.modalKrList}>
        {pendingKrs.map(kr => {
          const okr = okrs.find(o => o.id === kr.okrId);
          const days = Number.isFinite(daysSince(kr.lastCheckinDate))
            ? daysSince(kr.lastCheckinDate)
            : daysSince(kr.createdAt);
          const progress = calculateKRProgress(kr);
          const isLate = days > 14;
          return (
            <div key={kr.id} className={overviewStyles.modalKrCard}>
              <div className={overviewStyles.modalKrHeader}>
                <p className={overviewStyles.modalKrTitle}>{kr.title}</p>
                <span
                  className={`${overviewStyles.daysBadge} ${isLate ? overviewStyles.daysBadgeLate : ''}`}
                >
                  <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
                  {days} {days === 1 ? 'dia' : 'dias'}
                </span>
              </div>
              {okr && <p className={overviewStyles.modalKrOkrName}>OKR: {okr.title}</p>}
              <div className={overviewStyles.modalKrRow}>
                <div className={overviewStyles.modalKrProgress}>
                  <MiniProgress value={progress} label={`${progress}%`} />
                </div>
                <span className={overviewStyles.modalKrValue}>
                  {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
                </span>
              </div>
              {(canCheckIn?.(kr) ?? true) && (
                <div className={overviewStyles.modalKrActions}>
                  <Button variant="secondary" size="sm" onClick={() => onCheckInKr(kr)}>
                    Check-in
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
