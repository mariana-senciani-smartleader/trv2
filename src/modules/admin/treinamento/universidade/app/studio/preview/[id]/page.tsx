
import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { AlertTriangle, X, Loader2, Play, BookOpen, Users, Trophy, ArrowLeft } from "lucide-react"
import { loadAcademy, UNIVERSITY_ID } from "@/lib/studio/studio-persistence"
import type { AcademyDraft, PageBlock } from "@/lib/studio/studio-types"
import { themePresets } from "@/lib/theme-presets"
import { mergeCustomizerOntoThemeStyle } from "@/lib/landing-customizer"
import { UniversityLanding } from "@/components/university-landing"
import { HeroSection } from "@/components/hero-section"
import { FavoritesProvider } from "@/components/favorites-context"
import { academies } from "@/lib/academy-data"
import type { Academy } from "@/lib/academy-data"

interface BlockProps {
  stats?: { label: string; value: string }[]
  title?: string
  backgroundImageUrl?: string
  overlayEnabled?: boolean
  overlayColor?: string
  overlayOpacity?: number
  logoUrl?: string
  subtitle?: string
  ctaText?: string
  description?: string
  columns?: number
  alignment?: React.CSSProperties["textAlign"]
  content?: string
  imagePosition?: string
  imageUrl?: string
  videoUrl?: string
  variant?: string
  text?: string
  items?: { text?: string; name?: string; role?: string; avatar?: string }[]
  maxItems?: number
  style?: string
  height?: number
  placeholder?: string
  showShortcut?: boolean
}

function PreviewBlockRenderer({ block }: { block: PageBlock }) {
  const p = block.props as BlockProps

  switch (block.type) {
    case "hero": {
      const stats = (p.stats as { label: string; value: string }[]) || [
        { label: "Conteudos", value: "155" },
        { label: "Inscritos", value: "42.5K" },
        { label: "Satisfacao", value: "93%" },
      ]
      const statIcons = [BookOpen, Users, Trophy]
      const titleParts = (p.title || "Universidade Corporativa").split(" ")
      return (
        <div className="relative w-full min-h-[38vh] md:min-h-[55vh] min-h-[280px] md:min-h-[380px] bg-background overflow-hidden">
          {p.backgroundImageUrl && (
            <img
              src={p.backgroundImageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          {p.overlayEnabled && (
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: p.overlayColor || "#000",
                opacity: (p.overlayOpacity ?? 50) / 100,
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent pointer-events-none" />
          <div className="relative z-10 flex flex-col justify-center h-full px-6 md:px-12 py-12 max-w-7xl mx-auto">
            <div className="max-w-2xl">
              {p.logoUrl && (
                <div className="flex items-center gap-2 mb-4 md:mb-6">
                  <img src={p.logoUrl} alt="" className="h-8 md:h-10 w-auto object-contain" />
                  <span className="text-foreground/80 text-sm font-medium tracking-wider uppercase">Smartleader</span>
                </div>
              )}
              <h1 className="text-foreground font-extrabold leading-tight mb-2 md:mb-4">
                <span className="text-2xl sm:text-4xl md:text-5xl block">{titleParts[0] || "Universidade"}</span>
                <span className="text-2xl sm:text-4xl md:text-5xl block mt-1">{titleParts.slice(1).join(" ") || "Corporativa"}</span>
              </h1>
              <p className="text-muted-foreground text-sm md:text-base max-w-lg mb-4 md:mb-6">{p.subtitle || "Acesse todas as academias de desenvolvimento e capacitacao da organizacao."}</p>
              <div className="flex items-center gap-4 md:gap-8 flex-wrap">
                {stats.slice(0, 3).map((stat, i) => {
                  const Icon = statIcons[i] || BookOpen
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary/20 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-foreground font-bold text-lg">{stat.value}</p>
                        <p className="text-muted-foreground text-xs">{stat.label}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
              {p.ctaText && (
                <button className="mt-6 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-colors">
                  {p.ctaText}
                </button>
              )}
            </div>
          </div>
        </div>
      )
    }

    case "course-carousel":
      return (
        <div className="py-12 px-8 max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {p.title || "Carrossel de Cursos"}
          </h2>
          <p className="text-muted-foreground mb-6">{p.description || "Descricao"}</p>
          <div className="grid grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-card border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-video bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted/70 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "trail-grid":
      return (
        <div className="py-12 px-8 max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {p.title || "Grade de Trilhas"}
          </h2>
          <p className="text-muted-foreground mb-6">{p.description || "Descricao"}</p>
          <div
            className="grid gap-5"
            style={{ gridTemplateColumns: `repeat(${p.columns || 3}, 1fr)` }}
          >
            {Array.from({ length: p.columns || 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-card border border-border overflow-hidden shadow-sm"
              >
                <div className="aspect-[4/3] bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted/70 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "text-block":
      return (
        <div
          className="py-12 px-8 max-w-4xl mx-auto"
          style={{ textAlign: p.alignment || "left" }}
        >
          {p.title && (
            <h2 className="text-2xl font-bold text-foreground mb-3">{p.title}</h2>
          )}
          <p className="text-foreground leading-relaxed whitespace-pre-wrap">
            {p.content || "Conteudo de texto aqui."}
          </p>
        </div>
      )

    case "image-text": {
      const imageFirst = p.imagePosition !== "right"
      return (
        <div
          className={`py-12 px-8 max-w-7xl mx-auto flex gap-10 items-center ${
            imageFirst ? "" : "flex-row-reverse"
          }`}
        >
          <div className="w-1/2 aspect-[4/3] rounded-2xl bg-muted overflow-hidden">
            {p.imageUrl ? (
              <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full" />
            )}
          </div>
          <div className="w-1/2">
            <h2 className="text-2xl font-bold text-foreground mb-3">
              {p.title || "Titulo"}
            </h2>
            <p className="text-foreground leading-relaxed">
              {p.content || "Descricao do conteudo."}
            </p>
          </div>
        </div>
      )
    }

    case "video-embed":
      return (
        <div className="py-12 px-8 max-w-5xl mx-auto">
          {p.title && (
            <h2 className="text-2xl font-bold text-foreground mb-4">{p.title}</h2>
          )}
          <div className="aspect-video bg-muted rounded-2xl flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <Play className="h-7 w-7" />
              </div>
              <span className="text-sm">{p.videoUrl || "URL do video"}</span>
            </div>
          </div>
        </div>
      )

    case "cta-button":
      return (
        <div
          className="py-12 px-8"
          style={{ textAlign: p.alignment || "center" }}
        >
          <button
            className={`px-10 py-3.5 rounded-xl text-sm font-semibold transition-colors ${
              p.variant === "outline"
                ? "border-2 border-primary text-primary hover:bg-primary/10"
                : p.variant === "ghost"
                  ? "text-primary hover:bg-primary/10"
                  : "bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            {p.text || "Botao CTA"}
          </button>
        </div>
      )

    case "stats-bar": {
      const stats = p.stats || []
      return (
        <div className="py-12 px-8 flex items-center justify-center gap-16 bg-muted/30">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      )
    }

    case "testimonials": {
      const items = p.items || []
      return (
        <div className="py-12 px-8 max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            {p.title || "Depoimentos"}
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {items.slice(0, 3).map((item, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-card border border-border shadow-sm"
              >
                <p className="text-foreground italic mb-4">
                  &ldquo;{item.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm font-bold">
                    {item.avatar || item.name?.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    case "ranking":
      return (
        <div className="py-12 px-8 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            {p.title || "Ranking"}
          </h2>
          <div className="space-y-2">
            {Array.from({ length: Math.min(p.maxItems || 5, 5) }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-5 py-3 rounded-xl bg-card border border-border"
              >
                <span className="text-lg font-bold text-primary w-8 text-center">
                  {i + 1}
                </span>
                <div className="h-4 bg-muted rounded flex-1" />
              </div>
            ))}
          </div>
        </div>
      )

    case "separator":
      return (
        <div className="px-8 py-6 max-w-7xl mx-auto">
          <hr
            className="border-border"
            style={{
              borderStyle:
                p.style === "dashed"
                  ? "dashed"
                  : p.style === "dotted"
                    ? "dotted"
                    : "solid",
            }}
          />
        </div>
      )

    case "spacer":
      return <div style={{ height: p.height || 48 }} />

    case "content-list":
      return (
        <div className="py-12 px-8 max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            {p.title || "Lista de Conteudos"}
          </h2>
          <div className="space-y-3">
            {Array.from({ length: Math.min(p.maxItems || 3, 4) }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border"
              >
                <div className="w-20 h-14 rounded-lg bg-muted shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted/70 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "single-highlight":
      return (
        <div className="py-12 px-8 max-w-5xl mx-auto">
          <div className="rounded-2xl bg-card border border-border overflow-hidden shadow-sm">
            <div className="aspect-[21/9] bg-muted" />
            <div className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {p.title || "Conteudo em Destaque"}
              </h2>
              <button className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-colors">
                {p.ctaText || "Iniciar agora"}
              </button>
            </div>
          </div>
        </div>
      )

    case "search-bar":
      return (
        <div className="py-8 px-8 max-w-2xl mx-auto">
          <div className="rounded-full bg-muted/50 border border-border px-5 py-3 flex items-center gap-2">
            <span className="text-muted-foreground text-sm">{p.placeholder || "O que voce quer aprender hoje?"}</span>
            {p.showShortcut !== false && (
              <kbd className="ml-auto text-xs text-muted-foreground bg-background px-2 py-0.5 rounded border border-border">⌘K</kbd>
            )}
          </div>
        </div>
      )

    case "recommendations-row":
      return (
        <div className="py-12 px-8 max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">{p.title || "Recomendacoes do seu time"}</h2>
          <p className="text-muted-foreground mb-6">{p.subtitle || "Conteudos indicados por colegas para o seu desenvolvimento"}</p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex-shrink-0 w-56 rounded-2xl bg-card border border-border overflow-hidden shadow-sm">
                <div className="aspect-video bg-muted" />
                <div className="p-4">
                  <div className="h-4 bg-muted rounded w-full mb-2" />
                  <div className="flex gap-2">
                    <div className="h-8 w-8 rounded-full bg-muted" />
                    <div className="h-8 w-8 rounded-full bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "academy-category-row":
      return (
        <div className="py-12 px-8 max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">{p.title || "Linha de Academias"}</h2>
          <p className="text-muted-foreground mb-6">{p.description || "Explore as trilhas disponiveis"}</p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex-shrink-0 w-64 rounded-2xl bg-card border border-border overflow-hidden shadow-sm">
                <div className="aspect-video bg-muted" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-4/5" />
                  <div className="h-3 bg-muted/70 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    default:
      return (
        <div className="py-8 text-center text-muted-foreground text-sm">
          Bloco desconhecido: {block.type}
        </div>
      )
  }
}

function buildOrderedMapFromIds(savedIds?: Record<string, string[]>): Record<string, Academy[]> | undefined {
  if (!savedIds) return undefined
  const academyById = new Map(academies.map((a) => [a.id, a]))
  const out: Record<string, Academy[]> = {}
  for (const [catId, ids] of Object.entries(savedIds)) {
    const list = ids.map((id) => academyById.get(id)).filter((a): a is Academy => Boolean(a))
    if (list.length > 0) out[catId] = list
  }
  return out
}

export default function PreviewPage() {
  const params = useParams()
  const id = params.id as string
  const isUniversity = id === UNIVERSITY_ID
  const catalogAcademy = useMemo<Academy | undefined>(
    () =>
      isUniversity
        ? undefined
        : academies.find((a) => a.slug === id || a.id === id),
    [id, isUniversity],
  )
  const isCatalogAcademy = !!catalogAcademy
  const [academy, setAcademy] = useState<AcademyDraft | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loaded = loadAcademy(id)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado a partir de persistência externa (loadAcademy) no mount/troca de id; não é derivável em render
    setAcademy(loaded)
    setLoading(false)
  }, [id])

  const landing = academy?.config.landing
  const controlledOrderedMap = useMemo(
    () => (landing ? buildOrderedMapFromIds(landing.orderedMap) : undefined),
    [landing],
  )
  const previewThemeStyle = useMemo(() => {
    if (!academy) return undefined
    const preset = academy.config.themeId
      ? themePresets.find((t) => t.id === academy.config.themeId)
      : null
    return mergeCustomizerOntoThemeStyle(
      preset?.vars as React.CSSProperties | undefined,
      landing?.customizer,
    )
  }, [academy, landing?.customizer])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!academy) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background gap-4">
        <p className="text-lg text-muted-foreground">Academia nao encontrada</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Aviso: preview online */}
      <div className="shrink-0 z-50 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-amber-500 text-amber-950 shadow-md">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden />
          <span className="text-sm font-semibold">
            Preview online — Esta é uma pré-visualização da sua universidade. As alterações exibidas aqui ainda não foram publicadas para os usuários.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/studio/academy/${id}`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-600/30 hover:bg-amber-600/50 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao editor
          </Link>
          <button
            type="button"
            onClick={() => window.close()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-600/30 hover:bg-amber-600/50 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Fechar
          </button>
        </div>
      </div>

      {/* Área rolável do conteúdo (tema aplicado quando config.themeId existe) */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div
          className={`universidade-root min-h-full ${isUniversity || isCatalogAcademy || previewThemeStyle ? "bg-background text-foreground" : ""}`}
          style={previewThemeStyle}
        >
          {isUniversity ? (
            <FavoritesProvider>
              <UniversityLanding
                  onSelectAcademy={() => {
                    /* preview não navega para academias filhas */
                  }}
                  customLogoUrl={landing?.customLogoUrl ?? null}
                  controlledCategoryNames={landing?.categoryNames}
                  controlledCategoryDescs={landing?.categoryDescs}
                  controlledOrderedMap={controlledOrderedMap}
                  controlledHeroTitle={landing?.heroTitle}
                  controlledHeroSubtitle={landing?.heroSubtitle}
                  controlledHeroStats={landing?.heroStats}
                  controlledHeroBackgroundImage={landing?.heroBackgroundImage}
                  controlledTextOverrides={landing?.textOverrides}
                  controlledContentImageOverrides={landing?.contentImageOverrides}
                  controlledSectionVisibility={landing?.sectionVisibility}
                  controlledSectionOrder={landing?.sectionOrder}
                  controlledFeatureFlags={landing?.featureFlags}
                  controlledFeaturedTrailIds={landing?.featuredTrailIds}
                  controlledGridTrailIds={landing?.gridTrailIds}
                  controlledCustomizer={landing?.customizer}
                />
            </FavoritesProvider>
          ) : isCatalogAcademy && catalogAcademy ? (
            <FavoritesProvider>
              <div className="uc-page-wrapper relative w-full h-full">
                <HeroSection
                  academy={catalogAcademy}
                  controlledHero={academy.config.academyContent?.hero}
                  controlledTabs={academy.config.academyContent?.tabs}
                  controlledFavoritesEmpty={academy.config.academyContent?.favoritesEmpty}
                  controlledTextOverrides={academy.config.academyContent?.textOverrides}
                  controlledContentImageOverrides={
                    academy.config.academyContent?.contentImageOverrides
                  }
                  controlledSectionVisibility={
                    academy.config.academyContent?.sectionVisibility
                  }
                  controlledSectionOrder={academy.config.academyContent?.sectionOrder}
                  controlledRowOrders={academy.config.academyContent?.rowOrders}
                  controlledCategoryRowOrder={
                    academy.config.academyContent?.categoryRowOrder
                  }
                  controlledCategoryRowVisibility={
                    academy.config.academyContent?.categoryRowVisibility
                  }
                />
              </div>
            </FavoritesProvider>
          ) : (
            <>
              {academy.config.components.map((block) => (
                <PreviewBlockRenderer key={block.id} block={block} />
              ))}

              {academy.config.components.length === 0 && (
                <div className="flex flex-col items-center justify-center py-32 text-center">
                  <p className="text-muted-foreground text-lg">Nenhum bloco adicionado ainda</p>
                  <p className="text-foreground/80 text-sm mt-1">
                    Volte ao editor para adicionar componentes.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
