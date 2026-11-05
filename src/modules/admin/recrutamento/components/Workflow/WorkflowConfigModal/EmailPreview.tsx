import type { NotificationTemplate } from '../../../data/notification-templates';
import { EmailShell } from '../../../../../../components/email/EmailShell';
import styles from './EmailPreview.module.css';

const URL_RE = /^https?:\/\//i;

export interface EmailPreviewProps {
  template: NotificationTemplate;
}

/* Preview mock de e-mail de notificação (Figma 130-16367) · usa a casca
   compartilhada (EmailShell); o corpo (assunto + parágrafos, com linhas de
   link em brand) vem de template.email. */
export function EmailPreview({ template }: EmailPreviewProps) {
  return (
    <EmailShell>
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
    </EmailShell>
  );
}
