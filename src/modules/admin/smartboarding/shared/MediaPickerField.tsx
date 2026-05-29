import { useRef } from 'react';
import { Upload, Info } from 'lucide-react';
import styles from './MediaPickerField.module.css';

interface MediaPickerFieldProps {
  value: string;
  onChange: (value: string) => void;
}

type EmbedKind = 'youtube' | 'vimeo' | 'video' | 'invalid';

/* Detecta o tipo de embed pelo formato do URL.
   - YouTube: youtu.be/ID, youtube.com/watch?v=ID, youtube.com/embed/ID.
   - Vimeo: vimeo.com/ID, player.vimeo.com/video/ID.
   - Arquivo de vídeo direto: mp4/webm/ogv/mov (ou blob: vindo de upload local).
   - Resto = invalid (não renderiza preview). */
function getVideoEmbed(url: string): { kind: EmbedKind; src?: string } {
  if (!url) return { kind: 'invalid' };

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/,
  );
  if (ytMatch) {
    return { kind: 'youtube', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }

  const vimeoMatch = url.match(
    /(?:vimeo\.com\/(?:video\/)?|player\.vimeo\.com\/video\/)(\d+)/,
  );
  if (vimeoMatch) {
    return { kind: 'vimeo', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  if (url.startsWith('blob:') || /\.(mp4|webm|ogv|mov)(\?.*)?$/i.test(url)) {
    return { kind: 'video', src: url };
  }

  return { kind: 'invalid' };
}

/**
 * MediaPickerField · campo de vídeo do step.
 *
 * Aceita URL (YouTube/Vimeo/MP4) ou upload local de arquivo de vídeo.
 * O preview renderiza embed iframe pros providers ou <video controls> pra
 * arquivos diretos. Upload local cria objectURL · só vale na sessão
 * (persistência real precisa de servidor de mídia · Fase 2).
 */
export function MediaPickerField({ value, onChange }: MediaPickerFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isBlobUpload = value.startsWith('blob:');
  const embed = getVideoEmbed(value);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      alert('Selecione um arquivo de vídeo (mp4, webm, mov, etc).');
      return;
    }
    /* Libera blob anterior se houver · evita vazamento de memória. */
    if (isBlobUpload) URL.revokeObjectURL(value);
    const objectUrl = URL.createObjectURL(file);
    onChange(objectUrl);
    /* Limpa o input pra permitir re-upload do mesmo arquivo. */
    e.target.value = '';
  }

  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    /* Se trocar URL e tinha um blob anterior, libera. */
    if (isBlobUpload) URL.revokeObjectURL(value);
    onChange(e.target.value);
  }

  function clearMedia() {
    if (isBlobUpload) URL.revokeObjectURL(value);
    onChange('');
  }

  return (
    <div className={styles.field}>
      <div className={styles.inputRow}>
        <input
          type="url"
          className={styles.input}
          value={isBlobUpload ? '' : value}
          placeholder="Cole link de YouTube, Vimeo ou MP4..."
          disabled={isBlobUpload}
          onChange={handleUrlChange}
        />
        <span className={styles.divider}>ou</span>
        <button
          type="button"
          className={styles.uploadBtn}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={14} strokeWidth={2.4} />
          Upload
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          className={styles.fileInput}
          onChange={handleFileSelect}
        />
      </div>

      {isBlobUpload && (
        <div className={styles.uploadNote}>
          <Info size={12} strokeWidth={2.2} />
          <span>
            Arquivo enviado · disponível só nesta sessão.{' '}
            <button type="button" className={styles.clearBtn} onClick={clearMedia}>
              Remover
            </button>
          </span>
        </div>
      )}

      {value && embed.kind !== 'invalid' && (
        <div className={styles.preview}>
          {embed.kind === 'video' ? (
            <video src={embed.src} controls className={styles.video} />
          ) : (
            <iframe
              src={embed.src}
              className={styles.iframe}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              title="Preview do vídeo"
            />
          )}
        </div>
      )}

      {value && embed.kind === 'invalid' && (
        <div className={styles.previewEmpty}>
          Link não reconhecido · cole link de YouTube, Vimeo ou arquivo
          .mp4/.webm/.mov.
        </div>
      )}
    </div>
  );
}
