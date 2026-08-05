import { useCallback, useEffect, useMemo, useRef } from "react"
import { UniversityLanding } from "@/components/university-landing"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies, academyCategories } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import { mergeCustomizerOntoThemeStyle } from "@/lib/landing-customizer"
import type { PageConfig } from "@/lib/studio/studio-types"
import { LANDING_SECTIONS } from "@/lib/studio/landing-sections"
import { scrollIntoContainer } from "@/lib/studio/scroll-into-container"
import styles from "./CreateWizardPreview.module.css"

/** Pedido de scroll + piscar numa seção da preview (re-clicar dispara de novo). */
export interface LocateSectionRequest {
  sectionId: string
  /** Incrementa a cada clique para repetir o efeito na mesma seção. */
  token: number
}

function buildOrderedMap(savedIds?: Record<string, string[]>): Record<string, Academy[]> {
  const map: Record<string, Academy[]> = {}
  const academyById = new Map(academies.map((a) => [a.id, a]))

  for (const cat of academyCategories) {
    const ids = savedIds?.[cat.id]
    if (ids !== undefined) {
      map[cat.id] = ids
        .map((id) => academyById.get(id))
        .filter((a): a is Academy => Boolean(a))
      continue
    }
    if (cat.id === "recomendada") {
      map["recomendada"] = academies.slice(0, 6)
      continue
    }
    map[cat.id] = academies.filter((a) => a.category === cat.id)
  }
  return map
}

export interface CreateWizardPreviewProps {
  config: PageConfig
  onUpdate: (next: PageConfig) => void
  /**
   * Durante a construção · só revela estas seções na preview (as demais ficam
   * ocultas). `null`/`undefined` = mostra o draft completo.
   */
  revealSectionIds?: string[] | null
  /** Clique na lista de seções · scroll + piscar no preview. */
  locateRequest?: LocateSectionRequest | null
}

/**
 * Preview do wizard · visão do onboarding wb-updated:
 * janela flutuante em escala real (scroll), sem ZoomablePreview / bird's-eye.
 */
export function CreateWizardPreview({
  config,
  onUpdate,
  revealSectionIds = null,
  locateRequest = null,
}: CreateWizardPreviewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const landing = useMemo(() => config.landing ?? {}, [config.landing])
  const orderedMap = useMemo(() => buildOrderedMap(landing.orderedMap), [landing.orderedMap])

  const sectionVisibility = useMemo(() => {
    if (!revealSectionIds) return landing.sectionVisibility
    const revealed = new Set(revealSectionIds)
    const next: Record<string, boolean> = { ...(landing.sectionVisibility ?? {}) }
    for (const section of LANDING_SECTIONS) {
      if (!revealed.has(section.id)) next[section.id] = false
    }
    return next
  }, [landing.sectionVisibility, revealSectionIds])

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = mergeCustomizerOntoThemeStyle(
    theme?.vars as React.CSSProperties | undefined,
    landing.customizer,
  )

  const handleSectionOrderChange = useCallback(
    (next: string[]) => {
      onUpdate({ ...config, landing: { ...landing, sectionOrder: next } })
    },
    [config, landing, onUpdate],
  )

  const handleOrderedMapChange = useCallback(
    (next: Record<string, Academy[]>) => {
      const ids: Record<string, string[]> = {}
      for (const [catId, list] of Object.entries(next)) {
        ids[catId] = list.map((a) => a.id)
      }
      onUpdate({ ...config, landing: { ...landing, orderedMap: ids } })
    },
    [config, landing, onUpdate],
  )

  useEffect(() => {
    if (!locateRequest) return
    const root = scrollRef.current
    if (!root) return

    const el = Array.from(root.querySelectorAll<HTMLElement>("[data-section-id]")).find(
      (node) => node.getAttribute("data-section-id") === locateRequest.sectionId,
    )
    if (!el) return

    // Scroll só no painel da prévia · `scrollIntoView` deslocava o canvas do wizard.
    scrollIntoContainer(root, el, "smooth")

    const pulseClass = styles.sectionLocatePulse
    const start = window.setTimeout(() => {
      el.classList.remove(pulseClass)
      // força reflow para reiniciar a animação em cliques seguidos
      void el.offsetWidth
      el.classList.add(pulseClass)
    }, 180)
    const end = window.setTimeout(() => {
      el.classList.remove(pulseClass)
    }, 1400)

    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
      el.classList.remove(pulseClass)
    }
  }, [locateRequest])

  return (
    <div className={styles.stage} aria-hidden={false}>
      <div className={styles.glow} aria-hidden />
      <div className={styles.grid} aria-hidden />

      <div className={styles.window}>
        <div className={styles.chrome}>
          <div className={styles.dots} aria-hidden>
            <span className={styles.dot} />
            <span className={styles.dot} />
            <span className={styles.dot} />
          </div>
          <div className={styles.address}>universidade.smartleader.app</div>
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
              <UniversityLanding
                reorderOnlyMode
                hideCustomizer
                hideEditBanner
                onSelectAcademy={() => {}}
                customLogoUrl={landing.customLogoUrl ?? null}
                controlledCategoryNames={landing.categoryNames}
                controlledCategoryDescs={landing.categoryDescs}
                controlledOrderedMap={orderedMap}
                onOrderedMapChange={handleOrderedMapChange}
                controlledHeroTitle={landing.heroTitle}
                controlledHeroSubtitle={landing.heroSubtitle}
                controlledHeroStats={landing.heroStats}
                controlledHeroBackgroundImage={landing.heroBackgroundImage}
                controlledTextOverrides={landing.textOverrides}
                controlledContentImageOverrides={landing.contentImageOverrides}
                controlledSectionVisibility={sectionVisibility}
                controlledSectionOrder={landing.sectionOrder}
                onSectionOrderChange={handleSectionOrderChange}
                controlledFeatureFlags={landing.featureFlags}
                controlledFeaturedTrailIds={landing.featuredTrailIds}
                controlledCustomizer={landing.customizer}
              />
            </FavoritesProvider>
          </div>
        </div>
      </div>
    </div>
  )
}
