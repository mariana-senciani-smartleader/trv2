import { useMemo } from 'react';
import { Signal, Wifi, BatteryMedium } from 'lucide-react';
import styles from './NotificationPhonePreview.module.css';

export interface NotificationPhonePreviewProps {
  title: string;
  bodyHtml: string;
}

/** Notificação não tem formatação · extrai texto puro do HTML do editor. */
function htmlToText(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Preview da notificação em um mock de iPhone 15 Pro. "Smartleader" e o logo do
 * esquilo são fixos; título e corpo da mensagem vêm do composer em tempo real.
 * Título trunca em 1 linha e o corpo em 2 linhas (com reticências) quando longos.
 */
export function NotificationPhonePreview({ title, bodyHtml }: NotificationPhonePreviewProps) {
  const bodyText = useMemo(() => htmlToText(bodyHtml), [bodyHtml]);

  return (
    <div className={styles.stage}>
      <div className={styles.phone}>
        <div className={styles.screen}>
          <div className={styles.statusBar}>
            <span className={styles.time}>9:41</span>
            <span className={styles.statusIcons}>
              <Signal size={16} aria-hidden />
              <Wifi size={16} aria-hidden />
              <BatteryMedium size={22} aria-hidden />
            </span>
          </div>

          <div className={styles.island} />

          <div className={styles.notifStack}>
            {/* Cards de trás · efeito de notificações empilhadas (iOS). */}
            <div className={styles.stackBack} aria-hidden="true" />
            <div className={styles.stackMid} aria-hidden="true" />
            <div className={styles.notification}>
              <img
                className={styles.appIcon}
                src="/assets/logos/smartleader-squirrel.svg"
                alt=""
                aria-hidden="true"
              />
              <div className={styles.content}>
                <div className={styles.header}>
                  <span className={styles.appName}>Smartleader</span>
                  <span className={styles.notifTime}>agora</span>
                </div>
                <div className={styles.notifTitle}>{title || 'Boas vindas ao Smartleader'}</div>
                <div className={styles.notifBody}>
                  {bodyText ||
                    'Bem-vindo à plataforma Smartleader! Estamos empolgados em tê-lo conosco.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
