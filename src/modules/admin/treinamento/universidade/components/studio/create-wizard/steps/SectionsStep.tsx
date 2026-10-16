import { useMemo } from "react"
import { LANDING_SECTIONS, type LandingSectionInfo } from "@/lib/studio/landing-sections"
import type { PageConfig } from "@/lib/studio/studio-types"
import styles from "./steps.module.css"

export interface SectionsStepProps {
  landing: NonNullable<PageConfig["landing"]> | undefined
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  /** Localiza a seção na preview (scroll + piscar). */
  onLocateSection?: (sectionId: string) => void
}

function isPinned(section: LandingSectionInfo): boolean {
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

export function SectionsStep({
  landing,
  onVisibilityChange,
  onSectionOrderChange,
  onLocateSection,
}: SectionsStepProps) {
  const visibility = landing?.sectionVisibility
  const order = landing?.sectionOrder

  const orderedVisible = useMemo(() => {
    const byId = new Map(LANDING_SECTIONS.map((s) => [s.id, s]))
    const baseOrder =
      order && order.length > 0
        ? [...order]
        : LANDING_SECTIONS.map((s) => s.id)

    // pinned first, then remaining in order, then any missing from catalog
    const pinnedIds = LANDING_SECTIONS.filter(isPinned).map((s) => s.id)
    const rest = baseOrder.filter((id) => !pinnedIds.includes(id))
    const missing = LANDING_SECTIONS.map((s) => s.id).filter(
      (id) => !pinnedIds.includes(id) && !rest.includes(id),
    )
    const full = [...pinnedIds, ...rest, ...missing]

    return full
      .map((id) => byId.get(id))
      .filter((s): s is LandingSectionInfo => Boolean(s))
      .filter((s) => isVisible(s.id, visibility, isPinned(s)))
  }, [order, visibility])

  const hidden = useMemo(
    () =>
      LANDING_SECTIONS.filter(
        (s) => !isPinned(s) && !isVisible(s.id, visibility, false),
      ),
    [visibility],
  )

  function move(id: string, direction: "up" | "down") {
    if (LANDING_SECTIONS.find((s) => s.id === id)?.pinned) return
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
    if (LANDING_SECTIONS.find((s) => s.id === id)?.pinned) return
    onVisibilityChange({ ...(visibility ?? {}), [id]: false })
  }

  function show(id: string) {
    const next = { ...(visibility ?? {}) }
    delete next[id]
    onVisibilityChange(next)
  }

  return (
    <div>
      <p className={styles.hint}>
        Clique numa seção para vê-la na prévia. Use as setas para reordenar ou oculte o que não entra na composição.
      </p>

      <div className={styles.sectionsPanel}>
        <p className={styles.sectionsHeading}>Na página ({orderedVisible.length})</p>
        <ul className={styles.sectionsList}>
          {orderedVisible.map((section, index) => {
            const pinned = isPinned(section)
            const firstMovable = orderedVisible.findIndex((s) => !isPinned(s))
            const canUp = !pinned && index > firstMovable
            const canDown = !pinned && index < orderedVisible.length - 1
            return (
              <li key={section.id} className={styles.sectionRow}>
                <button
                  type="button"
                  className={styles.sectionLocate}
                  onClick={() => onLocateSection?.(section.id)}
                >
                  <span className={styles.sectionLabel}>{section.label}</span>
                  <span className={styles.sectionDesc}>{section.description}</span>
                </button>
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
