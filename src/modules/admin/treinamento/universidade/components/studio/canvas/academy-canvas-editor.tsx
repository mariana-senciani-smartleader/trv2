
import { useCallback, useMemo } from "react"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"
import { themePresets } from "@/lib/theme-presets"
import type { AcademyContentState, PageConfig } from "@/lib/studio/studio-types"

const VIEWPORT_WIDTH: Record<string, string> = {
  desktop: "max-w-[1440px]",
  tablet: "max-w-[768px]",
  mobile: "max-w-[375px]",
}

interface AcademyCanvasEditorProps {
  /** ID da academia (slug do catálogo, ex: "lideranca", "joias"). */
  academyId: string
  config: PageConfig
  /** Atualiza o config inteiro. O parent persiste/registra undo. */
  onUpdate: (next: PageConfig) => void
  viewport: string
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
}: AcademyCanvasEditorProps) {
  const academy: Academy | undefined = academies.find(
    (a) => a.slug === academyId || a.id === academyId,
  )

  const ac = useMemo(() => config.academyContent ?? {}, [config.academyContent])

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
  const widthClass = VIEWPORT_WIDTH[viewport] ?? VIEWPORT_WIDTH.desktop

  if (!academy) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center bg-muted/30 text-muted-foreground">
        <div className="text-center max-w-sm px-6">
          <p className="text-sm font-medium text-foreground mb-1">
            Academia não encontrada no catálogo
          </p>
          <p className="text-xs">
            O id <code className="font-mono">{academyId}</code> não corresponde a
            nenhuma academia em <code className="font-mono">lib/academy-data.ts</code>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-muted/30">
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
              />
            </div>
          </FavoritesProvider>
        </div>
      </div>
    </div>
  )
}
