import { useRef } from "react"
import { FONT_OPTIONS, Input } from "@smartleader/ui"
import {
  DEFAULT_CUSTOMIZER,
  type LandingCustomizerState,
} from "@/lib/landing-customizer"
import type { PageConfig } from "@/lib/studio/studio-types"
import { StudioThemePicker } from "./StudioThemePicker"
import { HeroBackgroundPicker } from "./HeroBackgroundPicker"
import styles from "./UniversityIdentityPanel.module.css"

export const DEFAULT_UNIVERSITY_HERO_TITLE = "Universidade Corporativa"
export const DEFAULT_UNIVERSITY_HERO_SUBTITLE =
  "Acesse todas as academias de desenvolvimento e capacitação da organização. Escolha a sua trilha e comece a transformar sua carreira."
export const DEFAULT_UNIVERSITY_HERO_BACKGROUND = "/images/university-hero-person.png"

export interface UniversityIdentityPanelProps {
  config: PageConfig
  onUpdate: (config: PageConfig) => void
  appearanceOnly?: boolean
}

/**
 * Identidade visual da universidade (pós-wizard) · flat, sem collapse.
 * Espelha o PaletteStep: logo, textos do hero, tema, tipografia e cantos.
 */
export function UniversityIdentityPanel({
  config,
  onUpdate,
  appearanceOnly = false,
}: UniversityIdentityPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const landing = config.landing ?? {}
  const customizer = landing.customizer ?? {}
  const logoUrl = landing.customLogoUrl ?? null
  const customFont = customizer.customFont ?? ""
  const customRadius = customizer.customRadius ?? DEFAULT_CUSTOMIZER.customRadius
  const heroTitle = landing.heroTitle ?? DEFAULT_UNIVERSITY_HERO_TITLE
  const heroSubtitle = landing.heroSubtitle ?? DEFAULT_UNIVERSITY_HERO_SUBTITLE

  function setLanding(patch: Partial<NonNullable<PageConfig["landing"]>>) {
    onUpdate({ ...config, landing: { ...landing, ...patch } })
  }

  function setCustomizer(patch: Partial<LandingCustomizerState>) {
    setLanding({ customizer: { ...customizer, ...patch } })
  }

  function handleLogoFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLanding({ customLogoUrl: reader.result })
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className={styles.root}>
      {!appearanceOnly && <>
      <p className={styles.hint}>
        Logo, fundo, textos, paleta, fonte e cantos. A one-page à direita muda na hora.
      </p>

      <div className={styles.block}>
        <p className={styles.heading}>Logo no hero</p>
        <div className={styles.logoRow}>
          <div
            className={[
              styles.logoPreview,
              logoUrl ? styles.logoPreviewCustom : styles.logoPreviewDefault,
            ].join(" ")}
            aria-label={
              logoUrl ? "Logo personalizado aplicado" : "Logo padrão Smartleader"
            }
          >
            {logoUrl ? (
              <img src={logoUrl} alt="" className={styles.logoImg} />
            ) : (
              <span className={styles.logoBrand}>
                <img
                  src="/images/icon-logo.png"
                  alt=""
                  width={22}
                  height={22}
                  className={styles.logoBrandIcon}
                />
                <span className={styles.logoBrandText}>Smartleader</span>
              </span>
            )}
          </div>
          <div className={styles.logoActions}>
            <button
              type="button"
              className={styles.logoBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              {logoUrl ? "Trocar logo" : "Enviar logo"}
            </button>
            {logoUrl ? (
              <button
                type="button"
                className={styles.logoBtnGhost}
                onClick={() => setLanding({ customLogoUrl: null })}
              >
                Usar padrão
              </button>
            ) : (
              <span className={styles.logoStatus}>Aplicado na página</span>
            )}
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

      <HeroBackgroundPicker
        value={landing.heroBackgroundImage}
        defaultSrc={DEFAULT_UNIVERSITY_HERO_BACKGROUND}
        onChange={(next) => setLanding({ heroBackgroundImage: next ?? undefined })}
      />

      <div className={styles.block}>
        <p className={styles.heading}>Textos do hero</p>
        <Input
          id="univ-hero-title"
          label="Título"
          value={heroTitle}
          onChange={(e) => setLanding({ heroTitle: e.target.value })}
          placeholder={DEFAULT_UNIVERSITY_HERO_TITLE}
        />
        <div>
          <label className={styles.fieldLabel} htmlFor="univ-hero-subtitle">
            Subtítulo
          </label>
          <textarea
            id="univ-hero-subtitle"
            className={styles.textarea}
            value={heroSubtitle}
            onChange={(e) => setLanding({ heroSubtitle: e.target.value })}
            placeholder={DEFAULT_UNIVERSITY_HERO_SUBTITLE}
            rows={3}
          />
        </div>
      </div>

      </>}
      <StudioThemePicker
        themeId={config.themeId}
        onThemeChange={(themeId) => onUpdate({ ...config, themeId })}
      />

      <div className={styles.block}>
        <p className={styles.heading}>Tipografia</p>
        <label className={styles.fieldLabel} htmlFor="univ-font">
          Fonte da página
        </label>
        <select
          id="univ-font"
          className={styles.select}
          value={customFont || "Inter"}
          onChange={(e) => {
            const value = e.target.value
            setCustomizer({ customFont: value === "Inter" ? "" : value })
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

      <div className={styles.block}>
        <p className={styles.heading}>Cantos / bordas</p>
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
              setCustomizer({ customRadius: Number(e.target.value) })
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
          className={styles.radiusPreview}
          style={{ borderRadius: `${customRadius}rem` }}
          aria-hidden
        >
          Prévia do canto
        </div>
      </div>
    </div>
  )
}
