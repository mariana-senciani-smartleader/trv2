import { useMemo, useState } from "react"
import { darkPresets, lightPresets, type ThemePreset } from "@/lib/theme-presets"
import styles from "./StudioThemePicker.module.css"

export interface StudioThemePickerProps {
  themeId: string | null | undefined
  onThemeChange: (themeId: string | null) => void
}

type PaletteMode = "light" | "dark"

/** Paleta atual primeiro; catálogo de temas disponível sob demanda. */
export function StudioThemePicker({
  themeId,
  onThemeChange,
}: StudioThemePickerProps) {
  const [mode, setMode] = useState<PaletteMode>(() =>
    themeId && darkPresets.some((t) => t.id === themeId) ? "dark" : "light",
  )
  const [query, setQuery] = useState("")

  const presets = mode === "light" ? lightPresets : darkPresets
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return presets
    return presets.filter((t) => t.name.toLowerCase().includes(q))
  }, [presets, query])

  const currentTheme = [...lightPresets, ...darkPresets].find((t) => t.id === themeId)

  return (
    <details className={styles.root}>
      <summary className={styles.headingRow}>
        <span className={styles.heading}>Paleta</span>
        <span className={styles.status}>
          {currentTheme ? currentTheme.name : "Padrão da página"}
        </span>
      </summary>
      <div className={styles.options}>

      <div className={styles.modeToggle} role="tablist" aria-label="Modo da paleta">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "light"}
          className={[styles.modeBtn, mode === "light" ? styles.modeBtnActive : ""]
            .filter(Boolean)
            .join(" ")}
          onClick={() => setMode("light")}
        >
          Claro ({lightPresets.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "dark"}
          className={[styles.modeBtn, mode === "dark" ? styles.modeBtnActive : ""]
            .filter(Boolean)
            .join(" ")}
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

      {themeId ? (
        <button
          type="button"
          className={styles.clearTheme}
          onClick={() => onThemeChange(null)}
        >
          Remover tema (voltar ao padrão)
        </button>
      ) : null}
      </div>
    </details>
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
      className={[styles.themeRow, selected ? styles.themeRowSelected : ""]
        .filter(Boolean)
        .join(" ")}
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
