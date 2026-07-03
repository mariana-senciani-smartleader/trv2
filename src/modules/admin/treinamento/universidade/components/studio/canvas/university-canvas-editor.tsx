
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

const VIEWPORT_WIDTH: Record<string, string> = {
  desktop: "max-w-[1440px]",
  tablet: "max-w-[768px]",
  mobile: "max-w-[375px]",
}

interface UniversityCanvasEditorProps {
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
}

/**
 * Reconstroi o `orderedMap` (cat -> Academy[]) a partir de IDs persistidos.
 * Caímos no default (todas as academias da categoria) quando uma categoria não
 * tem override.
 */
function buildOrderedMap(savedIds?: Record<string, string[]>): Record<string, Academy[]> {
  const map: Record<string, Academy[]> = {}
  const academyById = new Map(academies.map((a) => [a.id, a]))

  for (const cat of academyCategories) {
    const allForCat = academies.filter((a) => a.category === cat.id)
    if (cat.id === "recomendada") {
      // categoria virtual: pega as 6 primeiras academias se nada estiver salvo
      const ids = savedIds?.["recomendada"]
      if (ids && ids.length > 0) {
        map["recomendada"] = ids
          .map((id) => academyById.get(id))
          .filter((a): a is Academy => Boolean(a))
      } else {
        map["recomendada"] = academies.slice(0, 6)
      }
      continue
    }
    const ids = savedIds?.[cat.id]
    if (ids && ids.length > 0) {
      const ordered = ids
        .map((id) => academyById.get(id))
        .filter((a): a is Academy => Boolean(a))
      // Adiciona ao final qualquer academy que apareceu nova depois de salvar
      for (const a of allForCat) {
        if (!ordered.find((x) => x.id === a.id)) ordered.push(a)
      }
      map[cat.id] = ordered
    } else {
      map[cat.id] = allForCat
    }
  }
  return map
}

export function UniversityCanvasEditor({
  config,
  onUpdate,
  viewport,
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

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = mergeCustomizerOntoThemeStyle(
    theme?.vars as React.CSSProperties | undefined,
    landing.customizer,
  )

  const widthClass = VIEWPORT_WIDTH[viewport] ?? VIEWPORT_WIDTH.desktop

  const handleCustomizerChange = useCallback(
    (next: LandingCustomizerState) => {
      onUpdate({ ...config, landing: { ...landing, customizer: next } })
    },
    [config, landing, onUpdate],
  )

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-muted/30">
      <div
        className="universidade-root mx-auto transition-all duration-300 ease-in-out min-h-full"
        style={themeStyle}
      >
        <div
          className={`mx-auto min-h-full ${widthClass} ${
            themeStyle ? "bg-background text-foreground" : ""
          }`}
        >
          <FavoritesProvider>
            <UniversityLanding
              reorderOnlyMode
              hideEditBanner
              onSelectAcademy={() => {
                /* selecionar academia no editor não navega */
              }}
              customLogoUrl={landing.customLogoUrl ?? null}
              controlledCategoryNames={landing.categoryNames}
              controlledCategoryDescs={landing.categoryDescs}
              controlledOrderedMap={orderedMap}
              controlledHeroTitle={landing.heroTitle}
              controlledHeroSubtitle={landing.heroSubtitle}
              controlledHeroStats={landing.heroStats}
              controlledHeroBackgroundImage={landing.heroBackgroundImage}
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
    </div>
  )
}
