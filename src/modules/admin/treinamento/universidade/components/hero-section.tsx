
import React, { useState, useCallback, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import { Heart } from "lucide-react"
import {
  trendingContents as trendingSeeds,
  extraContents as extraSeeds,
  continueWatchingContents as continueSeeds,
} from "@/lib/content-data"
import { getContents, getTrails } from "@/lib/studio/catalog-persistence"
import { categories, deriveCourseCategories } from "@/lib/studio/catalog"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { getAcademyCollections } from '@/lib/studio/academy-collections'
import studioStyles from './hero-studio.module.css'
import type { VideoContent, Episode, LearningTrail } from "@/lib/content-data"
import type { Academy, Company } from "@/lib/academy-data"
import { getCompanyThumbnail } from "@/lib/academy-data"
import { ContentRow } from "@/components/content-row"
import { VideoPlayerModal } from "@/components/video-player-modal"
import { TrailDetailView } from "@/components/trail-detail-view"
import { VideoDetailModal } from "@/components/video-detail-modal"
import {
  getProgressFilter,
  setProgressFilter as persistProgressFilter,
  getProgress,
  matchesProgressFilter,
  type ProgressFilter,
} from "@/lib/course-progress"
import { useFavorites } from "@/components/favorites-context"
import { usePreviewActivity } from '@/hooks/use-preview-activity'
import { EditableText, EditableTextProvider, useEditableText } from "@/components/editable-text-context"
import { EditableImageProvider, useEditableImage } from "@/components/editable-image-context"
import { EditableSection, EditableSectionProvider, useSectionEditor } from "@/components/editable-section-context"
import { parseCopyList } from "@/lib/studio/landing-item-fields"
import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import { tabForAcademySection } from "@/lib/studio/scroll-into-container"
import type { AcademyContentState } from "@/lib/studio/studio-types"
import { UniversityHero, FeaturedCarousel } from "@smartleader/ui"
import { FeaturedContentCard, FeaturedTrailCard as UIFeaturedTrailCard, TrailCard as UITrailCard } from './compat/UniversityCards'
import { LibraryToolbar } from './compat/LibraryToolbar'

interface HeroSectionProps {
  controlledCollections?: AcademyContentState
  academy?: Academy | null
  company?: Company | null
  isVivaraLight?: boolean
  companyTheme?: string
  /**
   * Quando `true`, ativa o modo de edição do studio admin: textos viram
   * inputs editáveis, imagens ganham overlay "Trocar foto", seções podem
   * ser ocultadas/reordenadas. Independente do toggle local "Editar ordem"
   * que é UX de runtime do usuário final.
   */
  studioEditMode?: boolean
  /** Modo iniciante: aplica ordem/visibilidade das seções e tema, mas SEM edição
   *  inline (inputs de texto/imagem, upload de fundo, "editar ordem" das linhas).
   *  Espelha o `reorderOnlyMode` do UniversityLanding. */
  reorderOnlyMode?: boolean
  controlledHero?: AcademyContentState["hero"]
  onHeroChange?: (next: AcademyContentState["hero"]) => void
  controlledTabs?: AcademyContentState["tabs"]
  onTabsChange?: (next: AcademyContentState["tabs"]) => void
  controlledFavoritesEmpty?: AcademyContentState["favoritesEmpty"]
  onFavoritesEmptyChange?: (next: AcademyContentState["favoritesEmpty"]) => void
  controlledTextOverrides?: Record<string, string>
  onTextOverridesChange?: (next: Record<string, string>) => void
  controlledHiddenTextKeys?: string[]
  controlledContentImageOverrides?: Record<string, string>
  onContentImageOverridesChange?: (next: Record<string, string>) => void
  controlledSectionVisibility?: Record<string, boolean>
  onSectionVisibilityChange?: (next: Record<string, boolean>) => void
  controlledSectionOrder?: string[]
  onSectionOrderChange?: (next: string[]) => void
  /**
   * Ordem persistida dos cards dentro de cada `ContentRow`. Chave é o
   * rowKey ("continue-watching", "category.lideranca", "favoritos") e o
   * valor é o array de `content.id` na ordem desejada.
   */
  controlledRowOrders?: Record<string, string[]>
  onRowOrdersChange?: (next: Record<string, string[]>) => void
  /** Ordem das linhas de categoria dentro de `category-rows`. */
  controlledCategoryRowOrder?: string[]
  /** Visibilidade por linha de categoria (`categoryId -> bool`). */
  controlledCategoryRowVisibility?: Record<string, boolean>
  /**
   * Conteúdos atrelados à academia (ids **visíveis**, na ordem desejada).
   * Quando definido, as linhas de conteúdo (destaques + linhas por categoria)
   * são restringidas a esse conjunto · atrelar/desatrelar na aba Conteúdos
   * reflete direto no preview. `undefined` (Universidade, learner-facing ou
   * academia ainda não curada) mantém o catálogo global.
   */
  academyContentIds?: string[]
  /**
   * Trilhas atreladas à academia (ids **visíveis**). Quando definido, a aba
   * Trilhas restringe a esse conjunto. `undefined` mantém o catálogo global.
   */
  academyTrailIds?: string[]
  /**
   * Sinal do wizard para trocar a aba correta antes de localizar a seção
   * (favoritos / trilhas só existem no DOM quando a aba está ativa).
   */
  locateSignal?: { sectionId: string; token: number } | null
  /** Canvas do Studio · bloco aberto no editor, desenha o anel de seleção. */
  selectedSectionId?: string | null
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
}

const ACADEMY_SECTION_IDS = ACADEMY_SECTIONS.map((s) => s.id)
const PINNED_SECTION_IDS = ACADEMY_SECTIONS.filter((s) => s.pinned).map((s) => s.id)

function HighlightStrip({ children, staticLayout }: { children: React.ReactNode; staticLayout: boolean }) {
  return staticLayout
    ? <div className={studioStyles.highlights} role="list" aria-label="Conteúdos em destaque">{React.Children.map(children, (child) => <div role="listitem">{child}</div>)}</div>
    : <FeaturedCarousel>{children}</FeaturedCarousel>
}

function computeEffectiveSectionOrder(saved: string[] | undefined): string[] {
  const userOrder = saved ?? ACADEMY_SECTION_IDS
  const validUser = userOrder.filter(
    (id) => ACADEMY_SECTION_IDS.includes(id) && !PINNED_SECTION_IDS.includes(id),
  )
  const remaining = ACADEMY_SECTION_IDS.filter(
    (id) => !PINNED_SECTION_IDS.includes(id) && !validUser.includes(id),
  )
  return [...PINNED_SECTION_IDS, ...validUser, ...remaining]
}

export function HeroSection({
  controlledCollections,
  academy,
  company,
  isVivaraLight = false,
  companyTheme,
  studioEditMode = false,
  reorderOnlyMode = false,
  controlledHero,
  onHeroChange,
  controlledTabs,
  controlledFavoritesEmpty,
  controlledTextOverrides,
  onTextOverridesChange,
  controlledHiddenTextKeys,
  controlledContentImageOverrides,
  onContentImageOverridesChange,
  controlledSectionVisibility,
  onSectionVisibilityChange,
  controlledSectionOrder,
  onSectionOrderChange,
  controlledRowOrders,
  onRowOrdersChange,
  controlledCategoryRowOrder,
  controlledCategoryRowVisibility,
  academyContentIds,
  academyTrailIds,
  locateSignal = null,
  selectedSectionId = null,
  onEditSection,
  onLocateSection,
}: HeroSectionProps) {
  const dataVersion = useStudioDataVersion()
  const previewActivity = usePreviewActivity()
  const progressFor = previewActivity?.progressFor ?? getProgress
  const videoContents = useMemo(() => { void dataVersion; return getContents().filter((item) => item.visible).map((item) => previewActivity ? { ...item, progress: previewActivity.progressFor(item.id) } : item) }, [dataVersion, previewActivity])
  const learningTrails = useMemo(() => { void dataVersion; return getTrails().map((item) => previewActivity ? { ...item, progress: previewActivity.progressFor(item.id) } : item) }, [dataVersion, previewActivity])
  const courseCategories = useMemo(() => deriveCourseCategories(categories, videoContents), [videoContents])
  const trendingContents = useMemo(() => videoContents.filter((item) => trendingSeeds.some((seed) => seed.id === item.id)), [videoContents])
  const extraContents = useMemo(() => videoContents.filter((item) => extraSeeds.some((seed) => seed.id === item.id)), [videoContents])
  const continueWatchingContents = useMemo(() => videoContents.filter((item) => controlledCollections ? matchesProgressFilter(progressFor(item.id), 'in_progress') : continueSeeds.some((seed) => seed.id === item.id)), [videoContents, controlledCollections, progressFor])
  const collections = useMemo(() => { void dataVersion; return getAcademyCollections(controlledCollections, academyContentIds, academyTrailIds) }, [controlledCollections, academyContentIds, academyTrailIds, dataVersion])
  // Helper: handler de reordenação por rowKey
  const handleRowOrderChange = useCallback(
    (rowKey: string, next: string[]) => {
      onRowOrdersChange?.({ ...(controlledRowOrders ?? {}), [rowKey]: next })
    },
    [controlledRowOrders, onRowOrdersChange],
  )
  const isVivara = companyTheme === "vivara"
  // Precedência da foto de capa do hero:
  // 1) Override controlado pelo studio (controlledHero.backgroundImage)
  // 2) Tema de empresa (Vivara) com sua própria imagem hero
  // 3) Foto da academia (academy.thumbnail) — vale mesmo sem company set,
  //    para que cada academia tenha sua própria capa no studio/página interna
  // 4) Fallback genérico (hero-bg.jpg)
  const defaultHeroImage = isVivara && company?.heroImage
    ? company.heroImage
    : isVivaraLight
      ? "/images/life-vivara-hero.jpg"
      : academy?.thumbnail ?? company?.heroImage ?? "/images/hero-bg.jpg"
  const heroImage = controlledHero?.backgroundImage ?? defaultHeroImage
  const heroBgInputRef = useRef<HTMLInputElement>(null)

  const [selectedContent, setSelectedContent] = useState<VideoContent | null>(null)

  // Video player state
  const [playerEpisode, setPlayerEpisode] = useState<Episode | null>(null)
  const [playerContent, setPlayerContent] = useState<VideoContent | null>(null)

  // Tabs and edit mode
  const [activeTab, setActiveTab] = useState<
    "conteudo" | "conteudos" | "trilhas" | "favoritos"
  >("conteudo")
  const [isEditMode, setIsEditMode] = useState(false)
  /**
   * Escopo opcional na aba Todos (só academia): Todos | só conteúdos | só trilhas.
   * Com a aba Conteúdos dedicada, o escopo "conteudo" também é ativado por ela.
   */
  const [catalogScope, setCatalogScope] = useState<"all" | "conteudo" | "trilhas">("all")
  const unifiedCatalog = Boolean(academy)

  // Wizard · localizar seção: sincroniza aba + escopo com o sinal externo (token).
  useEffect(() => {
    if (!locateSignal) return
    const tab = tabForAcademySection(locateSignal.sectionId)
    if (!tab) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- evento one-shot do painel esquerdo; aba só existe como estado local do Hero
    setActiveTab(tab)
    if (unifiedCatalog && tab === "conteudo") {
      setCatalogScope("all")
    }
  }, [locateSignal, unifiedCatalog])
  /* Edição inline (inputs de texto/imagem, upload, reordenar linhas) só no modo
     avançado · no modo iniciante (reorderOnlyMode) fica desligada. */
  const inlineEditEnabled = studioEditMode && !reorderOnlyMode

  // Defaults para estado controlado pelo studio
  const showSeriesBadge = controlledHero?.showSeriesBadge !== false
  const showTopBadge = false // Ranking depende da integração de avaliações de reação.
  // Academia: sem CTAs de player no banner (Play / More info). Só se opt-in explícito.
  // Universidade / landing sem `academy`: mantém o default ligado.
  const showPrimaryButton = academy
    ? controlledHero?.showPrimaryButton === true
    : controlledHero?.showPrimaryButton !== false
  const showSecondaryButton = academy
    ? controlledHero?.showSecondaryButton === true
    : controlledHero?.showSecondaryButton !== false

  const updateHero = useCallback(
    (patch: Partial<NonNullable<AcademyContentState["hero"]>>) => {
      onHeroChange?.({ ...(controlledHero ?? {}), ...patch })
    },
    [controlledHero, onHeroChange],
  )

  const handleHeroBackgroundUpload = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result
        if (typeof result === "string") {
          updateHero({ backgroundImage: result })
        }
      }
      reader.readAsDataURL(file)
    },
    [updateHero],
  )

  const resetHeroBackground = useCallback(() => {
    updateHero({ backgroundImage: undefined })
  }, [updateHero])

  const effectiveSectionOrder = useMemo(
    () => computeEffectiveSectionOrder(controlledSectionOrder),
    [controlledSectionOrder],
  )

  const isSectionVisible = useCallback(
    (id: string) => {
      if (PINNED_SECTION_IDS.includes(id)) return true
      return controlledSectionVisibility?.[id] !== false
    },
    [controlledSectionVisibility],
  )

  // Favoritos (persistidos no contexto)
  const { favoriteIds, toggleFavorite, isFavorite } = useFavorites()
  const allContentsDedup = useMemo(
    () => Array.from(new Map([...videoContents, ...trendingContents, ...extraContents, ...continueWatchingContents].map((c) => [c.id, c])).values()),
    [videoContents, trendingContents, extraContents, continueWatchingContents]
  )
  const favoritedContents = useMemo(
    () => allContentsDedup.filter((content) => content.visible !== false && favoriteIds.has(content.id) && (!academyContentIds || academyContentIds.includes(content.id))),
    [favoriteIds, allContentsDedup, academyContentIds]
  )

  // Trail detail view
  const [selectedTrail, setSelectedTrail] = useState<LearningTrail | null>(null)

  // Filtro por progresso (dentro da academia): Todos / Em andamento / Não começados
  const [progressFilter, setProgressFilterState] = useState<ProgressFilter>("all")
  useEffect(() => {
    if (previewActivity) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidrata o filtro a partir do localStorage só no cliente (evita mismatch de SSR); mudar pra lazy init leria localStorage no server
    setProgressFilterState(getProgressFilter())
  }, [previewActivity])
  const setProgressFilter = useCallback((filter: ProgressFilter) => {
    if (!previewActivity) persistProgressFilter(filter)
    setProgressFilterState(filter)
  }, [previewActivity])

  const filterByProgress = useCallback(
    <T extends { id: string }>(items: T[]): T[] => {
      if (studioEditMode || progressFilter === "all") return items
      return items.filter((item) =>
        matchesProgressFilter(progressFor(item.id), progressFilter)
      )
    },
    [progressFilter, studioEditMode, progressFor]
  )

  // Resolve contents by IDs
  const allContents = [...videoContents, ...trendingContents, ...extraContents]
  const getContentsByIds = (ids: string[]) => ids.map((id) => allContents.find((c) => c.id === id)).filter(Boolean) as VideoContent[]

  /* Restrição por academia · quando `academyContentIds` está definido, as linhas
     de conteúdo mostram só os conteúdos atrelados (na ordem do catálogo). undefined
     mantém o catálogo global (Universidade / learner-facing / academia não curada). */
  const attachedIdSet = useMemo(
    () => (academyContentIds ? new Set(academyContentIds) : null),
    [academyContentIds],
  )
  const restrictToAttached = useCallback(
    (ids: string[]) => (attachedIdSet ? ids.filter((id) => attachedIdSet.has(id)) : ids),
    [attachedIdSet],
  )

  const handleSelect = (content: VideoContent) => {
    setSelectedContent(content)
  }

  const handleMoreInfo = () => {
    if (studioEditMode) { onEditSection?.('hero'); return }
    const content = controlledCollections ? videoContents.find((item) => item.id === controlledHero?.secondaryContentId && academyContentIds?.includes(item.id)) : videoContents[0]
    if (content) setSelectedContent(content)
  }

  // Play first episode of hero content
  const handleHeroPlay = () => {
    if (studioEditMode) { onEditSection?.('hero'); return }
    const content = controlledCollections ? videoContents.find((item) => item.id === controlledHero?.primaryContentId && academyContentIds?.includes(item.id)) : videoContents[0]
    if (!content?.episodes[0]) return
    setPlayerContent(content)
    setPlayerEpisode(content.episodes[0])
  }

  // Play an episode from the detail modal
  const handlePlayEpisode = useCallback(
    (episode: Episode, content: VideoContent) => {
      setPlayerContent(content)
      setPlayerEpisode(episode)
    },
    []
  )

  // Next episode handler
  const handleNextEpisode = useCallback(() => {
    if (!playerContent || !playerEpisode) return
    const currentIndex = playerContent.episodes.findIndex(
      (ep) => ep.number === playerEpisode.number
    )
    if (currentIndex < playerContent.episodes.length - 1) {
      setPlayerEpisode(playerContent.episodes[currentIndex + 1])
    } else {
      setPlayerEpisode(null)
      setPlayerContent(null)
    }
  }, [playerContent, playerEpisode])

  const handleClosePlayer = useCallback(() => {
    setPlayerEpisode(null)
    setPlayerContent(null)
  }, [])

  // Check if there's a next episode
  const hasNextEpisode =
    playerContent && playerEpisode
      ? playerContent.episodes.findIndex(
          (ep) => ep.number === playerEpisode.number
        ) <
        playerContent.episodes.length - 1
      : false

  // Destaques: escolhe a categoria de conteúdo que melhor representa a academia
  // selecionada. Cai na categoria genérica "lideranca" quando não há academia
  // (uso fora do contexto de academia).
  const academyCourseCategory = useMemo(() => {
    if (!academy) return courseCategories.find((c) => c.id === "lideranca")
    // 1) match direto por slug (ex.: "comunicacao", "comercial")
    const bySlug = courseCategories.find((c) => c.id === academy.slug)
    if (bySlug) return bySlug
    // 2) mapeamento academy.category → courseCategory.id
    const map: Record<string, string> = {
      "lideranca-gestao": "lideranca",
      comercial: "comercial",
      "tech-inovacao": "dados",
      "pessoas-cultura": "cultura",
      operacoes: "governanca",
    }
    const mappedId = map[academy.category]
    if (mappedId) return courseCategories.find((c) => c.id === mappedId)
    return courseCategories.find((c) => c.id === "lideranca")
  }, [academy, courseCategories])

  const destacadosLideranca = useMemo(
    () => {
      if (controlledCollections) return filterByProgress(getContentsByIds(collections.featuredContentIds))
      let destacadosRaw: VideoContent[]
      if (attachedIdSet) {
        // Academia curada: destaques saem da categoria representativa restrita
        // aos atrelados; se essa categoria não tem atrelados, cai no conjunto
        // atrelado inteiro (na ordem informada).
        const inCategory = academyCourseCategory
          ? restrictToAttached(academyCourseCategory.contentIds)
          : []
        destacadosRaw = getContentsByIds(
          inCategory.length > 0 ? inCategory : academyContentIds ?? [],
        )
      } else {
        destacadosRaw = academyCourseCategory
          ? getContentsByIds(academyCourseCategory.contentIds)
          : [...videoContents.slice(0, 3), ...trendingContents.slice(0, 2)]
      }
      return filterByProgress(destacadosRaw)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- getContentsByIds/restrictToAttached só leem constantes de módulo + attachedIdSet (estável via memo); incluir getContentsByIds quebraria a memoização a cada render
    [academyCourseCategory, filterByProgress, attachedIdSet, academyContentIds, controlledCollections, collections, videoContents]
  )

  const continueWatchingFiltered = useMemo(
    () => {
      // "Continue sua jornada" também é uma linha de conteúdo · quando a academia
      // é curada, restringe aos atrelados (senão mostraria progresso de conteúdo
      // fora do catálogo da academia).
      const base = attachedIdSet
        ? continueWatchingContents.filter((c) => attachedIdSet.has(c.id))
        : continueWatchingContents
      return filterByProgress(base)
    },
    [filterByProgress, attachedIdSet, continueWatchingContents]
  )

  const defaultTitle = isVivara
    ? academy ? academy.name.replace("Academia de ", "") : "Life Vivara"
    : academy ? academy.name.replace("Academia de ", "") : "Desenvolvimento"
  const defaultDescription = academy
    ? academy.description
    : "Desenvolva as competencias essenciais de lideranca para inspirar equipes, tomar decisoes estrategicas e construir uma cultura organizacional de alto desempenho."

  const heroSection = (
    <EditableSection sectionId="hero" label="Banner" pinned>
      {/* Hidden file input — acionado por onPickBackground do UniversityHero */}
      {inlineEditEnabled && (
        <input
          ref={heroBgInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleHeroBackgroundUpload(file)
            e.target.value = ""
          }}
        />
      )}
      <UniversityHero
        className="uc-animate uc-fade-in uc-delay-0"
        backgroundImage={heroImage}
        alt={academy ? academy.name : "Desenvolvimento de lideres"}
        seriesLogo={
          isVivara ? (
            <Image
              src="/images/life-vivara-logo.png"
              alt="Life by Vivara"
              width={140}
              height={60}
              className="h-12 w-auto object-contain"
              style={isVivaraLight ? { filter: "invert(0)" } : { filter: "invert(1)" }}
            />
          ) : (
            <Image
              src={controlledHero?.seriesLogoUrl ?? "/images/icon-logo.png"}
              alt="Smartleader"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
          )
        }
        showSeriesBadge={showSeriesBadge}
        renderSeriesLabel={
          isVivara
            ? () => null
            : () => (
                <EditableText
                  textKey="hero.seriesLabel"
                  defaultValue={controlledHero?.seriesLabel ?? (academy ? "Academia" : "Series")}
                  className="text-foreground/80 text-base tracking-[0.4em] font-light uppercase"
                />
              )
        }
        title={controlledHero?.title ?? defaultTitle}
        renderTitle={() => (
          <EditableText
            textKey="hero.title"
            defaultValue={controlledHero?.title ?? defaultTitle}
            className="text-2xl sm:text-5xl md:text-6xl lg:text-[4rem] block"
          />
        )}
        titleLine2={!academy ? "de lideres" : undefined}
        renderTitleLine2={
          !academy
            ? () => (
                <EditableText
                  textKey="hero.titleLine2"
                  defaultValue="de lideres"
                  className="text-2xl sm:text-5xl md:text-6xl lg:text-[4rem]"
                />
              )
            : undefined
        }
        showTopBadge={showTopBadge}
        topBadgeText={controlledHero?.topBadgeText ?? "TOP 10"}
        renderTopBadgeText={() => (
          <EditableText
            textKey="hero.topBadge.text"
            defaultValue={controlledHero?.topBadgeText ?? "TOP 10"}
            className="flex items-center justify-center bg-primary text-primary-foreground text-[11px] font-bold rounded px-2 py-1 leading-none"
          />
        )}
        topBadgeSubtitle={controlledHero?.topBadgeSubtitle ?? "#1 entre seus colaboradores"}
        renderTopBadgeSubtitle={() => (
          <EditableText
            textKey="hero.topBadge.subtitle"
            defaultValue={controlledHero?.topBadgeSubtitle ?? "#1 entre seus colaboradores"}
            className="text-foreground text-sm md:text-lg font-semibold"
          />
        )}
        description={controlledHero?.description ?? defaultDescription}
        renderDescription={() => (
          <EditableText
            textKey="hero.description"
            defaultValue={controlledHero?.description ?? defaultDescription}
            as="p"
            multiline
            className="text-foreground/75 text-sm md:text-base leading-relaxed max-w-lg mb-4 md:mb-6 line-clamp-3 md:line-clamp-none uc-animate uc-fade-up uc-delay-2"
          />
        )}
        showPrimaryButton={showPrimaryButton && (!controlledCollections || studioEditMode || Boolean(academyContentIds?.includes(controlledHero?.primaryContentId ?? '')))}
        primaryButtonText={controlledHero?.primaryButtonText ?? "Começar agora"}
        renderPrimaryLabel={() => (
          <EditableText
            textKey="hero.button.primary"
            defaultValue={controlledHero?.primaryButtonText ?? "Começar agora"}
          />
        )}
        onPrimary={handleHeroPlay}
        showSecondaryButton={showSecondaryButton && (!controlledCollections || studioEditMode || Boolean(academyContentIds?.includes(controlledHero?.secondaryContentId ?? '')))}
        secondaryButtonText={controlledHero?.secondaryButtonText ?? "Saiba mais"}
        renderSecondaryLabel={() => (
          <EditableText
            textKey="hero.button.secondary"
            defaultValue={controlledHero?.secondaryButtonText ?? "Saiba mais"}
          />
        )}
        onSecondary={handleMoreInfo}
        editable={inlineEditEnabled}
        onPickBackground={() => heroBgInputRef.current?.click()}
        onResetBackground={resetHeroBackground}
        canResetBackground={Boolean(controlledHero?.backgroundImage)}
      />
    </EditableSection>
  )

  // Sub-componentes de cada seção (renderizados ordenados via effectiveSectionOrder)
  const tabsRow = (
    <EditableSection
      sectionId="tabs"
      label="Abas (Todos / Conteúdos / Trilhas / Favoritos)"
      pinned
    >
      <LibraryToolbar
        className="mb-6 uc-animate uc-fade-up uc-delay-4"
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab)
          if (!unifiedCatalog) return
          if (tab === "conteudo") setCatalogScope("all")
          if (tab === "conteudos") setCatalogScope("conteudo")
          if (tab === "trilhas") setCatalogScope("trilhas")
        }}
        showConteudosTab={unifiedCatalog}
        conteudoLabel={
          controlledTabs?.conteudoLabel ??
          (unifiedCatalog ? "Todos" : "Todos os conteúdos")
        }
        conteudosLabel={controlledTabs?.conteudosLabel ?? "Conteúdos"}
        trilhasLabel={controlledTabs?.trilhasLabel ?? "Trilhas"}
        favoritosLabel={controlledTabs?.favoritosLabel ?? "Meus Favoritos"}
        showFilter={controlledTabs?.showScopeFilter === true && (unifiedCatalog ? activeTab === "conteudo" : true)}
        filterValue={unifiedCatalog ? catalogScope : progressFilter}
        onFilterChange={(v) => {
          if (unifiedCatalog) {
            if (v === "all" || v === "conteudo" || v === "trilhas") {
              setCatalogScope(v)
            }
            return
          }
          setProgressFilter(v as ProgressFilter)
        }}
        filterOptions={
          unifiedCatalog
            ? [
                { value: "all", label: "Todos" },
                { value: "conteudo", label: "Só conteúdos" },
                { value: "trilhas", label: "Só trilhas" },
              ]
            : undefined
        }
        showEditButton={!academy && !reorderOnlyMode}
        showAddButton={false}
        isEditMode={reorderOnlyMode ? false : isEditMode}
        onToggleEdit={reorderOnlyMode ? undefined : () => setIsEditMode(!isEditMode)}
        editLabel="Editar ordem"
        doneLabel="Concluir"
        addLabel="Adicionar conteúdo"
        onAdd={() => {}}
      />
    </EditableSection>
  )

  // Sub-componentes da aba "Conteúdo": cada um envolto em <EditableSection>
  // para o painel direito poder ocultar/reordenar.
  const editorAction = (sectionId: string, label: string, description?: string) => studioEditMode && onEditSection ? <div className={studioStyles.notice}>
    {description && <p>{description}</p>}
    <button type="button" onClick={(event) => { event.stopPropagation(); onEditSection?.(sectionId) }}>{label}</button>
  </div> : null

  const destaquesSection = !studioEditMode && destacadosLideranca.length === 0 ? null : (
    <EditableSection sectionId="destaques" label="Destaques (carrossel)">
      <div className="mb-10 uc-animate uc-fade-up uc-delay-5">
        <EditableText
          textKey="destaques.title"
          defaultValue="Destaques"
          as="h2"
          className="text-foreground text-xl font-bold mb-1"
        />
        <EditableText
          textKey="destaques.subtitle"
          defaultValue="Conteúdos selecionados pela academia"
          as="p"
          className="text-muted-foreground text-sm mb-4"
        />
        {editorAction('destaques', 'Gerenciar destaques', destacadosLideranca.length === 0 ? 'Escolha quais conteúdos destacar. A seção fica oculta para o aluno enquanto estiver vazia.' : `${destacadosLideranca.length} conteúdo(s) selecionados pela academia. Adicione, remova ou ordene no painel de propriedades.`)}
        <HighlightStrip staticLayout={studioEditMode || destacadosLideranca.length < 4}>
          {destacadosLideranca.map((content, idx) => (
            <FeaturedContentCard
              key={content.id}
              style={studioEditMode || destacadosLideranca.length < 4 ? { width: '100%' } : undefined}
              thumbnail={
                controlledContentImageOverrides?.[`content.${content.id}.image`] ??
                (
                companyTheme === "vivara" && content.jewelryThumbnail
                  ? content.jewelryThumbnail
                  : getCompanyThumbnail(companyTheme, idx % destacadosLideranca.length) || content.heroImage)
              }
              title={controlledTextOverrides?.[`content.${content.id}.title`] ?? content.title}
              subtitle={controlledTextOverrides?.[`content.${content.id}.subtitle`] ?? content.subtitle}
              episodeCount={content.episodes.length}
              viewerCount={content.match * 24}
              showFavoriteButton={!studioEditMode}
              isFavorite={isFavorite(content.id)}
              onToggleFavorite={() => toggleFavorite(content.id)}
              onSelect={() => studioEditMode && onEditSection ? onEditSection(`destaques::content/${content.id}`) : handleSelect(content)}
              priorityImage={idx < 3}
            />
          ))}
        </HighlightStrip>
      </div>
    </EditableSection>
  )

  const continueWatchingSection = !studioEditMode && continueWatchingFiltered.length === 0 ? null : (
    <EditableSection sectionId="continue-watching" label="Continue sua jornada">
      <div className="uc-animate uc-fade-up uc-delay-6">
        {editorAction('continue-watching', 'Configurar seção pessoal', 'Automático por aluno: conteúdos desta academia em andamento. A prévia usa progresso demonstrativo; não é uma seleção editorial.')}
        <ContentRow
          title="Continue sua Jornada"
          subtitle="Retome de onde parou"
          items={continueWatchingFiltered}
          onSelect={handleSelect}
          showProgress
          isVivaraLight={isVivaraLight}
          companyTheme={companyTheme}
          isEditMode={isEditMode}
          showFavoriteButton={!studioEditMode}
          showHeartOnHoverOnly
          isFavorite={isFavorite}
          onToggleFavorite={(c) => toggleFavorite(c.id)}
          studioEditMode={inlineEditEnabled}
          rowKey="continue-watching"
          controlledOrder={controlledRowOrders?.["continue-watching"]}
          onOrderChange={(next) => handleRowOrderChange("continue-watching", next)}
        />
      </div>
    </EditableSection>
  )

  const orderedVisibleCategories = useMemo(() => {
    const byId = new Map(courseCategories.map((c) => [c.id, c]))
    const saved = controlledCategoryRowOrder
    const base =
      saved && saved.length > 0 ? saved : courseCategories.map((c) => c.id)
    const seen = new Set<string>()
    const ordered: string[] = []
    for (const id of base) {
      if (byId.has(id) && !seen.has(id)) {
        ordered.push(id)
        seen.add(id)
      }
    }
    for (const cat of courseCategories) {
      if (!seen.has(cat.id)) ordered.push(cat.id)
    }
    return ordered
      .filter((id) => controlledCategoryRowVisibility?.[id] !== false)
      .map((id) => byId.get(id)!)
  }, [controlledCategoryRowOrder, controlledCategoryRowVisibility, courseCategories])

  const categoryRowsSection = !studioEditMode && orderedVisibleCategories.every((cat) => filterByProgress(getContentsByIds(controlledCollections ? collections.categoryContentIds[cat.id] ?? [] : restrictToAttached(cat.contentIds))).length === 0) ? null : (
    <EditableSection sectionId="category-rows" label="Linhas por categoria">
      <>
        {editorAction('category-rows', 'Configurar categorias', academyContentIds?.length === 0 ? 'Nenhum conteúdo vinculado. Use Conteúdos no cabeçalho ou adicione um destaque para começar.' : 'Estas linhas organizam os conteúdos vinculados à academia pelas categorias do catálogo.')}
        <div className="mb-4 uc-animate uc-fade-up uc-delay-5">
          <EditableText
            textKey="category-rows.title"
            defaultValue="Explore por categoria"
            as="h2"
            className="text-foreground text-xl font-bold mb-1"
          />
          <EditableText
            textKey="category-rows.subtitle"
            defaultValue="Linhas horizontais agrupando conteúdos por categoria"
            as="p"
            className="text-muted-foreground text-sm"
          />
        </div>
        {orderedVisibleCategories.map((cat, catIdx) => {
          const itemsRaw = getContentsByIds(controlledCollections ? collections.categoryContentIds[cat.id] ?? [] : restrictToAttached(cat.contentIds))
          const items = filterByProgress(itemsRaw)
          if (items.length === 0) return null
          const titleOverride =
            controlledTextOverrides?.[`row.category.${cat.id}.title`]
          return (
            <div
              key={cat.id}
              data-category-row={cat.id}
              className={`uc-animate uc-fade-up uc-delay-${Math.min(catIdx + 6, 7)}`}
            >
              <ContentRow
                title={titleOverride ?? cat.label}
                subtitle={controlledTextOverrides?.[`row.category.${cat.id}.subtitle`]}
                items={items}
                onSelect={handleSelect}
                isVivaraLight={isVivaraLight}
                companyTheme={companyTheme}
                isEditMode={isEditMode}
                showFavoriteButton={!studioEditMode}
                showHeartOnHoverOnly
                isFavorite={isFavorite}
                onToggleFavorite={(c) => toggleFavorite(c.id)}
                studioEditMode={inlineEditEnabled}
                rowKey={`category.${cat.id}`}
                controlledOrder={controlledCollections?.categoryContentIds?.[cat.id] ? undefined : controlledRowOrders?.[`category.${cat.id}`]}
                onOrderChange={(next) =>
                  handleRowOrderChange(`category.${cat.id}`, next)
                }
              />
            </div>
          )
        })}
      </>
    </EditableSection>
  )

  // Aba "Conteúdo" — render ordenado das 3 sub-seções via effectiveSectionOrder
  const conteudoTabSectionsMap: Record<string, React.ReactNode> = {
    "destaques": destaquesSection,
    "continue-watching": continueWatchingSection,
    "category-rows": categoryRowsSection,
  }
  const conteudoTabIds = ["destaques", "continue-watching", "category-rows"]
  const conteudoTabOrder = [
    ...effectiveSectionOrder.filter((id) => conteudoTabIds.includes(id)),
    ...conteudoTabIds.filter(
      (id) => !effectiveSectionOrder.includes(id),
    ),
  ]

  // Aba "Trilhas" · quando `academyTrailIds` está definido, restringe ao curado.
  const academyTrailsFiltered = useMemo(() => {
    if (!academyTrailIds) return learningTrails
    const set = new Set(academyTrailIds)
    return learningTrails.filter((t) => set.has(t.id))
  }, [academyTrailIds, learningTrails])
  const featuredTrails = controlledCollections ? collections.featuredTrailIds.flatMap((id) => academyTrailsFiltered.filter((trail) => trail.id === id)) : academyTrailsFiltered.slice(0, 1)
  const gridTrails = controlledCollections ? collections.gridTrailIds.flatMap((id) => academyTrailsFiltered.filter((trail) => trail.id === id)) : academyTrailsFiltered.slice(1)

  // Aba "Trilhas"
  const trilhasFeaturedSection = !studioEditMode && featuredTrails.length === 0 ? null : (
    <EditableSection sectionId="trilhas-featured" label="Trilha em destaque">
      <div className="mb-4">
        <EditableText
          textKey="trilhas-featured.title"
          defaultValue="Trilha em destaque"
          as="h2"
          className="text-foreground text-xl font-bold mb-1"
        />
        <EditableText
          textKey="trilhas-featured.subtitle"
          defaultValue="A principal jornada de aprendizado da academia"
          as="p"
          className="text-muted-foreground text-sm mb-4"
        />
      </div>
      {editorAction('trilhas-featured', 'Gerenciar trilhas em destaque', 'Escolha as jornadas que terão evidência nesta academia.')}
      {featuredTrails.map((featured) => {
        const primaryThumbSrc = getCompanyThumbnail(companyTheme, 0) || featured.thumbnail
        const trailHighlightSrcDefault = primaryThumbSrc === heroImage
          ? (getCompanyThumbnail(companyTheme, 1) ?? featured.thumbnail)
          : primaryThumbSrc
        return (
          <FeaturedTrailCard
            key={featured.id}
            trail={featured}
            defaultThumbnail={trailHighlightSrcDefault}
            onSelect={() => setSelectedTrail(featured)}
          />
        )
      })}
    </EditableSection>
  )

  const trilhasGridSection = !studioEditMode && gridTrails.length === 0 ? null : (
    <EditableSection sectionId="trilhas-grid" label="Grid de trilhas">
      <div className="mb-4">
        <EditableText
          textKey="trilhas-grid.title"
          defaultValue="Outras trilhas"
          as="h2"
          className="text-foreground text-xl font-bold mb-1"
        />
        <EditableText
          textKey="trilhas-grid.subtitle"
          defaultValue="Explore as demais trilhas disponíveis"
          as="p"
          className="text-muted-foreground text-sm mb-4"
        />
      </div>
      {editorAction('trilhas-grid', 'Gerenciar trilhas da seção', 'Controle as trilhas exibidas e sua ordem. Remover da seção não exclui a trilha.')}
      <div className="grid grid-cols-1 @[480px]:grid-cols-2 @[900px]:grid-cols-4 gap-3 md:gap-4 uc-animate uc-fade-up uc-delay-6">
        {gridTrails.map((trail, idx) => (
          <TrailGridCard
            key={trail.id}
            trail={trail}
            defaultThumbnail={getCompanyThumbnail(companyTheme, idx + 1) || trail.thumbnail}
            onSelect={() => setSelectedTrail(trail)}
          />
        ))}
      </div>
    </EditableSection>
  )

  const trilhasTabIds = ["trilhas-featured", "trilhas-grid"]
  const trilhasTabSectionsMap: Record<string, React.ReactNode> = {
    "trilhas-featured": trilhasFeaturedSection,
    "trilhas-grid": trilhasGridSection,
  }
  const trilhasTabOrder = [
    ...effectiveSectionOrder.filter((id) => trilhasTabIds.includes(id)),
    ...trilhasTabIds.filter(
      (id) => !effectiveSectionOrder.includes(id),
    ),
  ]

  // Aba "Favoritos"
  const favoritosSection = (
    <EditableSection sectionId="favoritos" label="Meus favoritos">
      <div className="pb-12">
        <div className="mb-4">
          <EditableText
            textKey="favoritos.title"
            defaultValue="Meus Favoritos"
            as="h2"
            className="text-foreground text-xl font-bold mb-1"
          />
          <EditableText
            textKey="favoritos.subtitle"
            defaultValue="Conteúdos que você marcou com o coração aparecem aqui."
            as="p"
            className="text-muted-foreground text-sm"
          />
        </div>
        {favoritedContents.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <Heart className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <EditableText
              textKey="favoritos.empty.title"
              defaultValue={controlledFavoritesEmpty?.title ?? "Nenhum conteúdo favoritado"}
              as="h2"
              className="text-foreground font-bold text-lg mb-2"
            />
            <EditableText
              textKey="favoritos.empty.description"
              defaultValue={
                controlledFavoritesEmpty?.description ??
                "Ao abrir um conteúdo, clique no coração no topo para adicioná-lo aos favoritos. Ele aparecerá aqui."
              }
              as="p"
              multiline
              className="text-muted-foreground text-sm max-w-sm mx-auto"
            />
          </div>
        ) : (
          <ContentRow
            title="Meus Favoritos"
            showTitle={false}
            items={favoritedContents}
            onSelect={handleSelect}
            showProgress
            isVivaraLight={isVivaraLight}
            companyTheme={companyTheme}
            showFavoriteButton={!studioEditMode}
            isFavorite={isFavorite}
            onToggleFavorite={(content) => toggleFavorite(content.id)}
            studioEditMode={inlineEditEnabled}
            rowKey="favoritos"
            controlledOrder={controlledRowOrders?.["favoritos"]}
            onOrderChange={(next) => handleRowOrderChange("favoritos", next)}
          />
        )}
      </div>
    </EditableSection>
  )

  // Render do shell (sem providers ainda)
  // Universidade: abas exclusivas. Academia: Todos + Conteúdos + Trilhas
  // (+ filtro de escopo na aba Todos) · Favoritos permanece separado.
  // A `sectionOrder` define a ordem DENTRO do que está visível.
  const showContentBlocks =
    activeTab === "conteudos" ||
    (activeTab === "conteudo" &&
      (!unifiedCatalog || catalogScope === "all" || catalogScope === "conteudo"))
  const showTrailBlocks =
    activeTab === "trilhas" ||
    (activeTab === "conteudo" &&
      unifiedCatalog &&
      (catalogScope === "all" || catalogScope === "trilhas"))

  const libraryIds = [...conteudoTabIds, ...trilhasTabIds]
  const librarySectionOrder =
    unifiedCatalog && showContentBlocks && showTrailBlocks
      ? [
          ...effectiveSectionOrder.filter((id) => libraryIds.includes(id)),
          ...libraryIds.filter((id) => !effectiveSectionOrder.includes(id)),
        ]
      : null

  const librarySectionsMap: Record<string, React.ReactNode> = {
    ...conteudoTabSectionsMap,
    ...trilhasTabSectionsMap,
  }

  const shell = (
    <>
      <div className="relative w-full h-[calc(100vh-3rem)] overflow-y-auto hide-scrollbar">
        {/* Hero banner */}
        {isSectionVisible("hero") && heroSection}

        {/* Content rows */}
        <div className="relative z-10 px-4 md:px-8 mx-auto w-full max-w-[1440px] pb-12">
          {/* Tabs row */}
          {isSectionVisible("tabs") && tabsRow}

          {librarySectionOrder
            ? librarySectionOrder.map((id) =>
                isSectionVisible(id) ? (
                  <React.Fragment key={id}>{librarySectionsMap[id]}</React.Fragment>
                ) : null,
              )
            : null}

          {!librarySectionOrder && showContentBlocks
            ? conteudoTabOrder.map((id) =>
                isSectionVisible(id) ? (
                  <React.Fragment key={id}>{conteudoTabSectionsMap[id]}</React.Fragment>
                ) : null,
              )
            : null}

          {!librarySectionOrder && showTrailBlocks
            ? trilhasTabOrder.map((id) =>
                isSectionVisible(id) ? (
                  <React.Fragment key={id}>{trilhasTabSectionsMap[id]}</React.Fragment>
                ) : null,
              )
            : null}

          {activeTab === "favoritos" &&
            isSectionVisible("favoritos") &&
            favoritosSection}
        </div>
      </div>

      {/* Content detail -- VideoDetailModal (bottom sheet on mobile) */}
      <VideoDetailModal
        content={selectedContent}
        onClose={() => setSelectedContent(null)}
        onPlayEpisode={handlePlayEpisode}
      />

      {/* Trail detail -- only for "Iniciar trilha" */}
      {selectedTrail && (
        <TrailDetailView
          trail={selectedTrail}
          onClose={() => setSelectedTrail(null)}
        />
      )}

      {/* Video Player */}
      <VideoPlayerModal
        episode={playerEpisode}
        content={playerContent}
        onClose={handleClosePlayer}
        onNextEpisode={hasNextEpisode ? handleNextEpisode : undefined}
        onPlayEpisode={playerContent ? (ep: Episode) => {
          setPlayerEpisode(ep)
        } : undefined}
      />
    </>
  )

  // Wrapper com providers (apenas em studioEditMode)
  if (!studioEditMode) {
    return shell
  }

  return (
    <EditableTextProvider
      isEditing={inlineEditEnabled}
      overrides={controlledTextOverrides}
      onOverridesChange={onTextOverridesChange}
      hiddenKeys={controlledHiddenTextKeys}
    >
      <EditableImageProvider
        isEditing={inlineEditEnabled}
        overrides={controlledContentImageOverrides}
        onOverridesChange={onContentImageOverridesChange}
      >
        <EditableSectionProvider
          isEditing={studioEditMode}
          reorderOnly={reorderOnlyMode}
          visibility={controlledSectionVisibility}
          onVisibilityChange={onSectionVisibilityChange}
          orderedSectionIds={effectiveSectionOrder}
          onSectionOrderChange={onSectionOrderChange}
          selectedSectionId={selectedSectionId}
          onEditSection={onEditSection}
          onLocateSection={onLocateSection}
        >
          {shell}
        </EditableSectionProvider>
      </EditableImageProvider>
    </EditableTextProvider>
  )
}

/* --------- Sub-componentes da aba Trilhas (extraídos para usar useEditableImage) --------- */

interface FeaturedTrailCardProps {
  trail: LearningTrail
  defaultThumbnail: string
  onSelect: () => void
}

function FeaturedTrailCard({ trail, defaultThumbnail, onSelect }: FeaturedTrailCardProps) {
  const { edit } = useSectionEditor()
  const { value: tags } = useEditableText(`trilha.${trail.id}.tags`, JSON.stringify(trail.tags))
  const { value: level } = useEditableText(`trilha.${trail.id}.level`, trail.level)
  const { url: thumbUrl } = useEditableImage(`trilha.${trail.id}.thumbnail`, defaultThumbnail)
  return (
    <UIFeaturedTrailCard
      thumbnail={thumbUrl}
      title={trail.title}
      description={trail.description}
      level={level}
      tags={parseCopyList(tags, trail.tags)}
      courses={trail.courses}
      duration={trail.duration}
      enrolled={trail.enrolled}
      progress={trail.progress ?? 0}
      badgeLabel="Destaque"
      onSelect={() => edit ? edit(`trilhas-featured::trail/${trail.id}`) : onSelect()}
      renderTitle={() => (
        <EditableText
          textKey={`trilha.${trail.id}.title`}
          defaultValue={trail.title}
          as="h2"
          className="text-white font-extrabold text-xl md:text-2xl mb-1.5 text-balance"
        />
      )}
      renderDescription={() => (
        <EditableText
          textKey={`trilha.${trail.id}.description`}
          defaultValue={trail.description}
          as="p"
          multiline
          className="text-white/70 text-xs md:text-sm max-w-xl mb-3 leading-relaxed"
        />
      )}
    />
  )
}

interface TrailGridCardProps {
  trail: LearningTrail
  defaultThumbnail: string
  onSelect: () => void
}

function TrailGridCard({ trail, defaultThumbnail, onSelect }: TrailGridCardProps) {
  const { edit } = useSectionEditor()
  const { value: tags } = useEditableText(`trilha.${trail.id}.tags`, JSON.stringify(trail.tags))
  const { value: level } = useEditableText(`trilha.${trail.id}.level`, trail.level)
  const { url: thumbUrl } = useEditableImage(`trilha.${trail.id}.thumbnail`, defaultThumbnail)
  return (
    <UITrailCard
      thumbnail={thumbUrl}
      title={trail.title}
      description={trail.description}
      tags={parseCopyList(tags, trail.tags)}
      level={level === 'Iniciante' || level === 'Avancado' ? level : 'Intermediario'}
      courses={trail.courses}
      duration={trail.duration}
      enrolled={trail.enrolled}
      progress={trail.progress ?? 0}
      onClick={() => edit ? edit(`trilhas-grid::trail/${trail.id}`) : onSelect()}
      renderTitle={() => (
        <EditableText
          textKey={`trilha.${trail.id}.title`}
          defaultValue={trail.title}
          as="h3"
          className="text-foreground font-bold text-sm mb-1.5 line-clamp-2 text-balance"
        />
      )}
      renderDescription={() => (
        <EditableText
          textKey={`trilha.${trail.id}.description`}
          defaultValue={trail.description}
          as="p"
          multiline
          className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2 flex-1"
        />
      )}
    />
  )
}
