import type { ReactNode } from 'react';
import styles from './EmailPreview.module.css';

const URL_RE = /^https?:\/\//i;

export interface EmailPreviewProps {
  /** Assunto · ReactNode pra quem quiser destacar placeholders (ver VariableText). */
  subject: ReactNode;
  /** Corpo em linhas de texto puro · uma linha vira um `<p>`, URL vira link. */
  body?: readonly string[];
  /** Corpo em HTML (saída de editor rich text) · tem precedência sobre `body`. */
  bodyHtml?: string;
  /** Renderizado no lugar do corpo quando não há conteúdo. */
  bodyFallback?: ReactNode;
}

/* Preview mock de email de notificação (Figma 130-16367) · header com a marca
   Smartleader (navy + faixa laranja), corpo (assunto + conteúdo) e footer
   compartilhado. Aceita corpo em linhas de texto ou em HTML já preparado
   (ver prepareEmailHtml). */
export function EmailPreview({ subject, body, bodyHtml, bodyFallback }: EmailPreviewProps) {
  const hasHtml = bodyHtml !== undefined && bodyHtml !== '';
  const hasLines = body !== undefined && body.length > 0;

  return (
    <div className={styles.email}>
      <div className={styles.header}>
        <span className={styles.wordmark}>Smartleader</span>
      </div>
      <div className={styles.content}>
        <h3 className={styles.subject}>{subject}</h3>
        {hasHtml ? (
          /* O HTML vem do schema fechado do Tiptap (SiaTextEditor) e passa por
             prepareEmailHtml antes de chegar aqui · não é markup de terceiro. */
          <div
            className={`${styles.body} ${styles.prose}`}
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        ) : hasLines ? (
          <div className={styles.body}>
            {body.map((line, i) => (
              <p key={`${i}-${line}`} className={URL_RE.test(line) ? styles.link : undefined}>
                {line}
              </p>
            ))}
          </div>
        ) : (
          <div className={`${styles.body} ${styles.fallback}`}>{bodyFallback}</div>
        )}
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
