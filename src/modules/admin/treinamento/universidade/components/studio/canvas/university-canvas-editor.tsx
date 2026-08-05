
import { useMemo, useCallback } from "react"
import { UniversityLanding } from "@/components/university-landing"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies, academyCategories } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import {
  mergeCustomizerOntoThemeStyle,
  type LandingCustomizerState,
} from "@/lib/landing-customizer"
import type { PageConfig } from "@/lib/studio/studio-types"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import { FixedPreview } from "./FixedPreview"

interface UniversityCanvasEditorProps {
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
  /** Clique no painel Design · rola até a seção e pulsa. */
  locateRequest?: LocateSectionRequest | null
}

/**
 * Reconstroi o `orderedMap` (cat -> Academy[]) a partir de IDs persistidos.
 * Com chave presente em `savedIds`, a lista é exata (curadoria). Sem chave,
 * cai no default da categoria.
 */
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

export function UniversityCanvasEditor({
  config,
  onUpdate,
  viewport,
  locateRequest = null,
}: UniversityCanvasEditorProps) {
  const landing = useMemo(() => config.landing ?? {}, [config.landing])

  const orderedMap = useMemo(
    () => buildOrderedMap(landing.orderedMap),
    [landing.orderedMap],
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

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = mergeCustomizerOntoThemeStyle(
    theme?.vars as React.CSSProperties | undefined,
    landing.customizer,
  )

  const handleCustomizerChange = useCallback(
    (next: LandingCustomizerState) => {
      onUpdate({ ...config, landing: { ...landing, customizer: next } })
    },
    [config, landing, onUpdate],
  )

  return (
    <FixedPreview viewport={viewport} locateRequest={locateRequest}>
      <div
        className="universidade-root mx-auto min-h-full"
        style={themeStyle}
      >
        <div
          className={`mx-auto min-h-full ${
            themeStyle ? "bg-background text-foreground" : ""
          }`}
        >
          <FavoritesProvider>
            <UniversityLanding
              reorderOnlyMode
              hideEditBanner
              hideCustomizer
              onSelectAcademy={() => {
                /* selecionar academia no editor não navega */
              }}
              customLogoUrl={landing.customLogoUrl ?? null}
              controlledCategoryNames={landing.categoryNames}
              controlledCategoryDescs={landing.categoryDescs}
              controlledOrderedMap={orderedMap}
              onOrderedMapChange={handleOrderedMapChange}
              controlledHeroTitle={landing.heroTitle}
              controlledHeroSubtitle={landing.heroSubtitle}
              controlledHeroStats={landing.heroStats}
              controlledHeroBackgroundImage={landing.heroBackgroundImage}
              onHeroBackgroundImageChange={(next) => {
                onUpdate({
                  ...config,
                  landing: {
                    ...landing,
                    heroBackgroundImage: next.length > 0 ? next : undefined,
                  },
                })
              }}
              controlledTextOverrides={landing.textOverrides}
              controlledContentImageOverrides={landing.contentImageOverrides}
              controlledSectionVisibility={landing.sectionVisibility}
              controlledSectionOrder={landing.sectionOrder}
              onSectionOrderChange={handleSectionOrderChange}
              controlledFeatureFlags={landing.featureFlags}
              controlledFeaturedTrailIds={landing.featuredTrailIds}
              controlledCustomizer={landing.customizer}
              onCustomizerChange={handleCustomizerChange}
            />
          </FavoritesProvider>
        </div>
      </div>
    </FixedPreview>
  )
}
