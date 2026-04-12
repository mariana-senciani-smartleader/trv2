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
  onReadyRef.current = onReady;
  const readyFired = useRef(false);

  /* Show overlay when departing starts */
  useEffect(() => {
    if (departing && targetAccount) {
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

  /* Exit animation when departing turns false */
  useEffect(() => {
    if (!departing && visible && !isExiting) {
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
