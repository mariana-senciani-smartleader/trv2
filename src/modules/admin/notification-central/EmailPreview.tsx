import styles from './EmailPreview.module.css';

export interface EmailPreviewProps {
  title: string;
  bodyHtml: string;
  adminName: string;
}

/**
 * Template de e-mail Smartleader · cores BRAND-FIXAS (não usam tokens de tema,
 * sem dark mode · o e-mail é sempre navy + branco + laranja). Espelha título e
 * corpo em tempo real conforme o admin digita.
 */
export function EmailPreview({ title, bodyHtml, adminName }: EmailPreviewProps) {
  return (
    <div className={styles.email}>
      <header className={styles.header}>
        <img
          className={styles.squirrel}
          src="/assets/logos/smartleader-squirrel.svg"
          alt=""
          aria-hidden="true"
        />
        {/* Wordmark como texto branco · o SVG do wordmark é preto hard-coded. */}
        <span className={styles.wordmark}>Smartleader</span>
      </header>

      <div className={styles.body}>
        <h1 className={styles.title}>{title || 'Boas vindas ao Smartleader'}</h1>

        {/* Preview-only · conteúdo do admin (confiável) sem sanitizer no repo.
            Sanitizar com DOMPurify no caminho de ENVIO real. */}
        <div className={styles.content} dangerouslySetInnerHTML={{ __html: bodyHtml }} />

        <div className={styles.signature}>
          Atenciosamente,
          <br />
          {adminName}
          <br />
          Smartleader
        </div>

        <hr className={styles.divider} />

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
