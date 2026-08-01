import { useMemo, useState } from "react"
import { lightPresets, darkPresets, type ThemePreset } from "@/lib/theme-presets"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademyIdentityStepProps {
  name: string
  description: string
  status: AcademyDraft["status"]
  thumbnail: string
  themeId: string | null | undefined
  /** Badge TOP 10 no banner da academia (default: ligado). */
  showTopBadge: boolean
  onNameChange: (name: string) => void
  onDescriptionChange: (description: string) => void
  onStatusChange: (status: AcademyDraft["status"]) => void
  onThumbnailChange: (thumbnail: string) => void
  onThemeChange: (themeId: string | null) => void
  onShowTopBadgeChange: (show: boolean) => void
}

type Mode = "light" | "dark"

const STATUS_OPTIONS: { value: AcademyDraft["status"]; label: string }[] = [
  { value: "draft", label: "Rascunho" },
  { value: "approval", label: "Em aprovação" },
  { value: "approved", label: "Aprovada" },
  { value: "published", label: "Publicada" },
  { value: "archived", label: "Arquivada" },
]

export function AcademyIdentityStep({
  name,
  description,
  status,
  thumbnail,
  themeId,
  showTopBadge,
  onNameChange,
  onDescriptionChange,
  onStatusChange,
  onThumbnailChange,
  onThemeChange,
  onShowTopBadgeChange,
}: AcademyIdentityStepProps) {
  const [mode, setMode] = useState<Mode>(() =>
    themeId && darkPresets.some((t) => t.id === themeId) ? "dark" : "light",
  )
  const [query, setQuery] = useState("")

  const presets = mode === "light" ? lightPresets : darkPresets
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return presets
    return presets.filter((t) => t.name.toLowerCase().includes(q))
  }, [presets, query])

  return (
    <div>
      <p className={styles.hint}>
        Defina a identidade da academia. A prévia à direita usa o nome e o tema na hora.
      </p>

      <div className={styles.typePanel}>
        <p className={styles.logoHeading}>Dados</p>
        <label className={styles.fieldLabel} htmlFor="acad-name">
          Nome
        </label>
        <input
          id="acad-name"
          className={styles.fontSelect}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Ex.: Academia de Liderança"
        />
        <label className={styles.fieldLabel} htmlFor="acad-desc" style={{ marginTop: 10 }}>
          Descrição
        </label>
        <input
          id="acad-desc"
          className={styles.fontSelect}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Uma linha sobre o foco desta academia"
        />
        <label className={styles.fieldLabel} htmlFor="acad-status" style={{ marginTop: 10 }}>
          Status
        </label>
        <select
          id="acad-status"
          className={styles.fontSelect}
          value={status}
          onChange={(e) => onStatusChange(e.target.value as AcademyDraft["status"])}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label className={styles.fieldLabel} htmlFor="acad-thumb" style={{ marginTop: 10 }}>
          Thumbnail (URL)
        </label>
        <input
          id="acad-thumb"
          className={styles.fontSelect}
          value={thumbnail}
          onChange={(e) => onThumbnailChange(e.target.value)}
          placeholder="https://..."
        />

        <div className={styles.toggleRow}>
          <div className={styles.toggleCopy}>
            <span className={styles.toggleTitle}>Badge TOP 10</span>
            <span className={styles.toggleDesc}>
              Destaca a academia como TOP 10 no banner da prévia.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showTopBadge}
            aria-label="Ativar badge TOP 10 na academia"
            className={showTopBadge ? styles.switchOn : styles.switchOff}
            onClick={() => onShowTopBadgeChange(!showTopBadge)}
          >
            <span className={styles.switchThumb} />
          </button>
        </div>
      </div>

      <p className={styles.logoHeading} style={{ marginTop: 16 }}>
        Paleta de cores
      </p>

      <div className={styles.modeToggle} role="tablist" aria-label="Modo da paleta">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "light"}
          className={[styles.modeBtn, mode === "light" ? styles.modeBtnActive : ""].filter(Boolean).join(" ")}
          onClick={() => setMode("light")}
        >
          Claro ({lightPresets.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "dark"}
          className={[styles.modeBtn, mode === "dark" ? styles.modeBtnActive : ""].filter(Boolean).join(" ")}
          onClick={() => setMode("dark")}
        >
          Escuro ({darkPresets.length})
        </button>
      </div>

      <input
        type="search"
        className={styles.search}
        placeholder="Buscar tema..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Buscar tema"
      />

      <div className={styles.themeList} role="radiogroup" aria-label="Paletas">
        {filtered.map((preset) => (
          <ThemeRow
            key={preset.id}
            preset={preset}
            selected={themeId === preset.id}
            onSelect={() => onThemeChange(preset.id)}
          />
        ))}
        {filtered.length === 0 ? (
          <p className={styles.empty}>Nenhum tema encontrado.</p>
        ) : null}
      </div>
    </div>
  )
}

function ThemeRow({
  preset,
  selected,
  onSelect,
}: {
  preset: ThemePreset
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={[styles.themeRow, selected ? styles.themeRowSelected : ""].filter(Boolean).join(" ")}
      onClick={onSelect}
    >
      <span className={styles.dots} aria-hidden>
        {preset.dots.map((color, i) => (
          <span key={i} className={styles.dot} style={{ background: color }} />
        ))}
      </span>
      <span className={styles.themeName}>{preset.name}</span>
    </button>
  )
}
