import { useRef } from "react"
import { ImagePlus, RotateCcw } from 'lucide-react'
import styles from "./HeroBackgroundPicker.module.css"

export interface HeroBackgroundPickerProps {
  /** URL customizada (data URL ou path). Vazio/null = usa o padrão. */
  value?: string | null
  /** Imagem padrão exibida quando não há override. */
  defaultSrc: string
  onChange: (next: string | null) => void
  label?: string
  hint?: string
  compact?: boolean
}

/**
 * Upload / trocar / restaurar fundo do hero · rail do Studio (univ + academia).
 */
export function HeroBackgroundPicker({
  value,
  defaultSrc,
  onChange,
  label = "Fundo do hero",
  hint = "Imagem de capa do banner. A prévia à direita atualiza na hora.",
  compact = false,
}: HeroBackgroundPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const custom = typeof value === "string" && value.length > 0 ? value : null
  const previewSrc = custom ?? defaultSrc

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className={compact ? styles.compact : styles.root}>
      {compact ? <>
        <span className={styles.compactLabel}>{label}</span>
        <button type="button" className={styles.compactUpload} onClick={() => fileInputRef.current?.click()} aria-label={`Trocar ${label.toLowerCase()}`} title={hint}>
          <img src={previewSrc} alt="" /><span>Escolher...</span><ImagePlus size={14} aria-hidden />
        </button>
        {custom && <button type="button" className={styles.compactReset} onClick={() => onChange(null)} aria-label={`Restaurar ${label.toLowerCase()}`}><RotateCcw size={14} /></button>}
      </> : <>
      <p className={styles.heading}>{label}</p>
      {hint ? <p className={styles.hint}>{hint}</p> : null}

      <div className={styles.preview}>
        <img src={previewSrc} alt="" className={styles.previewImg} />
        <span className={styles.badge}>{custom ? "Personalizado" : "Padrão"}</span>
        <div className={styles.overlay}>
          <button
            type="button"
            className={styles.btnPill}
            onClick={() => fileInputRef.current?.click()}
          >
            {custom ? "Trocar imagem" : "Enviar imagem"}
          </button>
        </div>
      </div>

      {custom ? (
        <button
          type="button"
          className={styles.btnGhost}
          onClick={() => onChange(null)}
        >
          Remover · usar padrão
        </button>
      ) : null}
      </>}

      <input
        ref={fileInputRef}
        type="file"
        name={label}
        aria-label={label}
        accept="image/png,image/jpeg,image/webp,image/gif"
        className={styles.hiddenInput}
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ""
        }}
      />
    </div>
  )
}
