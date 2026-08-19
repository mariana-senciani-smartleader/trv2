import { useState, type KeyboardEvent } from 'react';
import { Avatar, Button, Tag } from '@smartleader/ui';
import { AlertTriangle } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { daysSince, formatKrValue, getInitials } from '../logic/format';
import { getAvatarUrl } from '../logic/avatars';
import MiniProgress from './MiniProgress';
import styles from '../styles/overview.module.css';

interface PendingKrCardProps {
  kr: KeyResult;
  okr?: OKR;
  /** Rótulo do time (setor · "Squad N" pra squad). Calculado pelo parent. */
  teamLabel?: string;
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

  /* O card inteiro abre o detalhe (o kebab saiu · era um clique escondido atrás
     de um menu de um item só). `div role="button"` e não `<button>`: o Check-in
     vive dentro do card e botão dentro de botão é HTML inválido · por isso ele
     também precisa parar a propagação, senão check-in abriria o detalhe junto. */
  const openDetail = () => onDetail();
  /* Mesma ênfase por hover dos outros cards da Overview · o Check-in vira CTA só
     na linha sob o cursor. */
  const [active, setActive] = useState(false);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openDetail();
  };

  return (
    <div
      className={styles.pendingCard}
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      aria-label={`Ver detalhes de ${kr.title}`}
    >
      <div className={styles.pendingCardLeft}>
        <p className={styles.pendingTitle} title={kr.title}>{kr.title}</p>
        {/* Responsável nomeado na própria linha · antes só existiam os avatares
            ao lado da barra, que exigiam hover pra dizer de quem era o KR. */}
        <div className={styles.pendingResponsible}>
          <Avatar
            size="xs"
            src={getAvatarUrl(kr.responsible)}
            initials={getInitials(kr.responsible)}
            alt={kr.responsible}
          />
          <span className={styles.pendingResponsibleName}>{kr.responsible}</span>
          {okr && (
            /* Brand pra todo setor · purple do DS depende de tokens violet
               inexistentes no Nutshell (chip ficava sem fundo). */
            <Tag size="sm" color="brand">
              {chipLabel}
            </Tag>
          )}
        </div>
      </div>
      <span
        className={`${styles.daysBadge} ${isLate ? styles.daysBadgeLate : ''} ${styles.pendingDays}`}
      >
        <AlertTriangle size={14} strokeWidth={2.2} aria-hidden="true" />
        {days} {days === 1 ? 'dia' : 'dias'} sem atualização
      </span>
      <div className={styles.pendingRight}>
        <div className={styles.pendingProgressGroup}>
          <div className={styles.pendingProgressWrap}>
            <MiniProgress value={progress} hideLabel />
          </div>
          <span className={styles.pendingPercent}>{progress}%</span>
        </div>
        <span className={styles.pendingValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
        </span>
        {canCheckIn && (
          <div className={styles.pendingActions}>
            <Button
              variant={active ? 'primary' : 'secondary'}
              size="sm"
              onClick={event => {
                event.stopPropagation();
                onCheckIn();
              }}
            >
              Check-in
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
