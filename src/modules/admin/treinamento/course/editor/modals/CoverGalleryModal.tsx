import { useEffect, useState } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';
import {
  SEARCH_SUGGESTIONS,
  hasUnsplashApiKey,
  photoToThumbnailUrl,
  searchUnsplashPhotos,
  type UnsplashPhoto,
} from '../../../universidade/lib/studio/unsplash';
import styles from './modals.module.css';

export interface CoverGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
}

/**
 * Galeria de imagens da capa · a mesma busca Unsplash do picker de thumbnail
 * das academias (catálogo curado sem chave de API), num modal do DS.
 */
export function CoverGalleryModal({ open, onClose, onSelect }: CoverGalleryModalProps) {
  const [query, setQuery] = useState('liderança');
  const [photos, setPhotos] = useState<UnsplashPhoto[]>([]);
  const [selected, setSelected] = useState<UnsplashPhoto | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      void searchUnsplashPhotos(query, controller.signal)
        .then((result) => setPhotos(result.photos))
        .catch(() => setPhotos([]))
        .finally(() => setLoading(false));
    }, 280);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const apply = () => {
    if (!selected) return;
    onSelect(photoToThumbnailUrl(selected));
    setSelected(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Galeria de imagens"
      subtitle={hasUnsplashApiKey() ? 'Fotos via Unsplash.' : 'Banco de imagens Unsplash · catálogo de demonstração.'}
      size="lg"
      featuredIcon={<Icon name="image-01" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* Galeria longa · a rolagem pertence ao corpo, não ao modal inteiro. */
      maxHeight="viewport"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={apply} disabled={!selected}>
            Aplicar
          </Button>
        </>
      }
    >
      <div className={styles.stack}>
        <Input
          id="cover-gallery-search"
          aria-label="Buscar imagem"
          placeholder="Ex.: liderança, equipe, aprendizado"
          iconLeading={<Icon name="search-lg" size={16} />}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {/* Atalhos · o catálogo é curado, então vale dizer o que ele tem em vez
            de deixar a pessoa adivinhar a palavra certa. */}
        <div className={styles.suggestions}>
          {SEARCH_SUGGESTIONS.map((tag) => (
            <button
              key={tag}
              type="button"
              className={styles.suggestion}
              data-active={query.trim().toLowerCase() === tag}
              onClick={() => setQuery(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        {loading && <p className={styles.muted}>Buscando imagens…</p>}
        {!loading && photos.length === 0 && (
          <p className={styles.muted}>Nenhuma imagem para “{query.trim()}”. Tente um dos atalhos acima.</p>
        )}
        <div className={styles.gallery} role="listbox" aria-label="Imagens">
          {photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              role="option"
              aria-selected={selected?.id === photo.id}
              className={styles.galleryTile}
              onClick={() => setSelected(photo)}
              title={`Foto de ${photo.user.name}`}
            >
              <img src={photo.urls.small} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
