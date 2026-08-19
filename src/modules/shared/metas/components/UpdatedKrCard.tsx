import { type KeyboardEvent } from 'react';
import { Avatar, Tag } from '@smartleader/ui';
import { CheckCircle2 } from 'lucide-react';
import type { CheckIn, KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { formatKrValue, getInitials } from '../logic/format';
import { getAvatarUrl } from '../logic/avatars';
import MiniProgress from './MiniProgress';
import styles from '../styles/overview.module.css';

interface UpdatedKrCardProps {
  kr: KeyResult;
  okr?: OKR;
  /** Último check-in do KR na semana aberta. */
  checkIn: CheckIn;
  /** Quantos check-ins o KR recebeu na semana · só aparece quando é mais de um. */
  count: number;
  /** Rótulo do time (setor · "Squad N" pra squad). Calculado pelo parent. */
  teamLabel?: string;
  onDetail: () => void;
}

/**
 * Uma linha de "KRs atualizados na semana" · o gêmeo positivo do `PendingKrCard`.
 *
 * Mesma anatomia e as mesmas classes do card de pendência de propósito: as duas listas
 * ocupam o MESMO card na tela (o zoom do burn-up troca uma pela outra), e mudar a estrutura
 * da linha faria a troca parecer navegação pra outro lugar em vez de troca de pergunta.
 *
 * O que muda é o miolo: em vez de "N dias sem atualização" a linha mostra **quando** foi e
 * **quanto andou** · a pergunta aqui é "o que produziu esta subida?", e o delta é a
 * resposta. Sem botão de check-in: o KR acabou de receber um, e oferecer outro no mesmo
 * lugar convidaria a sobrescrever o que a semana está justamente mostrando.
 */
export default function UpdatedKrCard({
  kr,
  okr,
  checkIn,
  count,
  teamLabel,
  onDetail,
}: UpdatedKrCardProps) {
  const progress = calculateKRProgress(kr);
  const isTeam = okr?.ownerType === 'team';
  const chipLabel = isTeam ? (teamLabel ?? 'Time') : 'Organização';
  const at = new Date(checkIn.createdAt);
  /* "qua, 15/07" · dia da semana junto da data porque a lista vive dentro do zoom de UMA
     semana, e ali a pergunta é "em que dia isso andou?", não "em que mês". */
  const weekday = at
    .toLocaleDateString('pt-BR', { weekday: 'short' })
    .replace('.', '');
  const dayLabel = `${weekday} ${at.getDate()}/${String(at.getMonth() + 1).padStart(2, '0')}`;
  const delta = checkIn.value - checkIn.previousValue;

  /* Mesmo padrão do `PendingKrCard`: o card inteiro abre o detalhe via `role="button"`. */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onDetail();
  };

  return (
    <div
      className={styles.pendingCard}
      role="button"
      tabIndex={0}
      onClick={onDetail}
      onKeyDown={handleKeyDown}
      aria-label={`Ver detalhes de ${kr.title}`}
    >
      <div className={styles.pendingCardLeft}>
        <p className={styles.pendingTitle} title={kr.title}>
          {kr.title}
        </p>
        <div className={styles.pendingResponsible}>
          <Avatar
            size="xs"
            src={getAvatarUrl(checkIn.responsible)}
            initials={getInitials(checkIn.responsible)}
            alt={checkIn.responsible}
          />
          <span className={styles.pendingResponsibleName}>{checkIn.responsible}</span>
          {okr && (
            <Tag size="sm" color="brand">
              {chipLabel}
            </Tag>
          )}
        </div>
      </div>
      <span className={`${styles.updatedBadge} ${styles.pendingDays}`}>
        <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
        {dayLabel}
        {count > 1 && (
          <span className={styles.updatedCount}>
            {count} check-ins
          </span>
        )}
      </span>
      {/* Cluster da direita em GRID de colunas FIXAS, e não no `.pendingRight` (flex) ·
          ver a nota em `.updatedRight`. É o que faz a barra, o % e o valor caírem no mesmo
          x em todas as linhas, e é também o que estabiliza o selo de data: com a coluna da
          direita fixa, a coluna elástica do meio para de mudar de largura por linha. */}
      <div className={styles.updatedRight}>
        <div className={styles.pendingProgressWrap}>
          <MiniProgress value={progress} hideLabel />
        </div>
        <span className={styles.pendingPercent}>{progress}%</span>
        <span className={styles.updatedValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
          {/* Delta só quando andou · check-in que corrige valor pra baixo (ou repete o
              mesmo número) não deveria se anunciar como avanço. */}
          {delta > 0 && <span className={styles.updatedDelta}>+{delta}</span>}
        </span>
      </div>
    </div>
  );
}
