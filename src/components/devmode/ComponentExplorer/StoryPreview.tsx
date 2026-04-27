import { ExternalLink } from 'lucide-react';
import { buildExternalUrl, buildPreviewUrl } from './storybook';
import styles from './ComponentExplorer.module.css';

interface StoryPreviewProps {
  storyId: string | null;
}

export default function StoryPreview({ storyId }: StoryPreviewProps) {
  if (!storyId) {
    return (
      <div className={styles.previewEmpty}>
        Selecione uma story na lista para visualizar aqui.
      </div>
    );
  }

  return (
    <div className={styles.previewWrapper}>
      <div className={styles.previewToolbar}>
        <span className={styles.previewId}>{storyId}</span>
        <a
          className={styles.previewExternalLink}
          href={buildExternalUrl(storyId)}
          target="_blank"
          rel="noreferrer noopener"
          title="Abrir no Storybook completo"
        >
          <ExternalLink size={12} />
          Abrir Storybook
        </a>
      </div>
      <iframe
        key={storyId}
        className={styles.previewIframe}
        src={buildPreviewUrl(storyId)}
        title={`Preview · ${storyId}`}
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
}
