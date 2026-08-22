import { useState } from 'react';
import { Button, Tag } from '@smartleader/ui';
import { AlertTriangle } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { daysSince, formatKrValue } from '../logic/format';
import MiniProgress from './MiniProgress';
import PersonIdentity from './PersonIdentity';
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

  /* O detalhe sai por BOTÃO, não pelo card. O card inteiro clicável (`div
     role="button"`) obrigava o Check-in a parar a propagação pra não abrir o
     detalhe junto, e a área de clique cobria o texto todo · o usuário não tinha
     como saber onde clicar levava a quê. Com dois botões explícitos a hierarquia
     fica na tela: Detalhes secundário, Check-in como CTA. */
  /* QUATRO estados nesta linha, e só o Check-in participa da escalada:
     1. Detalhes · `secondary` do DS (copy e borda cinza) · SEMPRE.
     2. Detalhes · hover nele mesmo · preenchimento cinza sutil, que é o hover nativo do
        `secondary` · nada de código aqui, é o DS.
     3. Check-in · hover na LINHA · `primary-outline` (copy e borda brand, sem
        preenchimento) · a linha se anuncia sem entregar a ação. É variante do PRIMÁRIO, não
        um segundo estado do secundário: o papel é o mesmo (esta é A ação), só o peso muda.
     4. Check-in · hover NELE · `primary` azul preenchido.

     O Detalhes fica fora da escalada de propósito: o azul (mesmo só na borda) é o sinal de
     "a ação da linha é aqui", e a ação é o check-in · detalhar é consulta. Foi por isso que
     ele voltou a `secondary` fixo depois de um teste em que os dois acendiam juntos: com os
     dois em azul, a linha oferecia duas ações no mesmo peso e o olho tinha que ler o texto
     dos botões pra decidir. `onFocus`/`onBlur` borbulham (focusin/focusout), então o teclado
     ganha os mesmos degraus que o mouse. */
  const [rowActive, setRowActive] = useState(false);
  const [checkInHover, setCheckInHover] = useState(false);
  const checkInVariant = checkInHover
    ? 'primary'
    : rowActive
      ? 'primary-outline'
      : 'secondary';

  return (
    <div
      className={styles.pendingCard}
      onMouseEnter={() => setRowActive(true)}
      onMouseLeave={() => setRowActive(false)}
      onFocus={() => setRowActive(true)}
      onBlur={() => setRowActive(false)}
    >
      <div className={styles.pendingCardLeft}>
        <p className={styles.pendingTitle} title={kr.title}>{kr.title}</p>
        {/* Responsável pelo `PersonIdentity` · avatar, nome e CARGO · SETOR, o mesmo
            desenho de pessoa da linha de responsáveis e dos modais. Antes era avatar +
            nome cru: dizia de quem é o KR e não situava a pessoa. */}
        <PersonIdentity name={kr.responsible} />
      </div>
      {/* Time do KR em COLUNA própria, entre o título e o atraso · colado no nome ele
          parecia qualificar a pessoa (que já tem setor no cargo), quando é o KR que pertence
          ao time. Brand pra todo setor · purple do DS depende de tokens violet inexistentes
          no Nutshell (chip ficava sem fundo). */}
      <div className={styles.pendingTeam}>
        {okr && (
          <Tag size="sm" color="brand">
            {chipLabel}
          </Tag>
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
          <div className={styles.pendingProgressWrap}>
            <MiniProgress value={progress} hideLabel />
          </div>
          <span className={styles.pendingPercent}>{progress}%</span>
        </div>
        <span className={styles.pendingValue}>
          {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
        </span>
        {/* Detalhes existe sempre · com check-in bloqueado ele fica sozinho, e a
            coluna vazia do grid mantém os botões no MESMO x entre as linhas (o
            mesmo motivo do min-width em `.pendingPercent`/`.pendingValue`).
            `aria-label` porque "Detalhes" repetido numa lista de KRs não diz de
            qual KR se trata quando lido fora de contexto. */}
        <div className={styles.pendingActions}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onDetail}
            aria-label={`Ver detalhes de ${kr.title}`}
          >
            Detalhes
          </Button>
          {canCheckIn && (
            <Button
              variant={checkInVariant}
              size="sm"
              onClick={onCheckIn}
              onMouseEnter={() => setCheckInHover(true)}
              onMouseLeave={() => setCheckInHover(false)}
              onFocus={() => setCheckInHover(true)}
              onBlur={() => setCheckInHover(false)}
              aria-label={`Fazer check-in de ${kr.title}`}
            >
              Check-in
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
