import { AlertTriangle } from 'lucide-react';
import { Avatar, Button, Modal } from '@smartleader/ui';
import type { KeyResult, OKR } from '../../types';
import { calculateKRProgress } from '../../logic/progress';
import { daysSince, formatKrValue, getInitials } from '../../logic/format';
import { getAvatarUrl } from '../../logic/avatars';
import MiniProgress from '../MiniProgress';
import overviewStyles from '../../styles/overview.module.css';
import krStyles from '../../styles/kr.module.css';

interface ResponsibleDetailModalProps {
  open: boolean;
  onClose: () => void;
  name: string;
  team: string;
  /** Gestor do responsável · mesmo par Responsável/Gestor do detalhe do KR. */
  manager?: string;
  pendingKrs: KeyResult[];
  okrs: OKR[];
  onCheckInKr: (kr: KeyResult) => void;
  /** Abre o detalhe daquele KR · empilha sobre este modal, como o check-in. */
  onDetailKr: (kr: KeyResult) => void;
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
  manager,
  pendingKrs,
  okrs,
  onCheckInKr,
  onDetailKr,
  canCheckIn,
  className,
}: ResponsibleDetailModalProps) {
  /* Sem ênfase por hover aqui: com DOIS botões por card a hierarquia já é explícita
     (Detalhe secundário × Check-in primário) e trocar a variante no hover só
     piscaria. Nas listas da Overview, onde cada card tem um botão só, a regra do
     hover continua valendo. */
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
      {/* Mini-detalhe de ownership · mesmo par Responsável/Gestor do detalhe do KR,
          reusando as classes de lá pra os dois modais lerem como uma coisa só. O
          modal já é sobre uma pessoa; faltava dizer a quem ela responde, que é
          quem cobra o check-in atrasado. */}
      <div className={overviewStyles.modalOwnership}>
        <div className={krStyles.detailGrid2}>
          <div>
            <p className={krStyles.detailFieldLabel}>Responsável</p>
            <div className={krStyles.detailFieldValueRow}>
              <Avatar
                size="sm"
                src={getAvatarUrl(name)}
                initials={getInitials(name)}
                alt={name}
              />
              <p className={krStyles.detailFieldValue}>{name}</p>
            </div>
          </div>
          <div>
            <p className={krStyles.detailFieldLabel}>Gestor</p>
            {manager && manager !== name ? (
              <div className={krStyles.detailFieldValueRow}>
                <Avatar
                  size="sm"
                  src={getAvatarUrl(manager)}
                  initials={getInitials(manager)}
                  alt={manager}
                />
                <p className={krStyles.detailFieldValue}>{manager}</p>
              </div>
            ) : (
              <p className={krStyles.detailFieldValue}>·</p>
            )}
          </div>
        </div>
        <hr className={krStyles.detailDivider} />
      </div>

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
              {/* Detalhe existe sempre · quando o check-in está bloqueado ele vira o
                  único botão e o grid o estica sozinho (colunas automáticas). */}
              <div className={overviewStyles.modalKrActions}>
                <Button variant="secondary" size="sm" onClick={() => onDetailKr(kr)}>
                  Detalhe
                </Button>
                {(canCheckIn?.(kr) ?? true) && (
                  <Button variant="primary" size="sm" onClick={() => onCheckInKr(kr)}>
                    Check-in
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}
