import type { ReactNode } from 'react';
import styles from './EmailShell.module.css';

export interface EmailShellProps {
  /** Corpo específico do e-mail (assunto/título + conteúdo + assinatura). */
  children: ReactNode;
}

/**
 * Casca compartilhada do template de e-mail Smartleader (Figma 130-16367) ·
 * header (esquilo + wordmark, navy + faixa laranja) e footer (contato +
 * endereço + copyright). Cada contexto (Central de Notificação, Recrutamento,
 * …) injeta o seu corpo como children. As cores de brand do e-mail são
 * literais, não tokens `--sl-*` · o e-mail é sempre "claro" (não flipa no dark
 * mode).
 */
export function EmailShell({ children }: EmailShellProps) {
  return (
    <div className={styles.email}>
      <div className={styles.header}>
        <img
          className={styles.squirrel}
          src="/assets/logos/smartleader-squirrel.svg"
          alt=""
          aria-hidden="true"
        />
        <span className={styles.wordmark}>Smartleader</span>
      </div>
      <div className={styles.content}>
        {children}
        <div className={styles.footer}>
          <p>
            Dúvidas ou perguntas? Fale com a gente em{' '}
            <a className={styles.link} href="mailto:contato@smartleader.com">
              contato@smartleader.com
            </a>
            . Não quer mais receber esse tipo de email?{' '}
            <a className={styles.link} href="#">
              Cancelar inscrição
            </a>
            .
          </p>
          <p>Al. Rio Negro, 503 - Alphaville, Barueri - SP, 06454-000</p>
          <p>© 2025 Smartleader</p>
        </div>
      </div>
    </div>
  );
}
