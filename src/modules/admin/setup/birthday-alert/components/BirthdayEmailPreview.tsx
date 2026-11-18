import { useMemo } from 'react';
import { EmailShell } from '../../../../../components/email/EmailShell';
import { prepareEmailHtml } from '../lib/prepareEmailHtml';
import { VariableText } from './VariableText';
import styles from './BirthdayEmailPreview.module.css';

export interface BirthdayEmailPreviewProps {
  subject: string;
  /** Corpo em HTML · saída do SiaTextEditor. */
  body: string;
}

/**
 * Preview do e-mail do alerta · só o corpo. Header e footer vêm do
 * `EmailShell`, a casca compartilhada do template Smartleader.
 */
export function BirthdayEmailPreview({ subject, body }: BirthdayEmailPreviewProps) {
  const prepared = useMemo(() => prepareEmailHtml(body), [body]);

  return (
    <EmailShell>
      <h3 className={styles.subject}>
        {subject.trim() ? <VariableText text={subject} /> : 'Sem assunto'}
      </h3>
      {prepared.isEmpty ? (
        <p className={styles.fallback}>O corpo do e-mail aparece aqui conforme você escreve.</p>
      ) : (
        /* O HTML vem do schema fechado do Tiptap (SiaTextEditor) e passa por
           prepareEmailHtml antes de chegar aqui · não é markup de terceiro. */
        <div className={styles.prose} dangerouslySetInnerHTML={{ __html: prepared.html }} />
      )}
    </EmailShell>
  );
}
