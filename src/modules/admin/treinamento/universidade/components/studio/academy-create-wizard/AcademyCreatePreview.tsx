import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"
import { scrollIntoContainer } from "@/lib/studio/scroll-into-container"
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
  /** Seções a destacar (ex.: extras da Completa ao trocar template). */
  highlightSectionIds?: string[] | null
  /** Token pra re-disparar o highlight ao reescolher o mesmo template. */
  highlightToken?: number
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
  highlightSectionIds = null,
  highlightToken = 0,
}: AcademyCreatePreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showScrollHint, setShowScrollHint] = useState(true)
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
    if (!links) return []
    return links.filter((l) => l.visible).map((l) => l.contentId)
  }, [config.academyContents])

  const academyTrailIds = useMemo(() => {
    const links = config.academyTrails
    if (!links) return []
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

  const updateScrollHint = useCallback(() => {
    const root = scrollRef.current
    if (!root) return
    const nearBottom = root.scrollTop + root.clientHeight >= root.scrollHeight - 48
    const nearTop = root.scrollTop < 40
    setShowScrollHint(nearTop && !nearBottom && root.scrollHeight > root.clientHeight + 80)
  }, [])

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    updateScrollHint()
    root.addEventListener("scroll", updateScrollHint, { passive: true })
    const ro = new ResizeObserver(updateScrollHint)
    ro.observe(root)
    return () => {
      root.removeEventListener("scroll", updateScrollHint)
      ro.disconnect()
    }
  }, [updateScrollHint, config.themeId, ac.sectionOrder, ac.sectionVisibility])

  useEffect(() => {
    if (!locateRequest) return
    const root = scrollRef.current
    if (!root) return

    let cancelled = false
    let pulseEl: HTMLElement | null = null
    const pulseClass = styles.sectionLocatePulse
    const timers: number[] = []

    const tryLocate = (attempt: number) => {
      if (cancelled) return
      const el = Array.from(root.querySelectorAll<HTMLElement>("[data-section-id]")).find(
        (node) => node.getAttribute("data-section-id") === locateRequest.sectionId,
      )
      if (!el) {
        if (attempt < 8) {
          timers.push(window.setTimeout(() => tryLocate(attempt + 1), 50))
        }
        return
      }
      pulseEl = el
      scrollIntoContainer(root, el, "smooth")
      timers.push(
        window.setTimeout(() => {
          if (cancelled || !pulseEl) return
          pulseEl.classList.remove(pulseClass)
          void pulseEl.offsetWidth
          pulseEl.classList.add(pulseClass)
        }, 180),
      )
      timers.push(
        window.setTimeout(() => {
          pulseEl?.classList.remove(pulseClass)
        }, 1400),
      )
    }

    timers.push(window.setTimeout(() => tryLocate(0), 40))

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
      pulseEl?.classList.remove(pulseClass)
    }
  }, [locateRequest])

  useEffect(() => {
    if (!highlightSectionIds || highlightSectionIds.length === 0) return
    const root = scrollRef.current
    if (!root) return

    let cancelled = false
    const pulseClass = styles.sectionTemplateHighlight
    const marked: HTMLElement[] = []
    const timers: number[] = []

    const apply = (attempt: number) => {
      if (cancelled) return
      for (const sectionId of highlightSectionIds) {
        const el = Array.from(root.querySelectorAll<HTMLElement>("[data-section-id]")).find(
          (node) => node.getAttribute("data-section-id") === sectionId,
        )
        if (el && !marked.includes(el)) {
          el.classList.add(pulseClass)
          marked.push(el)
        }
      }
      if (marked.length === 0 && attempt < 10) {
        timers.push(window.setTimeout(() => apply(attempt + 1), 80))
        return
      }
      if (marked[0]) {
        scrollIntoContainer(root, marked[0], "smooth")
      }
      timers.push(
        window.setTimeout(() => {
          for (const el of marked) el.classList.remove(pulseClass)
        }, 2800),
      )
    }

    timers.push(window.setTimeout(() => apply(0), 120))

    return () => {
      cancelled = true
      for (const id of timers) window.clearTimeout(id)
      for (const el of marked) el.classList.remove(pulseClass)
    }
  }, [highlightSectionIds, highlightToken])

  function scrollPreviewDown() {
    const root = scrollRef.current
    if (!root) return
    root.scrollBy({ top: Math.min(320, root.clientHeight * 0.55), behavior: "smooth" })
  }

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
          <span className={styles.badge}>Prévia</span>
        </div>

        <div className={styles.scrollShell}>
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
                    key={`${config.themeId ?? "none"}:${(ac.sectionOrder ?? []).join(",")}`}
                    academy={academy}
                    studioEditMode
                    reorderOnlyMode
                    controlledCollections={ac}
                    controlledHero={ac.hero}
                    onHeroChange={(hero) => patchAc({ hero })}
                    controlledTabs={ac.tabs}
                    onTabsChange={(tabs) => patchAc({ tabs })}
                    controlledFavoritesEmpty={ac.favoritesEmpty}
                    onFavoritesEmptyChange={(favoritesEmpty) => patchAc({ favoritesEmpty })}
                    controlledTextOverrides={ac.textOverrides}
                    onTextOverridesChange={(textOverrides) => patchAc({ textOverrides })}
                    controlledHiddenTextKeys={ac.hiddenTextKeys}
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
                    controlledCategoryRowOrder={ac.categoryRowOrder}
                    controlledCategoryRowVisibility={ac.categoryRowVisibility}
                    academyContentIds={academyContentIds}
                    academyTrailIds={academyTrailIds}
                    locateSignal={locateRequest}
                  />
                </div>
              </FavoritesProvider>
            </div>
          </div>

          {showScrollHint ? (
            <button
              type="button"
              className={styles.scrollHint}
              onClick={scrollPreviewDown}
              aria-label="Rolar a prévia para ver mais seções"
            >
              <span>Tem mais abaixo</span>
              <ChevronDown size={16} strokeWidth={2.25} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
