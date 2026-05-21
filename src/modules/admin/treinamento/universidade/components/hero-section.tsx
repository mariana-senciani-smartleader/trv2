
import React, { useState, useCallback, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import { Play, Info, Pencil, Plus, BookOpen, Route, Clock, Users, Trophy, Signal, ArrowRight, ChevronLeft, ChevronRight, ListFilter, Heart, ImagePlus, RotateCcw } from "lucide-react"
import {
  videoContents,
  trendingContents,
  extraContents,
  continueWatchingContents,
  courseCategories,
  learningTrails,
} from "@/lib/content-data"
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
import { cn } from "@/lib/utils"
import { EditableText, EditableTextProvider } from "@/components/editable-text-context"
import { EditableImageProvider, useEditableImage } from "@/components/editable-image-context"
import { EditableSection, EditableSectionProvider } from "@/components/editable-section-context"
import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import type { AcademyContentState } from "@/lib/studio/studio-types"

/* --------- Featured content carousel (Destaques — auto-scroll infinito suave) --------- */
function FeaturedContentCarousel({
  items,
  onSelect,
  isVivaraLight = false,
  companyTheme,
  isFavorite,
  onToggleFavorite,
}: {
  items: VideoContent[]
  onSelect: (content: VideoContent) => void
  isVivaraLight?: boolean
  companyTheme?: string
  isFavorite?: (id: string) => boolean
  onToggleFavorite?: (content: VideoContent) => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const posRef = useRef(0)
  const rafRef = useRef<number>(0)

  // Velocidade de scroll automático (px por frame ~60fps)
  const SPEED = 0.45

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const step = () => {
      if (!pausedRef.current && track) {
        posRef.current += SPEED
        // Pega a largura total do conjunto original (metade do track duplicado)
        const halfWidth = track.scrollWidth / 2
        if (posRef.current >= halfWidth) posRef.current -= halfWidth
        track.style.transform = `translateX(-${posRef.current}px)`
      }
      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  if (items.length === 0) return null

  // Duplica os items para criar loop contínuo
  const loopItems = [...items, ...items]

  const CardItem = ({ content, idx }: { content: VideoContent; idx: number }) => (
    <button
      type="button"
      onClick={() => onSelect(content)}
      className="group/card relative flex-shrink-0 w-[85vw] sm:w-[340px] md:w-[380px] lg:w-[420px] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl focus-visible:ring-2 focus-visible:ring-primary text-left"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <Image
          src={
            companyTheme === "vivara" && content.jewelryThumbnail
              ? content.jewelryThumbnail
              : getCompanyThumbnail(companyTheme, idx % items.length) || content.heroImage
          }
          alt={content.title}
          fill
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 380px, 420px"
          className="object-cover transition-transform duration-700 group-hover/card:scale-110"
          priority={idx < 3}
          loading={idx < 3 ? "eager" : "lazy"}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

        <div className="absolute top-3 left-3 z-10">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/90 text-primary-foreground text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
            Destaque
          </span>
        </div>

        {isFavorite && onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(content) }}
            className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 group-hover/card:opacity-100 transition-opacity hover:bg-black/70"
            aria-label={isFavorite(content.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <Heart className={cn("h-4 w-4", isFavorite(content.id) && "fill-current text-red-400")} />
          </button>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 z-10">
          <h3 className="text-white text-base md:text-lg font-bold leading-tight text-balance drop-shadow-lg mb-1">
            {content.title}
          </h3>
          <p className="text-white/75 text-xs md:text-sm line-clamp-2 leading-relaxed drop-shadow-md">
            {content.subtitle}
          </p>
          <div className="flex items-center gap-3 mt-2.5">
            <span className="flex items-center gap-1 text-white/60 text-[10px]">
              <BookOpen className="h-3 w-3" />
              {content.episodes.length} episódios
            </span>
            <span className="flex items-center gap-1 text-white/60 text-[10px]">
              <Users className="h-3 w-3" />
              {(content.match * 24).toLocaleString("pt-BR")}
            </span>
          </div>
        </div>
      </div>
    </button>
  )

  return (
    <div
      className="relative overflow-hidden -mx-4 md:mx-0"
      onMouseEnter={() => { pausedRef.current = true }}
      onMouseLeave={() => { pausedRef.current = false }}
      onTouchStart={() => { pausedRef.current = true }}
      onTouchEnd={() => { pausedRef.current = false }}
    >
      {/* Gradientes laterais para suavizar as bordas */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 md:w-20 z-10 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 md:w-20 z-10 bg-gradient-to-l from-background to-transparent" />

      {/* Track duplicado para loop contínuo */}
      <div
        ref={trackRef}
        className="flex gap-4 pb-2 will-change-transform"
        style={{ width: "max-content" }}
      >
        {loopItems.map((content, i) => (
          <CardItem key={`${content.id}-${i}`} content={content} idx={i} />
        ))}
      </div>
    </div>
  )
}

interface HeroSectionProps {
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
  controlledHero?: AcademyContentState["hero"]
  onHeroChange?: (next: AcademyContentState["hero"]) => void
  controlledTabs?: AcademyContentState["tabs"]
  onTabsChange?: (next: AcademyContentState["tabs"]) => void
  controlledFavoritesEmpty?: AcademyContentState["favoritesEmpty"]
  onFavoritesEmptyChange?: (next: AcademyContentState["favoritesEmpty"]) => void
  controlledTextOverrides?: Record<string, string>
  onTextOverridesChange?: (next: Record<string, string>) => void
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
}

const ACADEMY_SECTION_IDS = ACADEMY_SECTIONS.map((s) => s.id)
const PINNED_SECTION_IDS = ACADEMY_SECTIONS.filter((s) => s.pinned).map((s) => s.id)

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
  academy,
  company,
  isVivaraLight = false,
  companyTheme,
  studioEditMode = false,
  controlledHero,
  onHeroChange,
  controlledTabs,
  onTabsChange,
  controlledFavoritesEmpty,
  onFavoritesEmptyChange,
  controlledTextOverrides,
  onTextOverridesChange,
  controlledContentImageOverrides,
  onContentImageOverridesChange,
  controlledSectionVisibility,
  onSectionVisibilityChange,
  controlledSectionOrder,
  onSectionOrderChange,
  controlledRowOrders,
  onRowOrdersChange,
}: HeroSectionProps) {
  // Helper: handler de reordenação por rowKey
  const handleRowOrderChange = useCallback(
    (rowKey: string, next: string[]) => {
      onRowOrdersChange?.({ ...(controlledRowOrders ?? {}), [rowKey]: next })
    },
    [controlledRowOrders, onRowOrdersChange],
  )
  const isVivara = companyTheme === "vivara"
  const isSmartleader = !company || company.theme === "default"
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
  const heroBgIsDataUrl = heroImage.startsWith("data:")
  const heroBgInputRef = useRef<HTMLInputElement>(null)

  const [selectedContent, setSelectedContent] = useState<VideoContent | null>(null)

  // Video player state
  const [playerEpisode, setPlayerEpisode] = useState<Episode | null>(null)
  const [playerContent, setPlayerContent] = useState<VideoContent | null>(null)

  // Tabs and edit mode
  const [activeTab, setActiveTab] = useState<"conteudo" | "trilhas" | "favoritos">("conteudo")
  const [isEditMode, setIsEditMode] = useState(false)

  // Defaults para estado controlado pelo studio
  const showSeriesBadge = controlledHero?.showSeriesBadge !== false
  const showTopBadge = controlledHero?.showTopBadge !== false
  const showPrimaryButton = controlledHero?.showPrimaryButton !== false
  const showSecondaryButton = controlledHero?.showSecondaryButton !== false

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
    []
  )
  const favoritedContents = useMemo(
    () => Array.from(favoriteIds).map((id) => allContentsDedup.find((c) => c.id === id)).filter(Boolean) as VideoContent[],
    [favoriteIds, allContentsDedup]
  )

  // Trail detail view
  const [selectedTrail, setSelectedTrail] = useState<LearningTrail | null>(null)

  // Filtro por progresso (dentro da academia): Todos / Em andamento / Não começados
  const [progressFilter, setProgressFilterState] = useState<ProgressFilter>("all")
  useEffect(() => {
    setProgressFilterState(getProgressFilter())
  }, [])
  const setProgressFilter = useCallback((filter: ProgressFilter) => {
    persistProgressFilter(filter)
    setProgressFilterState(filter)
  }, [])

  const filterByProgress = useCallback(
    <T extends { id: string }>(items: T[]): T[] => {
      if (progressFilter === "all") return items
      return items.filter((item) =>
        matchesProgressFilter(getProgress(item.id), progressFilter)
      )
    },
    [progressFilter]
  )

  // Resolve contents by IDs
  const allContents = [...videoContents, ...trendingContents, ...extraContents]
  const getContentsByIds = (ids: string[]) => ids.map((id) => allContents.find((c) => c.id === id)).filter(Boolean) as VideoContent[]

  const handleSelect = (content: VideoContent) => {
    setSelectedContent(content)
  }

  const handleMoreInfo = () => {
    setSelectedContent(videoContents[0])
  }

  const handleClose = () => {
    setSelectedContent(null)
  }

  // Play first episode of hero content
  const handleHeroPlay = () => {
    const content = videoContents[0]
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

  // Play first episode directly from content card
  const handleDirectPlay = useCallback((content: VideoContent) => {
    setPlayerContent(content)
    setPlayerEpisode(content.episodes[0])
  }, [])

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
  }, [academy])

  const destacadosRaw = academyCourseCategory
    ? getContentsByIds(academyCourseCategory.contentIds)
    : [...videoContents.slice(0, 3), ...trendingContents.slice(0, 2)]
  const destacadosLideranca = useMemo(
    () => filterByProgress(destacadosRaw),
    [destacadosRaw, filterByProgress]
  )

  const continueWatchingFiltered = useMemo(
    () => filterByProgress(continueWatchingContents),
    [filterByProgress]
  )

  const defaultTitle = isVivara
    ? academy ? academy.name.replace("Academia de ", "") : "Life Vivara"
    : academy ? academy.name.replace("Academia de ", "") : "Desenvolvimento"
  const defaultDescription = academy
    ? academy.description
    : "Desenvolva as competencias essenciais de lideranca para inspirar equipes, tomar decisoes estrategicas e construir uma cultura organizacional de alto desempenho."

  const heroSection = (
    <EditableSection sectionId="hero" label="Banner" pinned>
      <section className="relative w-full uc-animate uc-fade-in uc-delay-0">
        {/* Background image — contextual to selected company when set */}
        <div className="absolute inset-0">
          <Image
            key={heroImage}
            src={heroImage}
            alt={academy ? academy.name : "Desenvolvimento de lideres"}
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
            unoptimized={heroBgIsDataUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/15 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/25 via-transparent to-transparent" />
        </div>

        {/* Edit overlay para trocar foto de fundo (só studio edit mode) */}
        {studioEditMode && (
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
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
            <button
              type="button"
              onClick={() => heroBgInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-violet-600/90 hover:bg-violet-600 backdrop-blur-md border border-white/15 shadow-xl transition-colors"
              title="Trocar foto de fundo"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              Trocar foto de fundo
            </button>
            {controlledHero?.backgroundImage && (
              <button
                type="button"
                onClick={resetHeroBackground}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 shadow-xl transition-colors"
                title="Voltar à foto original"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Voltar
              </button>
            )}
          </div>
        )}

        {/* Hero content */}
        <div className="relative z-10 flex flex-col pt-8 md:pt-10 pb-4 md:pb-10 px-4 md:px-8 mx-auto w-full max-w-[1440px]">
          <div className="max-w-2xl">
            {/* Series badge / Life Vivara logo */}
            {showSeriesBadge && (
              <div className="flex items-center gap-3 mb-3 md:mb-5 uc-animate uc-slide-right uc-delay-0">
                {isVivara ? (
                  <Image
                    src="/images/life-vivara-logo.png"
                    alt="Life by Vivara"
                    width={140}
                    height={60}
                    className="h-12 w-auto object-contain"
                    style={isVivaraLight ? { filter: "invert(0)" } : { filter: "invert(1)" }}
                  />
                ) : (
                  <>
                    <Image
                      src="/images/icon-logo.png"
                      alt="Smartleader"
                      width={36}
                      height={36}
                      className="h-9 w-9 object-contain"
                    />
                    <EditableText
                      textKey="hero.seriesLabel"
                      defaultValue={controlledHero?.seriesLabel ?? "Series"}
                      className="text-foreground/80 text-base tracking-[0.4em] font-light uppercase"
                    />
                  </>
                )}
              </div>
            )}

            {/* Title */}
            <h1 className="text-foreground font-extrabold leading-[1.0] mb-2 md:mb-5 uc-animate uc-fade-up uc-delay-1">
              <EditableText
                textKey="hero.title"
                defaultValue={controlledHero?.title ?? defaultTitle}
                className="text-2xl sm:text-5xl md:text-6xl lg:text-[4rem] block"
              />
              {!academy && (
                <span className="flex items-center gap-6 mt-1">
                  <EditableText
                    textKey="hero.titleLine2"
                    defaultValue="de lideres"
                    className="text-2xl sm:text-5xl md:text-6xl lg:text-[4rem]"
                  />
                  <span className="hidden sm:block w-28 h-[3px] bg-foreground mt-3" />
                </span>
              )}
            </h1>

            {/* Top 10 badge */}
            {showTopBadge && (
              <div className="flex items-center gap-2.5 mb-5 uc-animate uc-fade-up uc-delay-2">
                <EditableText
                  textKey="hero.topBadge.text"
                  defaultValue={controlledHero?.topBadgeText ?? "TOP 10"}
                  className="flex items-center justify-center bg-primary text-primary-foreground text-[11px] font-bold rounded px-2 py-1 leading-none"
                />
                <EditableText
                  textKey="hero.topBadge.subtitle"
                  defaultValue={controlledHero?.topBadgeSubtitle ?? "#1 entre seus colaboradores"}
                  className="text-foreground text-sm md:text-lg font-semibold"
                />
              </div>
            )}

            {/* Description */}
            <EditableText
              textKey="hero.description"
              defaultValue={controlledHero?.description ?? defaultDescription}
              as="p"
              multiline
              className="text-foreground/75 text-sm md:text-base leading-relaxed max-w-lg mb-4 md:mb-6 line-clamp-3 md:line-clamp-none uc-animate uc-fade-up uc-delay-2"
            />

            {/* Buttons */}
            <div className="flex items-center gap-2 md:gap-3 uc-animate uc-fade-up uc-delay-3">
              {showPrimaryButton && (
                <button
                  type="button"
                  onClick={handleHeroPlay}
                  className="flex items-center justify-center gap-2 rounded-full border border-foreground/30 bg-transparent px-5 md:px-8 py-2.5 md:py-3 text-xs md:text-sm font-medium text-foreground hover:bg-foreground/10 transition-colors"
                >
                  <Play className="h-4 w-4 fill-foreground" />
                  <EditableText
                    textKey="hero.button.primary"
                    defaultValue={controlledHero?.primaryButtonText ?? "Play Right now"}
                    className="hidden sm:inline"
                  />
                  <span className="sm:hidden">Play</span>
                </button>
              )}
              {showSecondaryButton && (
                <button
                  type="button"
                  onClick={handleMoreInfo}
                  className="flex items-center justify-center gap-2 rounded-full bg-secondary/80 border border-border px-5 md:px-8 py-2.5 md:py-3 text-xs md:text-sm font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <Info className="h-4 w-4" />
                  <EditableText
                    textKey="hero.button.secondary"
                    defaultValue={controlledHero?.secondaryButtonText ?? "More info"}
                    className="hidden sm:inline"
                  />
                  <span className="sm:hidden">Info</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </EditableSection>
  )

  // Sub-componentes de cada seção (renderizados ordenados via effectiveSectionOrder)
  const tabsRow = (
    <EditableSection sectionId="tabs" label="Abas (Conteúdo / Trilhas / Favoritos)">
      <div className="flex flex-wrap items-center gap-3 mb-6 uc-animate uc-fade-up uc-delay-4">
            {/* Conteúdo / Trilhas tabs */}
            <div className="flex items-center gap-1 rounded-lg bg-secondary/60 border border-border p-0.5 md:p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab("conteudo")}
                className={`flex items-center gap-1.5 px-5 md:px-4 py-2.5 md:py-1.5 rounded-lg md:rounded-md text-sm md:text-sm font-medium transition-all ${
                  activeTab === "conteudo"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="h-4 w-4 md:h-3.5 md:w-3.5" />
                <EditableText
                  textKey="tabs.conteudo"
                  defaultValue={controlledTabs?.conteudoLabel ?? "Conteúdo"}
                />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("trilhas")}
                className={`flex items-center gap-1.5 px-5 md:px-4 py-2.5 md:py-1.5 rounded-lg md:rounded-md text-sm md:text-sm font-medium transition-all ${
                  activeTab === "trilhas"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Route className="h-4 w-4 md:h-3.5 md:w-3.5" />
                <EditableText
                  textKey="tabs.trilhas"
                  defaultValue={controlledTabs?.trilhasLabel ?? "Trilhas"}
                />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("favoritos")}
                className={`flex items-center gap-1.5 px-5 md:px-4 py-2.5 md:py-1.5 rounded-lg md:rounded-md text-sm md:text-sm font-medium transition-all ${
                  activeTab === "favoritos"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Heart className="h-4 w-4 md:h-3.5 md:w-3.5" />
                <EditableText
                  textKey="tabs.favoritos"
                  defaultValue={controlledTabs?.favoritosLabel ?? "Meus Favoritos"}
                />
              </button>
            </div>

            {/* Filtro por progresso (dropdown) — só na aba Conteúdo */}
            {activeTab === "conteudo" && (
              <div className="flex items-center gap-2">
                <ListFilter className="h-4 w-4 text-muted-foreground shrink-0" />
                <select
                  value={progressFilter}
                  onChange={(e) => setProgressFilter(e.target.value as ProgressFilter)}
                  className={cn(
                    "rounded-lg border border-border bg-secondary/60 px-3 py-2 text-sm font-medium text-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary/50"
                  )}
                  aria-label="Exibir conteúdos"
                >
                  <option value="all">Todos</option>
                  <option value="in_progress">Em andamento</option>
                  <option value="not_started">Não concluídos</option>
                </select>
              </div>
            )}

            {/* Edit + Add buttons */}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setIsEditMode(!isEditMode)}
                className={`flex items-center gap-1.5 rounded-full px-3 md:px-4 py-1.5 text-xs md:text-sm font-medium border transition-colors ${
                  isEditMode
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border text-foreground hover:bg-accent"
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isEditMode ? "Concluir" : "Editar ordem"}</span>
                <span className="sm:hidden">{isEditMode ? "OK" : "Editar"}</span>
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-full px-3 md:px-4 py-1.5 text-xs md:text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Adicionar conteúdo</span>
                <span className="sm:hidden">Adicionar</span>
              </button>
            </div>
          </div>
    </EditableSection>
  )

  // Sub-componentes da aba "Conteúdo": cada um envolto em <EditableSection>
  // para o painel direito poder ocultar/reordenar.
  const destaquesSection = (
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
          defaultValue="Conteudos em destaque selecionados para voce"
          as="p"
          className="text-muted-foreground text-sm mb-4"
        />
        <FeaturedContentCarousel
          items={destacadosLideranca}
          onSelect={handleSelect}
          isVivaraLight={isVivaraLight}
          companyTheme={companyTheme}
          isFavorite={isFavorite}
          onToggleFavorite={(c) => toggleFavorite(c.id)}
        />
      </div>
    </EditableSection>
  )

  const continueWatchingSection = (
    <EditableSection sectionId="continue-watching" label="Continue sua jornada">
      <div className="uc-animate uc-fade-up uc-delay-6">
        <ContentRow
          title="Continue sua Jornada"
          items={continueWatchingFiltered}
          onSelect={handleSelect}
          showProgress
          isVivaraLight={isVivaraLight}
          companyTheme={companyTheme}
          isEditMode={isEditMode}
          showFavoriteButton
          showHeartOnHoverOnly
          isFavorite={isFavorite}
          onToggleFavorite={(c) => toggleFavorite(c.id)}
          studioEditMode={studioEditMode}
          rowKey="continue-watching"
          controlledOrder={controlledRowOrders?.["continue-watching"]}
          onOrderChange={(next) => handleRowOrderChange("continue-watching", next)}
        />
      </div>
    </EditableSection>
  )

  const categoryRowsSection = (
    <EditableSection sectionId="category-rows" label="Linhas por categoria">
      <>
        {courseCategories.map((cat, catIdx) => {
          const itemsRaw = getContentsByIds(cat.contentIds)
          const items = filterByProgress(itemsRaw)
          if (items.length === 0) return null
          return (
            <div key={cat.id} className={`uc-animate uc-fade-up uc-delay-${Math.min(catIdx + 6, 7)}`}>
              <ContentRow
                title={cat.label}
                items={items}
                onSelect={handleSelect}
                isVivaraLight={isVivaraLight}
                companyTheme={companyTheme}
                isEditMode={isEditMode}
                showFavoriteButton
                showHeartOnHoverOnly
                isFavorite={isFavorite}
                onToggleFavorite={(c) => toggleFavorite(c.id)}
                studioEditMode={studioEditMode}
                rowKey={`category.${cat.id}`}
                controlledOrder={controlledRowOrders?.[`category.${cat.id}`]}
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

  // Aba "Trilhas"
  const trilhasFeaturedSection = (
    <EditableSection sectionId="trilhas-featured" label="Trilha em destaque">
      {learningTrails.length > 0 && (() => {
        const featured = learningTrails[0]
        const primaryThumbSrc = getCompanyThumbnail(companyTheme, 0) || featured.thumbnail
        const trailHighlightSrcDefault = primaryThumbSrc === heroImage
          ? (getCompanyThumbnail(companyTheme, 1) ?? featured.thumbnail)
          : primaryThumbSrc
        return (
          <FeaturedTrailCard
            trail={featured}
            defaultThumbnail={trailHighlightSrcDefault}
            onSelect={() => setSelectedTrail(featured)}
          />
        )
      })()}
    </EditableSection>
  )

  const trilhasGridSection = (
    <EditableSection sectionId="trilhas-grid" label="Grid de trilhas">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 uc-animate uc-fade-up uc-delay-6">
        {learningTrails.slice(1).map((trail, idx) => (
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
            items={favoritedContents}
            onSelect={handleSelect}
            showProgress
            isVivaraLight={isVivaraLight}
            companyTheme={companyTheme}
            showFavoriteButton
            isFavorite={isFavorite}
            onToggleFavorite={(content) => toggleFavorite(content.id)}
            studioEditMode={studioEditMode}
            rowKey="favoritos"
            controlledOrder={controlledRowOrders?.["favoritos"]}
            onOrderChange={(next) => handleRowOrderChange("favoritos", next)}
          />
        )}
      </div>
    </EditableSection>
  )

  // Render do shell (sem providers ainda)
  const shell = (
    <>
      <div className="relative w-full h-[calc(100vh-3rem)] overflow-y-auto hide-scrollbar">
        {/* Hero banner */}
        {isSectionVisible("hero") && heroSection}

        {/* Content rows */}
        <div className="relative z-10 px-4 md:px-8 mx-auto w-full max-w-[1440px]">
          {/* Tabs row */}
          {isSectionVisible("tabs") && tabsRow}

          {/* Tab: Conteúdo */}
          {activeTab === "conteudo" && (
            <>
              {conteudoTabOrder.map((id) =>
                isSectionVisible(id) ? (
                  <React.Fragment key={id}>{conteudoTabSectionsMap[id]}</React.Fragment>
                ) : null,
              )}
            </>
          )}

          {/* Tab: Trilhas */}
          {activeTab === "trilhas" && (
            <div className="pb-12">
              {trilhasTabOrder.map((id) =>
                isSectionVisible(id) ? (
                  <React.Fragment key={id}>{trilhasTabSectionsMap[id]}</React.Fragment>
                ) : null,
              )}
            </div>
          )}

          {/* Tab: Meus Favoritos */}
          {activeTab === "favoritos" && isSectionVisible("favoritos") && favoritosSection}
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
      isEditing={studioEditMode}
      overrides={controlledTextOverrides}
      onOverridesChange={onTextOverridesChange}
    >
      <EditableImageProvider
        isEditing={studioEditMode}
        overrides={controlledContentImageOverrides}
        onOverridesChange={onContentImageOverridesChange}
      >
        <EditableSectionProvider
          isEditing={studioEditMode}
          visibility={controlledSectionVisibility}
          onVisibilityChange={onSectionVisibilityChange}
          orderedSectionIds={effectiveSectionOrder}
          onSectionOrderChange={onSectionOrderChange}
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
  const { url: thumbUrl } = useEditableImage(`trilha.${trail.id}.thumbnail`, defaultThumbnail)
  const isDataUrl = thumbUrl.startsWith("data:")
  return (
    <div
      onClick={onSelect}
      className="group relative rounded-2xl overflow-hidden mb-8 cursor-pointer uc-animate uc-fade-up uc-delay-5"
    >
      <div className="relative aspect-[16/7] md:aspect-[16/5]">
        <Image
          key={thumbUrl}
          src={thumbUrl}
          alt={trail.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          unoptimized={isDataUrl}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <EditableText
            textKey={`trilha.${trail.id}.featured.badge`}
            defaultValue="Destaque"
            className="text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-2.5 py-1 rounded-full"
          />
          <span className="text-[10px] font-medium uppercase tracking-wider bg-white/15 backdrop-blur-sm text-white px-2.5 py-1 rounded-full">
            {trail.level}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {trail.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium text-white/70 bg-white/10 backdrop-blur-sm rounded-full px-2.5 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
          <EditableText
            textKey={`trilha.${trail.id}.title`}
            defaultValue={trail.title}
            as="h2"
            className="text-white font-extrabold text-xl md:text-2xl mb-1.5 text-balance"
          />
          <EditableText
            textKey={`trilha.${trail.id}.description`}
            defaultValue={trail.description}
            as="p"
            multiline
            className="text-white/70 text-xs md:text-sm max-w-xl mb-3 leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-4 text-xs text-white/60">
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" />
                {trail.courses} conteúdos
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {trail.duration}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                {trail.enrolled.toLocaleString("pt-BR")} inscritos
              </span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect()
              }}
              className="flex items-center gap-2 text-sm font-semibold bg-primary text-primary-foreground rounded-full px-5 py-2 hover:bg-primary/90 transition-colors"
            >
              <Play className="h-4 w-4 fill-current" />
              {(trail.progress ?? 0) > 0 ? "Continuar trilha" : "Iniciar trilha"}
            </button>
          </div>
          {(trail.progress ?? 0) > 0 && (
            <div className="mt-3 max-w-xs">
              <div className="flex items-center justify-between text-[10px] text-white/50 mb-1">
                <span>{trail.progress}% concluido</span>
                <span>{trail.courses} conteúdos</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${trail.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface TrailGridCardProps {
  trail: LearningTrail
  defaultThumbnail: string
  onSelect: () => void
}

function TrailGridCard({ trail, defaultThumbnail, onSelect }: TrailGridCardProps) {
  const { url: thumbUrl } = useEditableImage(`trilha.${trail.id}.thumbnail`, defaultThumbnail)
  const isDataUrl = thumbUrl.startsWith("data:")
  return (
    <div
      onClick={onSelect}
      className="group relative rounded-xl overflow-hidden bg-card border border-border hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all cursor-pointer flex flex-col"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          key={thumbUrl}
          src={thumbUrl}
          alt={trail.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          unoptimized={isDataUrl}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <div className="absolute top-3 left-3">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              trail.level === "Avancado"
                ? "bg-red-500/80 text-white"
                : trail.level === "Intermediario"
                  ? "bg-amber-500/80 text-white"
                  : "bg-emerald-500/80 text-white"
            }`}
          >
            {trail.level}
          </span>
        </div>

        {(trail.progress ?? 0) > 0 && (
          <div className="absolute top-3 right-3">
            <svg className="h-9 w-9" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="3"
              />
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="currentColor"
                className="text-primary"
                strokeWidth="3"
                strokeDasharray={`${trail.progress}, 100`}
                strokeLinecap="round"
              />
              <text
                x="18"
                y="20"
                textAnchor="middle"
                className="fill-white text-[8px] font-bold"
              >
                {trail.progress}%
              </text>
            </svg>
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1">
          {Array.from({ length: trail.courses }).map((_, i) => {
            const completed = Math.round(((trail.progress ?? 0) / 100) * trail.courses)
            return (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full ${i < completed ? "bg-primary" : "bg-white/20"}`}
              />
            )
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col p-4">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {trail.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-medium text-muted-foreground bg-secondary rounded-full px-2 py-0.5"
            >
              {tag}
            </span>
          ))}
        </div>

        <EditableText
          textKey={`trilha.${trail.id}.title`}
          defaultValue={trail.title}
          as="h3"
          className="text-foreground font-bold text-sm mb-1.5 group-hover:text-primary transition-colors line-clamp-2 text-balance"
        />
        <EditableText
          textKey={`trilha.${trail.id}.description`}
          defaultValue={trail.description}
          as="p"
          multiline
          className="text-muted-foreground text-xs leading-relaxed mb-3 line-clamp-2 flex-1"
        />

        <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3" />
            {trail.courses} conteúdos
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {trail.duration}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {trail.enrolled.toLocaleString("pt-BR")}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onSelect()
          }}
          className="w-full flex items-center justify-center gap-2 text-xs font-semibold rounded-lg py-2.5 transition-colors border border-border hover:border-primary/40 hover:bg-primary/10 text-foreground group-hover:border-primary/40 group-hover:text-primary"
        >
          {(trail.progress ?? 0) > 0 ? (
            <>
              Continuar
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              Iniciar trilha
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
