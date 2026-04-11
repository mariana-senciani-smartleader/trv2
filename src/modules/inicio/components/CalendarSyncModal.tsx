import { useState, useCallback, useEffect } from 'react';
import { CalendarDays, X, ChevronRight } from 'lucide-react';
import styles from './CalendarSyncModal.module.css';

/* --- Provider SVG icons (inline to avoid extra HTTP requests) --- */

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.44 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function OutlookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M24 7.387v10.478c0 .23-.08.424-.238.58a.788.788 0 0 1-.58.238h-8.66v-12.1h8.66c.22 0 .412.08.58.242.16.16.238.35.238.562z" fill="#fff" />
      <path d="M24 7.387v10.478c0 .23-.08.424-.238.58a.788.788 0 0 1-.58.238h-8.66v-12.1h8.66c.22 0 .412.08.58.242.16.16.238.35.238.562z" fill="#0364B8" opacity=".5" />
      <path d="M14.522 6.583v12.1H8.66L1.356 7.3A.78.78 0 0 1 1.1 6.88a.686.686 0 0 1 .177-.5.79.79 0 0 1 .58-.24h11.87c.23 0 .42.08.56.24.15.16.23.36.23.58v-.377z" fill="#0A2767" />
      <path d="M14.522 6.583V18.1c0 .3-.13.55-.36.75-.23.2-.5.3-.78.3h-5.1c-.28 0-.55-.1-.78-.3-.23-.2-.36-.45-.36-.75V6.583c0-.22.08-.42.24-.56.15-.16.35-.24.57-.24h5.43c.22 0 .42.08.56.24.14.14.22.34.22.56h.36z" fill="#0078D4" />
      <ellipse cx="7.5" cy="12.5" rx="3.5" ry="4" fill="#0078D4" />
      <ellipse cx="7.5" cy="12.5" rx="2.2" ry="2.8" fill="#fff" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );
}

interface Provider {
  id: string;
  name: string;
  description: string;
  icon: () => React.JSX.Element;
  iconClass: string;
}

const PROVIDERS: Provider[] = [
  {
    id: 'google',
    name: 'Google Calendar',
    description: 'Gmail, Google Workspace',
    icon: GoogleIcon,
    iconClass: styles.providerIconGoogle,
  },
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description: 'Outlook, Office 365',
    icon: OutlookIcon,
    iconClass: styles.providerIconOutlook,
  },
  {
    id: 'apple',
    name: 'Apple Calendar',
    description: 'iCloud, macOS, iOS',
    icon: AppleIcon,
    iconClass: styles.providerIconApple,
  },
];

interface CalendarSyncModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CalendarSyncModal({ open, onClose }: CalendarSyncModalProps) {
  const [closing, setClosing] = useState(false);

  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 250);
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Conectar agenda"
      >
        {/* Hero illustration */}
        <div className={styles.hero}>
          <button
            className={styles.closeButton}
            onClick={handleClose}
            type="button"
            aria-label="Fechar"
          >
            <X size={18} strokeWidth={1.67} />
          </button>

          <div className={styles.heroIllustration}>
            <div className={styles.heroCircleOuter} />
            <div className={styles.heroCircle} />
            <CalendarDays size={40} strokeWidth={1.4} className={styles.heroIcon} />
            <div className={`${styles.sparkle} ${styles.sparkle1}`} />
            <div className={`${styles.sparkle} ${styles.sparkle2}`} />
            <div className={`${styles.sparkle} ${styles.sparkle3}`} />
            <div className={`${styles.sparkle} ${styles.sparkle4}`} />
          </div>
        </div>

        {/* Body */}
        <div className={styles.body}>
          <div className={styles.headerText}>
            <h2 className={styles.title}>Conectar sua agenda</h2>
            <p className={styles.subtitle}>
              Selecione o provedor da sua agenda para sincronizar seus eventos e compromissos.
            </p>
          </div>

          <div className={styles.providers}>
            {PROVIDERS.map((provider) => {
              const Icon = provider.icon;
              return (
                <button
                  key={provider.id}
                  className={styles.providerButton}
                  type="button"
                  onClick={handleClose}
                >
                  <div className={`${styles.providerIcon} ${provider.iconClass}`}>
                    <Icon />
                  </div>
                  <div className={styles.providerInfo}>
                    <span className={styles.providerName}>{provider.name}</span>
                    <span className={styles.providerDesc}>{provider.description}</span>
                  </div>
                  <ChevronRight size={16} strokeWidth={1.67} className={styles.providerArrow} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <span className={styles.footerText}>
            Precisa de ajuda? <span className={styles.footerLink}>Fale com o suporte</span>
          </span>
        </div>
      </div>
    </div>
  );
}
