
import { useMemo, useCallback } from "react"
import { UniversityLanding } from "@/components/university-landing"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies, academyCategories } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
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

function serializeOrderedMap(map: Record<string, Academy[]>): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const [k, list] of Object.entries(map)) {
    out[k] = list.map((a) => a.id)
  }
  return out
}

export function UniversityCanvasEditor({
  config,
  onUpdate,
  viewport,
}: UniversityCanvasEditorProps) {
  const landing = config.landing ?? {}

  // Reconstroi a partir do estado persistido. Memoizado por orderedMap salvo.
  const orderedMap = useMemo(
    () => buildOrderedMap(landing.orderedMap),
    [landing.orderedMap],
  )

  const handleCategoryNamesChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({
        ...config,
        landing: { ...landing, categoryNames: next },
      })
    },
    [config, landing, onUpdate],
  )

  const handleCategoryDescsChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({
        ...config,
        landing: { ...landing, categoryDescs: next },
      })
    },
    [config, landing, onUpdate],
  )

  const handleOrderedMapChange = useCallback(
    (next: Record<string, Academy[]>) => {
      onUpdate({
        ...config,
        landing: {
          ...landing,
          orderedMap: serializeOrderedMap(next),
        },
      })
    },
    [config, landing, onUpdate],
  )

  const handleLogoChange = useCallback(
    (url: string) => {
      // String vazia significa "voltar ao logo original" — remove o override.
      const updatedLanding: typeof landing = { ...landing }
      if (!url) {
        delete updatedLanding.customLogoUrl
      } else {
        updatedLanding.customLogoUrl = url
      }
      onUpdate({ ...config, landing: updatedLanding })
    },
    [config, landing, onUpdate],
  )

  const handleHeroTitleChange = useCallback(
    (next: string) => {
      onUpdate({ ...config, landing: { ...landing, heroTitle: next } })
    },
    [config, landing, onUpdate],
  )

  const handleHeroSubtitleChange = useCallback(
    (next: string) => {
      onUpdate({ ...config, landing: { ...landing, heroSubtitle: next } })
    },
    [config, landing, onUpdate],
  )

  const handleHeroStatsChange = useCallback(
    (next: { label: string; value: string; icon?: string }[]) => {
      onUpdate({ ...config, landing: { ...landing, heroStats: next } })
    },
    [config, landing, onUpdate],
  )

  const handleHeroBackgroundChange = useCallback(
    (next: string) => {
      // String vazia significa "voltar ao original" — remove o override.
      const updatedLanding: typeof landing = { ...landing }
      if (!next) {
        delete updatedLanding.heroBackgroundImage
      } else {
        updatedLanding.heroBackgroundImage = next
      }
      onUpdate({ ...config, landing: updatedLanding })
    },
    [config, landing, onUpdate],
  )

  const handleTextOverridesChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({ ...config, landing: { ...landing, textOverrides: next } })
    },
    [config, landing, onUpdate],
  )

  const handleContentImageOverridesChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({
        ...config,
        landing: { ...landing, contentImageOverrides: next },
      })
    },
    [config, landing, onUpdate],
  )

  const handleSectionVisibilityChange = useCallback(
    (next: Record<string, boolean>) => {
      onUpdate({ ...config, landing: { ...landing, sectionVisibility: next } })
    },
    [config, landing, onUpdate],
  )

  const handleSectionOrderChange = useCallback(
    (next: string[]) => {
      onUpdate({ ...config, landing: { ...landing, sectionOrder: next } })
    },
    [config, landing, onUpdate],
  )

  const handleFeatureFlagsChange = useCallback(
    (next: NonNullable<typeof landing.featureFlags>) => {
      onUpdate({ ...config, landing: { ...landing, featureFlags: next } })
    },
    [config, landing, onUpdate],
  )

  const handleFeaturedTrailIdsChange = useCallback(
    (next: string[]) => {
      onUpdate({ ...config, landing: { ...landing, featuredTrailIds: next } })
    },
    [config, landing, onUpdate],
  )

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = theme?.vars as React.CSSProperties | undefined

  const widthClass = VIEWPORT_WIDTH[viewport] ?? VIEWPORT_WIDTH.desktop

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-muted/30">
      <div className="mx-auto transition-all duration-300 ease-in-out min-h-full" style={themeStyle}>
        <div
          className={`mx-auto min-h-full ${widthClass} ${
            themeStyle ? "bg-background text-foreground" : ""
          }`}
        >
          {/* FavoritesProvider é necessário porque a UniversityLanding renderiza
              VideoDetailModal incondicionalmente, e este chama useFavorites(). */}
          <FavoritesProvider>
            <div className="uc-page-wrapper relative w-full">
              <UniversityLanding
                isEditMode
                hideEditBanner
                onSelectAcademy={() => {
                  /* selecionar academia no editor não navega */
                }}
                customLogoUrl={landing.customLogoUrl ?? null}
                onUploadLogo={handleLogoChange}
                controlledCategoryNames={landing.categoryNames}
                onCategoryNamesChange={handleCategoryNamesChange}
                controlledCategoryDescs={landing.categoryDescs}
                onCategoryDescsChange={handleCategoryDescsChange}
                controlledOrderedMap={orderedMap}
                onOrderedMapChange={handleOrderedMapChange}
                controlledHeroTitle={landing.heroTitle}
                onHeroTitleChange={handleHeroTitleChange}
                controlledHeroSubtitle={landing.heroSubtitle}
                onHeroSubtitleChange={handleHeroSubtitleChange}
                controlledHeroStats={landing.heroStats}
                onHeroStatsChange={handleHeroStatsChange}
                controlledHeroBackgroundImage={landing.heroBackgroundImage}
                onHeroBackgroundImageChange={handleHeroBackgroundChange}
                controlledTextOverrides={landing.textOverrides}
                onTextOverridesChange={handleTextOverridesChange}
                controlledContentImageOverrides={landing.contentImageOverrides}
                onContentImageOverridesChange={handleContentImageOverridesChange}
                controlledSectionVisibility={landing.sectionVisibility}
                onSectionVisibilityChange={handleSectionVisibilityChange}
                controlledSectionOrder={landing.sectionOrder}
                onSectionOrderChange={handleSectionOrderChange}
                controlledFeatureFlags={landing.featureFlags}
                onFeatureFlagsChange={handleFeatureFlagsChange}
                controlledFeaturedTrailIds={landing.featuredTrailIds}
                onFeaturedTrailIdsChange={handleFeaturedTrailIdsChange}
              />
            </div>
          </FavoritesProvider>
        </div>
      </div>
    </div>
  )
}
