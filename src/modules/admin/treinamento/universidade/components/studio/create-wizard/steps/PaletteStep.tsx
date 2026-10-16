import { useMemo, useRef, useState } from "react"
import { FONT_OPTIONS } from "@smartleader/ui"
import { lightPresets, darkPresets, type ThemePreset } from "@/lib/theme-presets"
import {
  DEFAULT_CUSTOMIZER,
  type LandingCustomizerState,
} from "@/lib/landing-customizer"
import styles from "./steps.module.css"

export interface PaletteStepProps {
  themeId: string | null | undefined
  onThemeChange: (themeId: string | null) => void
  logoUrl?: string | null
  onLogoChange: (url: string | null) => void
  customizer?: LandingCustomizerState
  onCustomizerChange: (patch: Partial<LandingCustomizerState>) => void
}

type Mode = "light" | "dark"

export function PaletteStep({
  themeId,
  onThemeChange,
  logoUrl,
  onLogoChange,
  customizer,
  onCustomizerChange,
}: PaletteStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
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

  const previewOnDark = Boolean(
    themeId && darkPresets.some((t) => t.id === themeId),
  )

  const customFont = customizer?.customFont ?? ""
  const customRadius = customizer?.customRadius ?? DEFAULT_CUSTOMIZER.customRadius

  function handleLogoFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") onLogoChange(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <p className={styles.hint}>
        Logo, paleta, fonte e cantos. A one-page à direita muda na hora.
      </p>

      <div className={styles.logoPanel}>
        <p className={styles.logoHeading}>Logo no hero</p>
        <div className={styles.logoRow}>
          <div
            className={[
              styles.logoPreview,
              previewOnDark ? styles.logoPreviewDark : styles.logoPreviewLight,
            ].join(" ")}
            aria-hidden
          >
            {logoUrl ? (
              <img src={logoUrl} alt="" className={styles.logoImg} />
            ) : (
              <span className={styles.logoBrand}>
                <img
                  src="/images/icon-logo.png"
                  alt=""
                  width={26}
                  height={26}
                  className={styles.logoBrandIcon}
                />
                <span className={styles.logoBrandText}>Smartleader</span>
              </span>
            )}
          </div>
          <div className={styles.logoActions}>
            <button
              type="button"
              className={styles.logoUpload}
              onClick={() => fileInputRef.current?.click()}
            >
              {logoUrl ? "Trocar logo" : "Enviar logo"}
            </button>
            {logoUrl ? (
              <button
                type="button"
                className={styles.logoReset}
                onClick={() => onLogoChange(null)}
              >
                Usar padrão
              </button>
            ) : null}
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className={styles.hiddenInput}
          onChange={(e) => {
            handleLogoFile(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </div>

      <p className={styles.logoHeading}>Paleta de cores</p>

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

      {themeId ? (
        <button type="button" className={styles.clearTheme} onClick={() => onThemeChange(null)}>
          Remover tema (voltar ao padrão)
        </button>
      ) : null}

      <div className={styles.typePanel}>
        <p className={styles.logoHeading}>Tipografia</p>
        <label className={styles.fieldLabel} htmlFor="wizard-font">
          Fonte da página
        </label>
        <select
          id="wizard-font"
          className={styles.fontSelect}
          value={customFont || "Inter"}
          onChange={(e) => {
            const value = e.target.value
            onCustomizerChange({ customFont: value === "Inter" ? "" : value })
          }}
          style={
            customFont
              ? { fontFamily: `"${customFont}", sans-serif` }
              : undefined
          }
        >
          {FONT_OPTIONS.map((font) => (
            <option
              key={font.value}
              value={font.value}
              style={{ fontFamily: `"${font.value}", sans-serif` }}
            >
              {font.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.typePanel}>
        <p className={styles.logoHeading}>Cantos / bordas</p>
        <div className={styles.radiusRow}>
          <div
            className={styles.radiusSample}
            style={{ borderRadius: "2px" }}
            aria-hidden
          />
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={customRadius}
            onChange={(e) =>
              onCustomizerChange({ customRadius: Number(e.target.value) })
            }
            className={styles.radiusRange}
            aria-label="Arredondamento dos cantos"
          />
          <div
            className={styles.radiusSample}
            style={{ borderRadius: "18px" }}
            aria-hidden
          />
        </div>
        <div className={styles.radiusLabels}>
          <span>Reto</span>
          <span>{customRadius.toFixed(2)} rem</span>
          <span>Redondo</span>
        </div>
        <div
          className={styles.radiusPreviewCard}
          style={{ borderRadius: `${customRadius}rem` }}
          aria-hidden
        >
          Prévia do canto
        </div>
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
