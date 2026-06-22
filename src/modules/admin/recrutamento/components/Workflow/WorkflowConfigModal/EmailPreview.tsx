import type { NotificationTemplate } from '../../../data/notification-templates';
import styles from './EmailPreview.module.css';

const URL_RE = /^https?:\/\//i;

export interface EmailPreviewProps {
  template: NotificationTemplate;
}

/* Preview mock de email de notificação (Figma 130-16367) · header com a marca
   Smartleader (navy + faixa laranja), corpo (assunto + parágrafos · linhas de
   link em brand) e footer compartilhado. Conteúdo vem de template.email. */
export function EmailPreview({ template }: EmailPreviewProps) {
  return (
    <div className={styles.email}>
      <div className={styles.header}>
        <span className={styles.wordmark}>Smartleader</span>
      </div>
      <div className={styles.content}>
        <h3 className={styles.subject}>{template.email.subject}</h3>
        <div className={styles.body}>
          {template.email.body.map((line, i) => (
            <p
              key={`${i}-${line}`}
              className={URL_RE.test(line) ? styles.link : undefined}
            >
              {line}
            </p>
          ))}
        </div>
        <div className={styles.footer}>
          <p>
            Dúvidas ou perguntas? Contact us at{' '}
            <span className={styles.link}>contato@smartleader.com</span>. Não quer
            mais receber esse tipo de email?{' '}
            <span className={styles.link}>Unsubscribe</span>.
          </p>
          <p>Al. Rio Negro, 503 - Alphaville, Barueri - SP, 06454-000</p>
          <p>© 2025 Smartleader</p>
        </div>
      </div>
    </div>
  );
}
