import { useCallback, useEffect, useMemo, useRef } from "react"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"
import type { LocateSectionRequest } from "../create-wizard/CreateWizardPreview"
import styles from "../create-wizard/CreateWizardPreview.module.css"

export interface AcademyCreatePreviewProps {
  academyId: string
  name: string
  description?: string
  thumbnail?: string
  config: PageConfig
  onUpdate: (next: PageConfig) => void
  revealSectionIds?: string[] | null
  locateRequest?: LocateSectionRequest | null
}

export function AcademyCreatePreview({
  academyId,
  name,
  description = "",
  thumbnail,
  config,
  onUpdate,
  revealSectionIds = null,
  locateRequest = null,
}: AcademyCreatePreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const ac = useMemo(() => config.academyContent ?? {}, [config.academyContent])

  const catalogAcademy = academies.find((a) => a.slug === academyId || a.id === academyId)
  const academy: Academy = useMemo(() => {
    const base =
      catalogAcademy ??
      ({
        id: academyId,
        slug: academyId,
        name: "Nova academia",
        shortDescription: "",
        description: "",
        thumbnail: "",
        courseCount: 0,
        totalHours: 0,
        enrolledCount: 0,
        color: "var(--sl-brand-600)",
        icon: "graduation-hat-01",
        tags: [],
        category: "recomendada",
      } satisfies Academy)

    return {
      ...base,
      name: name || base.name || "Nova academia",
      description: description || base.description || "",
      shortDescription: description || base.shortDescription || "",
      thumbnail: thumbnail || base.thumbnail || "",
    }
  }, [catalogAcademy, academyId, name, description, thumbnail])

  const sectionVisibility = useMemo(() => {
    if (!revealSectionIds) return ac.sectionVisibility
    const revealed = new Set(revealSectionIds)
    const next: Record<string, boolean> = { ...(ac.sectionVisibility ?? {}) }
    for (const section of ACADEMY_SECTIONS) {
      if (!revealed.has(section.id)) next[section.id] = false
    }
    return next
  }, [ac.sectionVisibility, revealSectionIds])

  const academyContentIds = useMemo(() => {
    const links = config.academyContents
    if (!links) return undefined
    return links.filter((l) => l.visible).map((l) => l.contentId)
  }, [config.academyContents])

  const academyTrailIds = useMemo(() => {
    const links = config.academyTrails
    if (!links) return undefined
    return links.filter((l) => l.visible).map((l) => l.trailId)
  }, [config.academyTrails])

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = theme?.vars as React.CSSProperties | undefined

  const patchAc = useCallback(
    (patch: Partial<AcademyContentState>) => {
      onUpdate({ ...config, academyContent: { ...ac, ...patch } })
    },
    [config, ac, onUpdate],
  )

  useEffect(() => {
    if (!locateRequest) return
    const root = scrollRef.current
    if (!root) return
    const el = Array.from(root.querySelectorAll<HTMLElement>("[data-section-id]")).find(
      (node) => node.getAttribute("data-section-id") === locateRequest.sectionId,
    )
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    const pulseClass = styles.sectionLocatePulse
    const start = window.setTimeout(() => {
      el.classList.remove(pulseClass)
      void el.offsetWidth
      el.classList.add(pulseClass)
    }, 220)
    const end = window.setTimeout(() => el.classList.remove(pulseClass), 1400)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
      el.classList.remove(pulseClass)
    }
  }, [locateRequest])

  return (
    <div className={styles.stage}>
      <div className={styles.glow} aria-hidden />
      <div className={styles.grid} aria-hidden />

      <div className={styles.window}>
        <div className={styles.chrome}>
          <div className={styles.dots} aria-hidden>
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.dot} />
          </div>
          <div className={styles.address}>academia.smartleader.app</div>
          <span className={styles.badge}>Preview</span>
        </div>

        <div ref={scrollRef} className={styles.scroll}>
          <div
            className={`universidade-root ${styles.page} ${
              themeStyle ? "bg-background text-foreground" : ""
            }`}
            style={themeStyle}
          >
            <FavoritesProvider>
              <div className="uc-page-wrapper relative w-full">
                <HeroSection
                  academy={academy}
                  studioEditMode
                  reorderOnlyMode
                  controlledHero={ac.hero}
                  onHeroChange={(hero) => patchAc({ hero })}
                  controlledTabs={ac.tabs}
                  onTabsChange={(tabs) => patchAc({ tabs })}
                  controlledFavoritesEmpty={ac.favoritesEmpty}
                  onFavoritesEmptyChange={(favoritesEmpty) => patchAc({ favoritesEmpty })}
                  controlledTextOverrides={ac.textOverrides}
                  onTextOverridesChange={(textOverrides) => patchAc({ textOverrides })}
                  controlledContentImageOverrides={ac.contentImageOverrides}
                  onContentImageOverridesChange={(contentImageOverrides) =>
                    patchAc({ contentImageOverrides })
                  }
                  controlledSectionVisibility={sectionVisibility}
                  onSectionVisibilityChange={(sectionVisibilityNext) =>
                    patchAc({ sectionVisibility: sectionVisibilityNext })
                  }
                  controlledSectionOrder={ac.sectionOrder}
                  onSectionOrderChange={(sectionOrder) => patchAc({ sectionOrder })}
                  controlledRowOrders={ac.rowOrders}
                  onRowOrdersChange={(rowOrders) => patchAc({ rowOrders })}
                  academyContentIds={academyContentIds}
                  academyTrailIds={academyTrailIds}
                />
              </div>
            </FavoritesProvider>
          </div>
        </div>
      </div>
    </div>
  )
}
