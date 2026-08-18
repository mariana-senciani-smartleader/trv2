import type { ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import styles from "./SectionCopyEditor.module.css"

export interface SectionCopyExtraField {
  key: string
  label: string
  value: string
  hidden: boolean
  onChange: (value: string) => void
  onHiddenChange: (hidden: boolean) => void
}

export interface SectionCopyEditorProps {
  sectionLabel: string
  titleLabel?: string
  subtitleLabel?: string
  title: string
  subtitle: string
  titleHidden: boolean
  subtitleHidden: boolean
  onTitleChange: (value: string) => void
  onSubtitleChange: (value: string) => void
  onTitleHiddenChange: (hidden: boolean) => void
  onSubtitleHiddenChange: (hidden: boolean) => void
  showTitleFields?: boolean
  extras?: SectionCopyExtraField[]
  hint?: string
  children?: ReactNode
}

/**
 * Painel contextual do rail · edita título/subtítulo do bloco selecionado
 * e permite ocultar cada campo na prévia.
 */
export function SectionCopyEditor({
  sectionLabel,
  titleLabel = "Título",
  subtitleLabel = "Subtítulo",
  title,
  subtitle,
  titleHidden,
  subtitleHidden,
  onTitleChange,
  onSubtitleChange,
  onTitleHiddenChange,
  onSubtitleHiddenChange,
  showTitleFields = true,
  extras,
  hint,
  children,
}: SectionCopyEditorProps) {
  return (
    <div className={styles.root}>
      <p className={styles.kicker}>Bloco</p>
      <p className={styles.heading}>{sectionLabel}</p>
      {hint ? <p className={styles.hint}>{hint}</p> : null}

      {showTitleFields ? (
        <>
          <div className={styles.field}>
            <div className={styles.fieldHead}>
              <span className={styles.fieldLabel}>{titleLabel}</span>
              <button
                type="button"
                className={styles.hideBtn}
                onClick={() => onTitleHiddenChange(!titleHidden)}
                aria-pressed={titleHidden}
                aria-label={titleHidden ? `Mostrar ${titleLabel}` : `Ocultar ${titleLabel}`}
              >
                {titleHidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
                {titleHidden ? "Oculto" : "Ocultar"}
              </button>
            </div>
            <input
              id="section-copy-title"
              type="text"
              className={styles.control}
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              disabled={titleHidden}
              aria-label={titleLabel}
            />
          </div>

          <div className={styles.field}>
            <div className={styles.fieldHead}>
              <span className={styles.fieldLabel}>{subtitleLabel}</span>
              <button
                type="button"
                className={styles.hideBtn}
                onClick={() => onSubtitleHiddenChange(!subtitleHidden)}
                aria-pressed={subtitleHidden}
                aria-label={
                  subtitleHidden ? `Mostrar ${subtitleLabel}` : `Ocultar ${subtitleLabel}`
                }
              >
                {subtitleHidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
                {subtitleHidden ? "Oculto" : "Ocultar"}
              </button>
            </div>
            <textarea
              id="section-copy-subtitle"
              className={styles.textarea}
              value={subtitle}
              onChange={(e) => onSubtitleChange(e.target.value)}
              disabled={subtitleHidden}
              rows={3}
              aria-label={subtitleLabel}
            />
          </div>
        </>
      ) : null}

      {extras?.map((extra) => (
        <div key={extra.key} className={styles.field}>
          <div className={styles.fieldHead}>
            <span className={styles.fieldLabel}>{extra.label}</span>
            <button
              type="button"
              className={styles.hideBtn}
              onClick={() => extra.onHiddenChange(!extra.hidden)}
              aria-pressed={extra.hidden}
              aria-label={
                extra.hidden ? `Mostrar ${extra.label}` : `Ocultar ${extra.label}`
              }
            >
              {extra.hidden ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
              {extra.hidden ? "Oculto" : "Ocultar"}
            </button>
          </div>
          <input
            id={`section-copy-${extra.key}`}
            type="text"
            className={styles.control}
            value={extra.value}
            onChange={(e) => extra.onChange(e.target.value)}
            disabled={extra.hidden}
            aria-label={extra.label}
          />
        </div>
      ))}

      {children}
    </div>
  )
}
