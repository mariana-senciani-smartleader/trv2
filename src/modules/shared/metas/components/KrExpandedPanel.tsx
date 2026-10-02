import { useState } from 'react';
import { Button } from '@smartleader/ui';
import { ChevronDown } from 'lucide-react';
import type { KeyResult, OKR } from '../types';
import { calculateKRProgress } from '../logic/progress';
import { getManagerForKr } from '../logic/managers';
import { formatDateBR, formatKrValue } from '../logic/format';
import { KR_HISTORY_PREVIEW_LIMIT } from '../logic/constants';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import { canCheckInKr } from '../logic/visibility';
import { krHasChildren } from '../logic/overview';
import MiniProgress from './MiniProgress';
import InlineCheckInForm from './forms/InlineCheckInForm';
import styles from '../styles/kr.module.css';

interface KrExpandedPanelProps {
  kr: KeyResult;
  okrs: OKR[];
  krs: KeyResult[];
  disabled?: boolean;
  onBlockedWrite?: () => void;
}

export default function KrExpandedPanel({ kr, okrs, krs, disabled, onBlockedWrite }: KrExpandedPanelProps) {
  const { checkIns } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  // Check-in só pra quem é responsável (colaborador não faz check-in de KR de colega).
  // KR de origem (com desdobramentos) NÃO faz check-in · o resultado vem dos sub-KRs.
  const canCheckIn = canCheckInKr(viewProfile, kr) && !krHasChildren(kr.id, krs);
  // V3 herda o visual da V2 · V4 tem isV4 próprio para o single-line layout
  const isV2 = version === 'v2' || version === 'v3';
  const isV4 = version === 'v4';
  const [checkingIn, setCheckingIn] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Ciclo encerrado · check-in vira pedido de reabertura em vez de abrir o form.
  const handleStartCheckIn = () => {
    if (disabled) {
      onBlockedWrite?.();
      return;
    }
    setCheckingIn(true);
  };

  const manager = getManagerForKr(kr, okrs, krs);
  const progress = calculateKRProgress(kr);
  const krCheckIns = checkIns
    .filter(ci => ci.krId === kr.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const preview = krCheckIns.slice(0, KR_HISTORY_PREVIEW_LIMIT);

  return (
    <div className={styles.krExpandedWrapper}>
      {isV4 ? (
        <div className={`${styles.krDetailCard} ${styles.krDetailCardV2} ${styles.krDetailRowV4}`}>
          <div className={styles.compactItemV4}>
            <p className={styles.ownershipLabel}>Responsável</p>
            <p className={styles.ownershipValue}>{kr.responsible}</p>
          </div>
          <div className={styles.compactItemV4}>
            <p className={styles.ownershipLabel}>Gestor</p>
            <p className={styles.ownershipValue}>{manager ?? '·'}</p>
          </div>
          <div className={styles.compactItemV4}>
            <p className={styles.ownershipLabel}>Progresso</p>
            <p className={styles.ownershipValue}>{progress}%</p>
          </div>
          <div className={styles.compactItemV4}>
            <p className={styles.ownershipLabel}>Meta</p>
            <p className={styles.ownershipValue}>
              {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
            </p>
          </div>
          {!checkingIn && canCheckIn && (
            <div className={styles.compactCheckInV4}>
              <Button variant="primary" size="sm" onClick={handleStartCheckIn}>
                Check-in
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className={`${styles.krDetailCard} ${isV2 ? styles.krDetailCardV2 : ''}`.trim()}>
          <div className={styles.ownershipRow}>
            <div className={styles.ownershipBlock}>
              <p className={styles.ownershipLabel}>Responsável</p>
              <p className={styles.ownershipLabel}>Gestor</p>
              <p className={styles.ownershipValue}>{kr.responsible}</p>
              <p className={styles.ownershipValue}>{manager ?? '·'}</p>
            </div>
            {!checkingIn && canCheckIn && (
              <Button variant="primary" size="sm" onClick={handleStartCheckIn}>
                Check-in
              </Button>
            )}
          </div>

          <div className={styles.statusBlock}>
            <div className={styles.statusRow}>
              <MiniProgress value={progress} label={`${progress}%`} />
              <span className={styles.statusLabel}>
                {formatKrValue(kr.currentValue, kr.targetValue, kr.unit)}
              </span>
            </div>
            <p className={styles.typeRow}>
              Tipo:{' '}
              <span className={styles.typeValue}>
                {kr.type === 'growth' ? 'Crescimento' : 'Redução'}
              </span>
            </p>
          </div>
        </div>
      )}

      {checkingIn && !disabled && (
        <InlineCheckInForm kr={kr} onClose={() => setCheckingIn(false)} />
      )}

      {krCheckIns.length > 0 && (
        <div className={historyOpen ? styles.historyOpen : ''}>
          <button
            type="button"
            className={styles.historyToggle}
            onClick={() => setHistoryOpen(prev => !prev)}
            aria-expanded={historyOpen}
          >
            <ChevronDown size={12} className={styles.historyChevron} aria-hidden="true" />
            Ver histórico ({krCheckIns.length})
          </button>
          {historyOpen && (
            <div className={styles.historyList}>
              {preview.map(ci => (
                <div key={ci.id} className={styles.historyItem}>
                  <span className={styles.historyDate}>{formatDateBR(ci.createdAt)}</span>
                  <span className={styles.historyComment}>{ci.comment ?? '·'}</span>
                  <span className={styles.historyDelta}>
                    {ci.previousValue} → {ci.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
