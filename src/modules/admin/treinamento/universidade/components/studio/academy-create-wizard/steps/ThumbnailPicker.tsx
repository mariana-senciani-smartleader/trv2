import { useEffect, useId, useRef, useState } from "react"
import { ImagePlus, Search, Upload, X } from "lucide-react"
import {
  hasUnsplashApiKey,
  photoToThumbnailUrl,
  searchUnsplashPhotos,
  type UnsplashPhoto,
} from "@/lib/studio/unsplash"
import styles from "../../create-wizard/steps/steps.module.css"

export interface ThumbnailPickerProps {
  value: string
  onChange: (url: string) => void
}

export function ThumbnailPicker({ value, onChange }: ThumbnailPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const searchInputId = useId()
  const [unsplashOpen, setUnsplashOpen] = useState(false)
  const [query, setQuery] = useState("liderança")
  const [photos, setPhotos] = useState<UnsplashPhoto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [source, setSource] = useState<"api" | "curated" | null>(null)

  useEffect(() => {
    if (!unsplashOpen) return
    const controller = new AbortController()

    const timer = window.setTimeout(() => {
      setLoading(true)
      setError(null)
      void searchUnsplashPhotos(query, controller.signal)
        .then((result) => {
          setPhotos(result.photos)
          setSource(result.source)
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return
          setError("Não foi possível buscar no Unsplash.")
          setPhotos([])
        })
        .finally(() => setLoading(false))
    }, 280)

    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [unsplashOpen, query])

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result)
        setUnsplashOpen(false)
      }
    }
    reader.readAsDataURL(file)
  }

  function selectPhoto(photo: UnsplashPhoto) {
    onChange(photoToThumbnailUrl(photo))
    setUnsplashOpen(false)
  }

  const previewClass = [
    styles.thumbPreview,
    value ? "" : styles.thumbPreviewEmptyState,
    unsplashOpen ? styles.thumbPreviewActive : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className={styles.thumbPicker}>
      <div className={previewClass}>
        {value ? (
          <img src={value} alt="" className={styles.thumbPreviewImg} />
        ) : (
          <span className={styles.thumbPreviewEmpty}>
            <ImagePlus size={22} strokeWidth={1.75} aria-hidden />
            Sem thumbnail
          </span>
        )}

        <div className={styles.thumbHover}>
          <div className={styles.thumbHoverActions}>
            <button
              type="button"
              className={styles.thumbHoverPrimary}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={14} strokeWidth={2} aria-hidden />
              {value ? "Atualizar imagem" : "Enviar imagem"}
            </button>
            <button
              type="button"
              className={
                unsplashOpen ? styles.thumbHoverUnsplashActive : styles.thumbHoverUnsplash
              }
              aria-pressed={unsplashOpen}
              onClick={() => setUnsplashOpen((open) => !open)}
            >
              <Search size={14} strokeWidth={2} aria-hidden />
              Unsplash
            </button>
          </div>
          {value ? (
            <button
              type="button"
              className={styles.thumbHoverRemove}
              onClick={() => onChange("")}
            >
              Remover
            </button>
          ) : null}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className={styles.hiddenInput}
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />

      {unsplashOpen ? (
        <div className={styles.unsplashPanel} role="region" aria-label="Buscar no Unsplash">
          <label className={styles.fieldLabel} htmlFor={searchInputId}>
            Buscar foto
          </label>
          <input
            id={searchInputId}
            type="search"
            className={styles.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: liderança, equipe, aprendizado"
            autoComplete="off"
          />
          {!hasUnsplashApiKey() ? (
            <p className={styles.unsplashHint}>
              Catálogo demo · configure VITE_UNSPLASH_ACCESS_KEY para busca completa.
            </p>
          ) : source === "api" ? (
            <p className={styles.unsplashHint}>Fotos via Unsplash</p>
          ) : null}

          {loading ? <p className={styles.unsplashStatus}>Buscando…</p> : null}
          {error ? <p className={styles.unsplashError}>{error}</p> : null}

          {!loading && !error && photos.length === 0 ? (
            <p className={styles.unsplashStatus}>Nenhuma foto encontrada.</p>
          ) : null}

          <div className={styles.unsplashGrid} role="list">
            {photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                role="listitem"
                className={styles.unsplashTile}
                onClick={() => selectPhoto(photo)}
                title={`Foto de ${photo.user.name}`}
              >
                <img src={photo.urls.small} alt="" loading="lazy" />
                <span className={styles.unsplashCredit}>{photo.user.name}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className={styles.unsplashClose}
            onClick={() => setUnsplashOpen(false)}
          >
            <X size={14} strokeWidth={2} aria-hidden />
            Fechar Unsplash
          </button>
        </div>
      ) : null}
    </div>
  )
}
