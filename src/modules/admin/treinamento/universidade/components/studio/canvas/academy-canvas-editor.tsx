
import { useCallback, useMemo } from "react"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"
import { viewportMaxW } from "@/lib/studio/viewport"
import { ZoomablePreview } from "./ZoomablePreview"

interface AcademyCanvasEditorProps {
  /** ID da academia (slug do catálogo, ex: "lideranca", "joias"). */
  academyId: string
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
  /** Nome do rascunho · usado pra sintetizar a academia quando o id não está no
   *  catálogo (academia criada pelo admin). */
  fallbackName?: string
  /** Thumbnail do rascunho · idem. */
  fallbackThumbnail?: string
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
export function AcademyCanvasEditor({
  academyId,
  config,
  onUpdate,
  viewport,
  fallbackName,
  fallbackThumbnail,
}: AcademyCanvasEditorProps) {
  const catalogAcademy: Academy | undefined = academies.find(
    (a) => a.slug === academyId || a.id === academyId,
  )

  /* Academia criada pelo admin (fora do catálogo): sintetiza um Academy mínimo
     a partir do rascunho pra renderizar o shell da página (seções ficam com
     empty states, já que não há conteúdo de catálogo associado ainda). */
  const academy: Academy = useMemo(
    () =>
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
      },
    [catalogAcademy, academyId, fallbackName, fallbackThumbnail],
  )

  const ac = useMemo(() => config.academyContent ?? {}, [config.academyContent])

  /* Conteúdos atrelados (visíveis) · alimenta o sourcing das linhas do preview.
     undefined enquanto a academia não foi curada na aba Conteúdos → HeroSection
     mantém o catálogo global. Definido → linhas restringem aos atrelados. */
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
  const widthClass = viewportMaxW(viewport)

  return (
    <ZoomablePreview viewport={viewport}>
      <div
        className="mx-auto transition-all duration-300 ease-in-out min-h-full"
        style={themeStyle}
      >
        <div
          className={`mx-auto min-h-full ${widthClass} ${
            themeStyle ? "bg-background text-foreground" : ""
          }`}
        >
          <FavoritesProvider>
            <div className="uc-page-wrapper relative w-full">
              <HeroSection
                academy={academy}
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
              />
            </div>
          </FavoritesProvider>
        </div>
      </div>
    </ZoomablePreview>
  )
}
