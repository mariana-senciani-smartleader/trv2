import { EmailShell } from '../../../components/email/EmailShell';
import styles from './EmailPreview.module.css';

export interface EmailPreviewProps {
  title: string;
  bodyHtml: string;
  adminName: string;
}

/**
 * Preview do e-mail da Central de Notificação · usa a casca compartilhada
 * (EmailShell) e injeta o corpo: título, o HTML do editor e a assinatura.
 */
export function EmailPreview({ title, bodyHtml, adminName }: EmailPreviewProps) {
  return (
    <EmailShell>
      <h1 className={styles.title}>{title || 'Boas vindas ao Smartleader'}</h1>

      {/* Preview-only · conteúdo do admin (confiável) sem sanitizer no repo.
          Sanitizar com DOMPurify no caminho de ENVIO real. */}
      <div className={styles.richText} dangerouslySetInnerHTML={{ __html: bodyHtml }} />

      <div className={styles.signature}>
        Atenciosamente,
        <br />
        {adminName}
        <br />
        Smartleader
      </div>
    </EmailShell>
  );
}
