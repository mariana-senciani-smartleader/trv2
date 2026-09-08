
import { useCallback, useMemo, memo } from "react"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"
import type { LocateSectionRequest } from "@/components/studio/create-wizard/CreateWizardPreview"
import { FixedPreview } from "./FixedPreview"

interface AcademyCanvasEditorProps {
  /** ID da academia (slug do catálogo, ex: "lideranca", "joias"). */
  academyId: string
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
  zoomControlsTarget?: HTMLElement | null
  /** Nome do rascunho · usado pra sintetizar a academia quando o id não está no
   *  catálogo (academia criada pelo admin). */
  fallbackName?: string
  /** Thumbnail do rascunho · idem. */
  fallbackThumbnail?: string
  /** Descrição do rascunho · alimenta o texto do hero na prévia. */
  fallbackDescription?: string
  /** Clique no painel Design · troca aba se preciso, rola e pulsa. */
  locateRequest?: LocateSectionRequest | null
  /** Bloco aberto no editor do rail · anel de seleção no canvas. */
  selectedSectionId?: string | null
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
}

/**
 * Renderiza a página interna de uma academia (a mesma exibida quando o usuário
 * clica em "Liderança", "Joias" etc. na universidade) dentro do studio em modo
 * edit. Mesmo padrão do {@link UniversityCanvasEditor}: consome o componente
 * real `HeroSection`, envolto em `FavoritesProvider` (necessário para os
 * `VideoDetailModal`/`useFavorites`), e passa props controladas para que cada
 * elemento (textos, imagens, visibilidade/ordem das seções) seja editável
 * inline com persistência em `config.academyContent`.
 */
export const AcademyCanvasEditor = memo(function AcademyCanvasEditor({
  academyId,
  config,
  onUpdate,
  viewport,
  zoomControlsTarget,
  fallbackName,
  fallbackThumbnail,
  fallbackDescription,
  locateRequest = null,
  selectedSectionId = null,
  onEditSection,
  onLocateSection,
}: AcademyCanvasEditorProps) {
  const catalogAcademy: Academy | undefined = academies.find(
    (a) => a.slug === academyId || a.id === academyId,
  )

  /* Academia criada pelo admin (fora do catálogo): sintetiza um Academy mínimo
     a partir do rascunho. Quando há rascunho (nome/descrição/thumb), sobrescreve
     também academias do catálogo pra prévia honrar o painel Dados. */
  const academy: Academy = useMemo(() => {
    const base: Academy =
      catalogAcademy ?? {
        id: academyId,
        slug: academyId,
        name: fallbackName ?? "Nova academia",
        shortDescription: "",
        description: "",
        thumbnail: fallbackThumbnail ?? "",
        courseCount: 0,
        totalHours: 0,
        enrolledCount: 0,
        color: "var(--sl-brand-600)",
        icon: "graduation-hat-01",
        tags: [],
        category: "recomendada",
      }
    return {
      ...base,
      name: fallbackName ?? base.name,
      description: fallbackDescription ?? base.description,
      thumbnail: fallbackThumbnail ?? base.thumbnail,
    }
  }, [
    catalogAcademy,
    academyId,
    fallbackName,
    fallbackThumbnail,
    fallbackDescription,
  ])

  const ac = useMemo(() => config.academyContent ?? {}, [config.academyContent])

  /* The editor and learner preview use only explicit academy links.
     An unconfigured academy is empty, never the entire global catalog. */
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

  const handleHeroChange = useCallback(
    (next: AcademyContentState["hero"]) => {
      onUpdate({ ...config, academyContent: { ...ac, hero: next } })
    },
    [config, ac, onUpdate],
  )

  const handleTabsChange = useCallback(
    (next: AcademyContentState["tabs"]) => {
      onUpdate({ ...config, academyContent: { ...ac, tabs: next } })
    },
    [config, ac, onUpdate],
  )

  const handleFavoritesEmptyChange = useCallback(
    (next: AcademyContentState["favoritesEmpty"]) => {
      onUpdate({ ...config, academyContent: { ...ac, favoritesEmpty: next } })
    },
    [config, ac, onUpdate],
  )

  const handleTextOverridesChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({ ...config, academyContent: { ...ac, textOverrides: next } })
    },
    [config, ac, onUpdate],
  )

  const handleContentImageOverridesChange = useCallback(
    (next: Record<string, string>) => {
      onUpdate({
        ...config,
        academyContent: { ...ac, contentImageOverrides: next },
      })
    },
    [config, ac, onUpdate],
  )

  const handleSectionVisibilityChange = useCallback(
    (next: Record<string, boolean>) => {
      onUpdate({ ...config, academyContent: { ...ac, sectionVisibility: next } })
    },
    [config, ac, onUpdate],
  )

  const handleSectionOrderChange = useCallback(
    (next: string[]) => {
      onUpdate({ ...config, academyContent: { ...ac, sectionOrder: next } })
    },
    [config, ac, onUpdate],
  )

  const handleRowOrdersChange = useCallback(
    (next: Record<string, string[]>) => {
      onUpdate({ ...config, academyContent: { ...ac, rowOrders: next } })
    },
    [config, ac, onUpdate],
  )

  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = theme?.vars as React.CSSProperties | undefined

  return (
    <FixedPreview viewport={viewport} locateRequest={locateRequest} controlsTarget={zoomControlsTarget}>
      <div className="mx-auto min-h-full" style={themeStyle}>
        <div
          className={`mx-auto min-h-full ${
            themeStyle ? "bg-background text-foreground" : ""
          }`}
        >
          <FavoritesProvider>
            <div className="uc-page-wrapper relative w-full">
              <HeroSection
                academy={academy}
                controlledCollections={ac}
                studioEditMode
                reorderOnlyMode
                controlledHero={ac.hero}
                onHeroChange={handleHeroChange}
                controlledTabs={ac.tabs}
                onTabsChange={handleTabsChange}
                controlledFavoritesEmpty={ac.favoritesEmpty}
                onFavoritesEmptyChange={handleFavoritesEmptyChange}
                controlledTextOverrides={ac.textOverrides}
                onTextOverridesChange={handleTextOverridesChange}
                controlledHiddenTextKeys={ac.hiddenTextKeys}
                controlledContentImageOverrides={ac.contentImageOverrides}
                onContentImageOverridesChange={handleContentImageOverridesChange}
                controlledSectionVisibility={ac.sectionVisibility}
                onSectionVisibilityChange={handleSectionVisibilityChange}
                controlledSectionOrder={ac.sectionOrder}
                onSectionOrderChange={handleSectionOrderChange}
                controlledRowOrders={ac.rowOrders}
                onRowOrdersChange={handleRowOrdersChange}
                controlledCategoryRowOrder={ac.categoryRowOrder}
                controlledCategoryRowVisibility={ac.categoryRowVisibility}
                academyContentIds={academyContentIds}
                academyTrailIds={academyTrailIds}
                locateSignal={locateRequest}
                selectedSectionId={selectedSectionId}
                onEditSection={onEditSection}
                onLocateSection={onLocateSection}
              />
            </div>
          </FavoritesProvider>
        </div>
      </div>
    </FixedPreview>
  )
})
