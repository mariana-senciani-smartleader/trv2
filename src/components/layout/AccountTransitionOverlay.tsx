import { useEffect, useState, useRef } from 'react';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import styles from './AccountTransitionOverlay.module.css';

interface AccountTransitionOverlayProps {
  departing: boolean;
  targetAccount: LinkedAccount | null;
  onReady?: () => void;
}

export default function AccountTransitionOverlay({
  departing,
  targetAccount,
  onReady,
}: AccountTransitionOverlayProps) {
  const [visible, setVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const onReadyRef = useRef(onReady);
  /* Mantém a ref atualizada com o callback mais recente sem adicionar
     onReady como dep dos effects (evita re-runs desnecessários). */
  useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
  const readyFired = useRef(false);

  /* Show overlay quando departing começa · reação a mudança de prop externa
     pra disparar animação de entrada · padrão "sync external state" com
     transition do tipo "fire-and-forget" que justifica o eslint-disable. */
  useEffect(() => {
    if (departing && targetAccount) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
      setIsExiting(false);
      readyFired.current = false;
    }
  }, [departing, targetAccount]);

  /* Fire onReady after overlay is opaque */
  useEffect(() => {
    if (!departing || !targetAccount || readyFired.current) return;

    const timer = setTimeout(() => {
      if (!readyFired.current) {
        readyFired.current = true;
        onReadyRef.current?.();
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [departing, targetAccount]);

  /* Exit animation quando departing vira false · idem · reação a prop
     externa pra disparar transição de saída. setVisible/setIsExiting
     dentro do timeout (após 500ms) já são async e fora do flagging do
     lint · só o setIsExiting síncrono inicial precisa do disable. */
  useEffect(() => {
    if (!departing && visible && !isExiting) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsExiting(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setIsExiting(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [departing, visible, isExiting]);

  if (!visible) return null;

  const avatarUrl = targetAccount?.avatarUrl ?? '/assets/avatar-default.jpg';

  return (
    <div
      className={`${styles.overlay} ${isExiting ? styles.exiting : ''}`}
      aria-live="assertive"
      role="status"
    >
      <div className={styles.sweepBar} />

      <div className={styles.stage}>
        <div className={styles.markWrapper}>
          <div className={styles.markIcon}>
            <img src="/assets/logos/smartleader-squirrel.svg" alt="Smartleader" className={styles.markLogo} />
          </div>
          <div className={styles.userAvatar}>
            <img src={avatarUrl} alt="" className={styles.userAvatarImg} />
          </div>
        </div>

        <div className={styles.brandRow}>
          <img src="/assets/logos/smartleader-wordmark.svg" alt="Smartleader" className={styles.markWordmark} />
        </div>

        <div className={styles.labelGroup}>
          <span className={styles.labelSecondary}>Carregando seu ambiente</span>
        </div>

        <div className={styles.progressTrack}>
          <div className={styles.progressFill} />
        </div>
      </div>
    </div>
  );
}
