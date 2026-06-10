import type { ReactNode } from 'react';
import styles from './ItemPreview.module.css';

interface ItemPreviewProps {
  /** Kind do item · usado pra label "Tipo" e pra decidir se mostra mídia. */
  kindLabel: string;
  /** Título digitado · `*palavra*` vira gradient brand pro destaque. */
  title: string;
  /** Corpo / instrução ao colaborador. */
  body: string;
  /** URL do vídeo · só renderiza se kindUsesMedia (admin já decidiu). */
  mediaUrl?: string;
  /** Se true, mostra a área de mídia (mesmo vazia). */
  showMedia?: boolean;
}

/* Parse simples do markdown-asterisk · alterna plain e gradient span.
   "Vamos começar com a *sua foto*" → ["Vamos começar com a ", "sua foto"]. */
function renderAccents(text: string): ReactNode {
  if (!text) return null;
  const parts = text.split(/\*([^*]+)\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={styles.accent}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/**
 * Mini preview de como o item aparece pro colaborador · mostra o título
 * com gradient nas palavras marcadas com asterisco, body como texto, e
 * placeholder pra mídia quando aplicável. Não tenta replicar o player
 * inteiro · só o suficiente pro admin entender o destaque visual.
 */
export function ItemPreview({
  kindLabel,
  title,
  body,
  mediaUrl,
  showMedia,
}: ItemPreviewProps) {
  return (
    <aside className={styles.preview} aria-label="Pré-visualização do item">
      <span className={styles.label}>Pré-visualização</span>

      {showMedia && (
        <div className={styles.mediaSlot}>
          {mediaUrl ? (
            <span className={styles.mediaTag}>▶ vídeo</span>
          ) : (
            <span className={styles.mediaPlaceholder}>
              Vídeo aparece aqui quando definido
            </span>
          )}
        </div>
      )}

      <h3 className={styles.title}>
        {title ? renderAccents(title) : (
          <span className={styles.empty}>O título aparece aqui</span>
        )}
      </h3>

      {body ? (
        <p className={styles.body}>{body}</p>
      ) : (
        <p className={styles.empty}>A instrução ao colaborador aparece aqui.</p>
      )}

      <div className={styles.footer}>
        <span className={styles.kindPill}>{kindLabel}</span>
        <span className={styles.tip}>
          Dica · envolva palavras com <code>*</code> pra destacar com gradient.
        </span>
      </div>
    </aside>
  );
}
