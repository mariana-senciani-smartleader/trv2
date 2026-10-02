import type { StudioTemplate } from "@/lib/studio/studio-templates"
import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import styles from "./steps.module.css"

export interface TemplateStepProps {
  label?: string
  templates: StudioTemplate[]
  selectedId: string
  onSelect: (id: string) => void
}

const TAG_TONES: Record<string, string> = {
  Recomendado: styles.cardTagBlue,
  Carreira: styles.cardTagAmber,
  Onboarding: styles.cardTagEmerald,
  Tech: styles.cardTagCyan,
  Engajamento: styles.cardTagRose,
  Acadêmico: styles.cardTagViolet,
  Completo: styles.cardTagOrange,
  Iniciante: styles.cardTagSlate,
  Padrão: styles.cardTagSlate,
  Cultura: styles.cardTagViolet,
  Moderno: styles.cardTagCyan,
}

const FALLBACK_TONES = [
  styles.cardTagBlue,
  styles.cardTagEmerald,
  styles.cardTagAmber,
  styles.cardTagViolet,
  styles.cardTagRose,
  styles.cardTagCyan,
  styles.cardTagOrange,
  styles.cardTagSlate,
]

function tagToneClass(tag: string): string {
  if (TAG_TONES[tag]) return TAG_TONES[tag]
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = (hash + tag.charCodeAt(i) * (i + 1)) % FALLBACK_TONES.length
  return FALLBACK_TONES[hash]!
}

function sectionStats(tpl: StudioTemplate): { active: number; total: number } | null {
  const ac = tpl.config.academyContent
  if (!ac) return null
  const visibility = ac.sectionVisibility ?? {}
  const total = ACADEMY_SECTIONS.length
  const active = ACADEMY_SECTIONS.filter((s) => {
    if (s.pinned) return true
    return visibility[s.id] !== false
  }).length
  return { active, total }
}

/** Wireframe distinto por template · essencial (enxuto) vs completa (denso). */
function LayoutPreview({ tpl }: { tpl: StudioTemplate }) {
  const stats = sectionStats(tpl)
  if (!stats) return null

  const isComplete = tpl.id === "tpl-acad-completa"
  const cover = tpl.thumbnail

  if (isComplete) {
    return (
      <span
        className={`${styles.cardLayoutPreview} ${styles.cardLayoutPreviewPurple}`}
        aria-hidden
      >
        <span
          className={styles.cardLayoutHeroPhoto}
          style={{ backgroundImage: cover ? `url(${cover})` : undefined }}
        />
        <span className={styles.cardLayoutTabs}>
          <span className={styles.cardLayoutTabOn} />
          <span className={styles.cardLayoutTab} />
          <span className={styles.cardLayoutTab} />
        </span>
        {/* Trilhas primeiro · espelha a sectionOrder da completa */}
        <span className={styles.cardLayoutFeatured} />
        <span className={styles.cardLayoutGrid}>
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className={styles.cardLayoutCarousel}>
          <span />
          <span className={styles.cardLayoutCarouselMain} />
          <span />
        </span>
        <span className={styles.cardLayoutRow}>
          <span />
          <span />
          <span />
          <span />
        </span>
        <span className={styles.cardLayoutMeta}>
          {stats.active}/{stats.total} seções · trilhas + grade + continue
        </span>
      </span>
    )
  }

  // Academia essencial · skeleton enxuto com blocos fantasma das seções ocultas
  return (
    <span className={styles.cardLayoutPreview} aria-hidden>
      <span
        className={styles.cardLayoutHeroPhoto}
        style={{ backgroundImage: cover ? `url(${cover})` : undefined }}
      />
      <span className={styles.cardLayoutTabs}>
        <span className={styles.cardLayoutTabOn} />
        <span className={styles.cardLayoutTab} />
      </span>
      <span className={styles.cardLayoutCarousel}>
        <span className={styles.cardLayoutCarouselMain} />
        <span />
      </span>
      <span className={styles.cardLayoutRow}>
        <span />
        <span />
        <span />
      </span>
      <span className={styles.cardLayoutFeatured} />
      <span className={styles.cardLayoutGhostRow} title="Oculto na essencial" />
      <span className={styles.cardLayoutGhostRow} title="Oculto na essencial" />
      <span className={styles.cardLayoutMeta}>
        {stats.active}/{stats.total} seções · layout enxuto
      </span>
    </span>
  )
}

export function TemplateStep({ templates, selectedId, onSelect, label = "Templates da universidade" }: TemplateStepProps) {
  return (
    <div role="radiogroup" aria-label={label} className={styles.grid}>
      {templates.map((tpl) => {
        const selected = selectedId === tpl.id
        const tag = tpl.tags?.[0]
        return (
          <button
            key={tpl.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={[styles.card, selected ? styles.cardSelected : ""].filter(Boolean).join(" ")}
            onClick={() => onSelect(tpl.id)}
          >
            <span className={styles.cardName}>{tpl.name}</span>
            <span className={styles.cardDesc}>{tpl.description}</span>
            <LayoutPreview tpl={tpl} />
            {tag ? (
              <span className={[styles.cardTag, tagToneClass(tag)].join(" ")}>{tag}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
