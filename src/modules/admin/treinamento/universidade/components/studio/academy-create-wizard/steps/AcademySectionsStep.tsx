import { useMemo } from "react"
import {
  ACADEMY_SECTIONS,
  getAcademySectionCopy,
  type AcademySectionInfo,
} from "@/lib/studio/academy-sections"
import type { PageConfig } from "@/lib/studio/studio-types"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademySectionsStepProps {
  academyContent: NonNullable<PageConfig["academyContent"]> | undefined
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  onTextOverridesChange: (next: Record<string, string>) => void
  onLocateSection?: (sectionId: string) => void
  /** Fallback do título do banner quando ainda não há override/hero.title. */
  academyName?: string
}

function isPinned(section: AcademySectionInfo): boolean {
  return section.pinned === true
}

function isVisible(
  id: string,
  visibility: Record<string, boolean> | undefined,
  pinned: boolean,
): boolean {
  if (pinned) return true
  return visibility?.[id] !== false
}

function resolveField(
  overrides: Record<string, string> | undefined,
  key: string,
  fallback: string,
): string {
  const value = overrides?.[key]
  return typeof value === "string" ? value : fallback
}

export function AcademySectionsStep({
  academyContent,
  onVisibilityChange,
  onSectionOrderChange,
  onTextOverridesChange,
  onLocateSection,
  academyName,
}: AcademySectionsStepProps) {
  const visibility = academyContent?.sectionVisibility
  const order = academyContent?.sectionOrder
  const overrides = academyContent?.textOverrides

  const orderedVisible = useMemo(() => {
    const byId = new Map(ACADEMY_SECTIONS.map((s) => [s.id, s]))
    const baseOrder =
      order && order.length > 0 ? [...order] : ACADEMY_SECTIONS.map((s) => s.id)
    const pinnedIds = ACADEMY_SECTIONS.filter(isPinned).map((s) => s.id)
    const rest = baseOrder.filter((id) => !pinnedIds.includes(id))
    const missing = ACADEMY_SECTIONS.map((s) => s.id).filter(
      (id) => !pinnedIds.includes(id) && !rest.includes(id),
    )
    const full = [...pinnedIds, ...rest, ...missing]
    return full
      .map((id) => byId.get(id))
      .filter((s): s is AcademySectionInfo => Boolean(s))
      .filter((s) => isVisible(s.id, visibility, isPinned(s)))
  }, [order, visibility])

  const hidden = useMemo(
    () =>
      ACADEMY_SECTIONS.filter(
        (s) => !isPinned(s) && !isVisible(s.id, visibility, false),
      ),
    [visibility],
  )

  function move(id: string, direction: "up" | "down") {
    if (ACADEMY_SECTIONS.find((s) => s.id === id)?.pinned) return
    const ids = orderedVisible.map((s) => s.id)
    const index = ids.indexOf(id)
    if (index < 0) return
    const firstMovable = orderedVisible.findIndex((s) => !isPinned(s))
    const target = direction === "up" ? index - 1 : index + 1
    if (target < firstMovable || target >= ids.length) return
    if (isPinned(orderedVisible[target]!)) return
    const next = [...ids]
    ;[next[index], next[target]] = [next[target]!, next[index]!]
    onSectionOrderChange(next)
  }

  function hide(id: string) {
    if (ACADEMY_SECTIONS.find((s) => s.id === id)?.pinned) return
    onVisibilityChange({ ...(visibility ?? {}), [id]: false })
  }

  function show(id: string) {
    const next = { ...(visibility ?? {}) }
    delete next[id]
    onVisibilityChange(next)
  }

  function setOverride(key: string, value: string) {
    const next = { ...(overrides ?? {}) }
    if (!value.trim()) {
      delete next[key]
    } else {
      next[key] = value
    }
    onTextOverridesChange(next)
  }

  function fieldDefaults(section: AcademySectionInfo) {
    const copy = getAcademySectionCopy(section.id)
    if (!copy) return null
    const heroFallbackTitle =
      academyContent?.hero?.title?.trim() ||
      academyName?.trim() ||
      copy.defaultTitle
    const heroFallbackSubtitle =
      academyContent?.hero?.description?.trim() || copy.defaultSubtitle
    const defaultTitle =
      section.id === "hero" ? heroFallbackTitle : copy.defaultTitle
    const defaultSubtitle =
      section.id === "hero" ? heroFallbackSubtitle : copy.defaultSubtitle
    return {
      copy,
      title: resolveField(overrides, copy.titleKey, defaultTitle),
      subtitle: resolveField(overrides, copy.subtitleKey, defaultSubtitle),
    }
  }

  return (
    <div>
      <p className={styles.hint}>
        Edite o título e o subtítulo de cada seção — a prévia atualiza na hora.
        Clique na seção (fora dos campos) para localizá-la na prévia.
      </p>

      <div className={styles.sectionsPanel}>
        <p className={styles.sectionsHeading}>Na página ({orderedVisible.length})</p>
        <ul className={styles.sectionsList}>
          {orderedVisible.map((section, index) => {
            const pinned = isPinned(section)
            const firstMovable = orderedVisible.findIndex((s) => !isPinned(s))
            const canUp = !pinned && index > firstMovable
            const canDown = !pinned && index < orderedVisible.length - 1
            const fields = fieldDefaults(section)
            return (
              <li key={section.id} className={styles.sectionRow}>
                {fields ? (
                  <div
                    className={styles.sectionFields}
                    onClick={() => onLocateSection?.(section.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        onLocateSection?.(section.id)
                      }
                    }}
                    role="group"
                    aria-label={`Seção ${section.label}`}
                  >
                    <input
                      type="text"
                      className={styles.sectionTitleInput}
                      value={fields.title}
                      aria-label={`Título de ${section.label}`}
                      onClick={(e) => e.stopPropagation()}
                      onFocus={() => onLocateSection?.(section.id)}
                      onChange={(e) =>
                        setOverride(fields.copy.titleKey, e.target.value)
                      }
                    />
                    <input
                      type="text"
                      className={styles.sectionDescInput}
                      value={fields.subtitle}
                      aria-label={`Subtítulo de ${section.label}`}
                      onClick={(e) => e.stopPropagation()}
                      onFocus={() => onLocateSection?.(section.id)}
                      onChange={(e) =>
                        setOverride(fields.copy.subtitleKey, e.target.value)
                      }
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    className={styles.sectionLocate}
                    onClick={() => onLocateSection?.(section.id)}
                  >
                    <span className={styles.sectionLabel}>{section.label}</span>
                    <span className={styles.sectionDesc}>{section.description}</span>
                  </button>
                )}
                {pinned ? (
                  <span className={styles.pinnedBadge}>Fixo</span>
                ) : (
                  <div className={styles.sectionActions}>
                    <button
                      type="button"
                      className={styles.iconAction}
                      aria-label={`Mover ${section.label} para cima`}
                      disabled={!canUp}
                      onClick={() => move(section.id, "up")}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className={styles.iconAction}
                      aria-label={`Mover ${section.label} para baixo`}
                      disabled={!canDown}
                      onClick={() => move(section.id, "down")}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={styles.iconAction}
                      aria-label={`Ocultar ${section.label}`}
                      onClick={() => hide(section.id)}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        {hidden.length > 0 ? (
          <>
            <p className={styles.sectionsHeading}>Ocultas ({hidden.length})</p>
            <ul className={styles.sectionsList}>
              {hidden.map((section) => (
                <li key={section.id} className={styles.sectionRowMuted}>
                  <div className={styles.sectionCopy}>
                    <span className={styles.sectionLabel}>{section.label}</span>
                    <span className={styles.sectionDesc}>{section.description}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.addBack}
                    onClick={() => show(section.id)}
                  >
                    Adicionar
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  )
}
