import { useMemo, useState } from "react"
import { lightPresets, darkPresets, type ThemePreset } from "@/lib/theme-presets"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import { ThumbnailPicker } from "./ThumbnailPicker"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademyIdentityStepProps {
  name: string
  description: string
  status: AcademyDraft["status"]
  thumbnail: string
  themeId: string | null | undefined
  /** Badge de ranking no banner da academia (default: ligado). */
  showTopBadge: boolean
  /** Texto do badge (ex.: TOP 10). */
  topBadgeText: string
  onNameChange: (name: string) => void
  onDescriptionChange: (description: string) => void
  onStatusChange: (status: AcademyDraft["status"]) => void
  onThumbnailChange: (thumbnail: string) => void
  onThemeChange: (themeId: string | null) => void
  onShowTopBadgeChange: (show: boolean) => void
  onTopBadgeTextChange: (text: string) => void
}

type Mode = "light" | "dark"

const STATUS_OPTIONS: { value: AcademyDraft["status"]; label: string }[] = [
  { value: "draft", label: "Rascunho" },
  { value: "approval", label: "Em aprovação" },
  { value: "approved", label: "Aprovada" },
  { value: "published", label: "Publicada" },
  { value: "archived", label: "Arquivada" },
]

/** Modelos prontos pra preencher a descrição · `{name}` vira o nome da academia. */
const DESCRIPTION_TEMPLATES: { id: string; label: string; text: string }[] = [
  {
    id: "lideranca",
    label: "Liderança",
    text: "Desenvolva líderes preparados para inspirar equipes, tomar decisões e gerar resultados sustentáveis.",
  },
  {
    id: "onboarding",
    label: "Onboarding",
    text: "Acelere a integração de novos colaboradores com cultura, processos e conteúdos essenciais dos primeiros dias.",
  },
  {
    id: "vendas",
    label: "Vendas",
    text: "Capacite o time comercial com técnicas práticas de negociação, relacionamento e alta performance em vendas.",
  },
  {
    id: "compliance",
    label: "Compliance",
    text: "Garanta conformidade e ética com treinamentos claros sobre políticas, riscos e boas práticas da organização.",
  },
  {
    id: "tech",
    label: "Tech & inovação",
    text: "Domine ferramentas digitais, inovação e transformação para acelerar a evolução do seu time.",
  },
  {
    id: "cultura",
    label: "Cultura",
    text: "Fortaleça cultura, engajamento e pertencimento com jornadas de aprendizagem alinhadas aos valores da empresa.",
  },
  {
    id: "custom",
    label: "Com nome",
    text: "{name}: conteúdos e trilhas selecionados para desenvolver competências e gerar impacto no dia a dia.",
  },
]

export function AcademyIdentityStep({
  name,
  description,
  status,
  thumbnail,
  themeId,
  showTopBadge,
  topBadgeText,
  onNameChange,
  onDescriptionChange,
  onStatusChange,
  onThumbnailChange,
  onThemeChange,
  onShowTopBadgeChange,
  onTopBadgeTextChange,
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
        <p className={styles.descTemplateHint}>Escolha um modelo e ajuste o texto depois.</p>
        <div className={styles.descTemplateList} role="list" aria-label="Modelos de descrição">
          {DESCRIPTION_TEMPLATES.map((tpl) => {
            const resolved = tpl.text.replace(
              /\{name\}/g,
              name.trim() || "Esta academia",
            )
            const active = description.trim() === resolved.trim()
            return (
              <button
                key={tpl.id}
                type="button"
                role="listitem"
                className={
                  active ? styles.descTemplateChipActive : styles.descTemplateChip
                }
                onClick={() => onDescriptionChange(resolved)}
                title={resolved}
              >
                {tpl.label}
              </button>
            )
          })}
        </div>
        <textarea
          id="acad-desc"
          className={styles.descTextarea}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
          placeholder="Uma ou duas frases sobre o foco desta academia"
          rows={3}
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
        <p className={styles.fieldLabel} style={{ marginTop: 10 }}>
          Thumbnail
        </p>
        <ThumbnailPicker value={thumbnail} onChange={onThumbnailChange} />

        <div className={styles.toggleRow}>
          <div className={styles.toggleCopy}>
            <span className={styles.toggleTitle}>Badge de ranking</span>
            <span className={styles.toggleDesc}>
              Destaque no banner da prévia. Edite o texto (ex.: TOP 10).
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showTopBadge}
            aria-label="Ativar badge de ranking na academia"
            className={showTopBadge ? styles.switchOn : styles.switchOff}
            onClick={() => onShowTopBadgeChange(!showTopBadge)}
          >
            <span className={styles.switchThumb} />
          </button>
        </div>
        {showTopBadge ? (
          <>
            <label className={styles.fieldLabel} htmlFor="acad-badge-text" style={{ marginTop: 10 }}>
              Texto do badge
            </label>
            <input
              id="acad-badge-text"
              className={styles.fontSelect}
              value={topBadgeText}
              onChange={(e) => onTopBadgeTextChange(e.target.value)}
              placeholder="TOP 10"
              maxLength={24}
            />
          </>
        ) : null}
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
