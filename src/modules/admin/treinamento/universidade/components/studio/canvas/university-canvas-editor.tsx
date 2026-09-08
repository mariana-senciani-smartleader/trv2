
import { useMemo, useCallback, memo } from "react"
import { useRouter } from "next/navigation"
import { UniversityLanding } from "@/components/university-landing"
import { FavoritesProvider } from "@/components/favorites-context"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import {
  mergeCustomizerOntoThemeStyle,
  type LandingCustomizerState,
} from "@/lib/landing-customizer"
import type { PageConfig } from "@/lib/studio/studio-types"
import { UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import {
  academyMapToIds,
  buildLandingOrderedMap,
} from "@/lib/studio/landing-ordered-map"
import { FixedPreview } from "./FixedPreview"
import { useStudioDataVersion } from '@/lib/studio/studio-events'

interface UniversityCanvasEditorProps {
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
  zoomControlsTarget?: HTMLElement | null
  /** Clique no painel Design · rola até a seção e pulsa. */
  locateRequest?: LocateSectionRequest | null
  /** Bloco aberto no editor do rail · anel de seleção no canvas. */
  selectedSectionId?: string | null
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
}

export const UniversityCanvasEditor = memo(function UniversityCanvasEditor({
  config,
  onUpdate,
  viewport,
  zoomControlsTarget,
  locateRequest = null,
  selectedSectionId = null,
  onEditSection,
  onLocateSection,
}: UniversityCanvasEditorProps) {
  const router = useRouter()
  useStudioDataVersion()
  const landing = useMemo(() => config.landing ?? {}, [config.landing])

  /* `?from=` faz o botão voltar do editor da academia trazer de volta pra cá,
     em vez de despejar no hub · o ciclo "monto a home, entro numa academia,
     volto" era o pedido do ticket e não fechava. */
  const handleSelectAcademy = useCallback(
    (academy: Academy) => {
      const routeId = academy.slug || academy.id
      if (!routeId) return
      router.push(`/studio/academy/${routeId}?from=${UNIVERSITY_ID}`)
    },
    [router],
  )

  const orderedMap = buildLandingOrderedMap(landing.orderedMap)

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

  const handleOrderedMapChange = useCallback(
    (next: Record<string, Academy[]>) => {
      onUpdate({
        ...config,
        landing: { ...landing, orderedMap: academyMapToIds(next) },
      })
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
    <FixedPreview viewport={viewport} locateRequest={locateRequest} controlsTarget={zoomControlsTarget}>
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
              onSelectAcademy={handleSelectAcademy}
              selectedSectionId={selectedSectionId}
              onEditSection={onEditSection}
              onLocateSection={onLocateSection}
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
              controlledHiddenTextKeys={landing.hiddenTextKeys}
              controlledContentImageOverrides={landing.contentImageOverrides}
              onContentImageOverridesChange={(next) => onUpdate({ ...config, landing: { ...landing, contentImageOverrides: next } })}
              controlledSectionVisibility={landing.sectionVisibility}
              onSectionVisibilityChange={handleSectionVisibilityChange}
              controlledSectionOrder={landing.sectionOrder}
              onSectionOrderChange={handleSectionOrderChange}
              controlledFeatureFlags={landing.featureFlags}
              controlledFeaturedTrailIds={landing.featuredTrailIds}
              onFeaturedTrailIdsChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, featuredTrailIds: next } })
              }}
              controlledGridTrailIds={landing.gridTrailIds}
              controlledShowcaseAcademyIds={landing.showcaseAcademyIds}
              onShowcaseAcademyIdsChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, showcaseAcademyIds: next } })
              }}
              controlledFeaturedContentIds={landing.featuredContentIds}
              onFeaturedContentIdsChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, featuredContentIds: next } })
              }}
              onCategoryNamesChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, categoryNames: next } })
              }}
              onCategoryDescsChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, categoryDescs: next } })
              }}
              onTextOverridesChange={(next) => {
                onUpdate({ ...config, landing: { ...landing, textOverrides: next } })
              }}
              controlledCustomizer={landing.customizer}
              onCustomizerChange={handleCustomizerChange}
            />
          </FavoritesProvider>
        </div>
      </div>
    </FixedPreview>
  )
})
