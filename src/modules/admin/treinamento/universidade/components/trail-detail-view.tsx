
import { useState, useRef, useEffect } from "react"
import Image from "next/image"
import {
  X,
  Play,
  Plus,
  ThumbsUp,
  Volume2,
  VolumeX,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  BookOpen,
  Clock,
  Users,
  FileText,
} from "lucide-react"
import type { LearningTrail, VideoContent } from "@/lib/content-data"
import { videoContents } from "@/lib/content-data"
import { useIsMobile } from "@/hooks/use-mobile"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface TrailDetailViewProps {
  trail?: LearningTrail | null
  content?: VideoContent | null
  onClose: () => void
}

type EpisodeItem = { number: number; title: string; duration: string; description: string; thumbnail: string }

// Build modules from episodes (same structure as "Conteúdo" in content details)
function buildTrailModules(episodes: EpisodeItem[], progressPct: number = 0) {
  const perModule = Math.max(1, Math.ceil(episodes.length / 3))
  const modules: { title: string; items: { type: "video"; title: string; duration?: string; completed?: boolean; episodeIndex: number }[] }[] = []
  for (let i = 0; i < episodes.length; i += perModule) {
    const chunk = episodes.slice(i, i + perModule)
    const moduleNum = modules.length + 1
    const moduleComplete = chunk.every((_, j) => progressPct >= ((i + j) / episodes.length) * 100)
    modules.push({
      title: `Módulo ${moduleNum}${moduleComplete ? " - Completo" : ""}`,
      items: chunk.map((ep, j) => ({
        type: "video" as const,
        title: ep.title,
        duration: ep.duration,
        completed: progressPct >= ((i + j + 1) / episodes.length) * 100,
        episodeIndex: i + j,
      })),
    })
  }
  if (modules.length === 0) modules.push({ title: "Módulo 1", items: [] })
  return modules
}

// Build mock episodes for a trail from its linked content
function buildTrailEpisodes(trail: LearningTrail): EpisodeItem[] {
  const eps: { number: number; title: string; duration: string; description: string; thumbnail: string }[] = []
  let num = 1
  for (const cid of trail.contentIds) {
    const vc = videoContents.find((v) => v.id === cid)
    if (!vc) continue
    for (const ep of vc.episodes) {
      eps.push({ number: num++, title: ep.title, duration: ep.duration, description: ep.description, thumbnail: ep.thumbnail })
    }
  }
  if (eps.length === 0) {
    for (let i = 1; i <= 5; i++) {
      eps.push({
        number: i,
        title: `Aula ${i}: Fundamentos e pratica`,
        duration: `${15 + i * 2}m`,
        description: "Conteudo teorico e exercicios praticos para desenvolver as competencias essenciais.",
        thumbnail: `/images/ep-${((i - 1) % 5) + 1}.jpg`,
      })
    }
  }
  return eps
}

export function TrailDetailView({ trail, content, onClose }: TrailDetailViewProps) {
  const [muted, setMuted] = useState(true)
  const [selectedModule, setSelectedModule] = useState(1)
  const [moduleDropdownOpen, setModuleDropdownOpen] = useState(false)
  const [openModuleIds, setOpenModuleIds] = useState<Set<string>>(() => new Set(["module-1"]))
  const backdropRef = useRef<HTMLDivElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [onClose])

  // Lock body scroll on mobile
  useEffect(() => {
    if (isMobile) {
      document.body.style.overflow = "hidden"
      return () => { document.body.style.overflow = "" }
    }
  }, [isMobile])

  useEffect(() => {
    if (!moduleDropdownOpen) return
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setModuleDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [moduleDropdownOpen])

  if (!trail && !content) return null

  const displayTitle = content ? content.title : trail?.title || ""
  const displayDescription = content ? content.description : trail?.description || ""
  const displayThumbnail = content ? content.heroImage : trail?.thumbnail || "/images/thumb-5.jpg"
  const displayMatch = content ? content.match : 97
  const displayYear = content ? content.year : 2024
  const displayRating = content ? content.rating : "L"
  const displayCast = content ? content.cast : ["Ana Silva", "Carlos Mendes", "Lucia Torres"]
  const displayGenres = content ? content.genres : ["Lideranca", "Gestao", "Estrategia"]

  const allEpisodes: EpisodeItem[] = content
    ? content.episodes.map((ep) => ({
        number: ep.number, title: ep.title, duration: ep.duration, description: ep.description, thumbnail: ep.thumbnail,
      }))
    : trail
      ? buildTrailEpisodes(trail)
      : []

  const progressPct = 50
  const modules = buildTrailModules(allEpisodes, progressPct)
  const totalModules = modules.length
  const displayTags = content ? content.tags : trail ? ["lideranca", "gestao"] : []

  const toggleModule = (id: string) => {
    setOpenModuleIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const handleSelectModule = (moduleNum: number) => {
    setSelectedModule(moduleNum)
    setModuleDropdownOpen(false)
    setOpenModuleIds((prev) => new Set(prev).add(`module-${moduleNum}`))
  }

  const trailCourses = trail?.courses ?? content?.episodes.length ?? 0
  const trailDuration = trail?.duration ?? ""
  const trailEnrolled = trail?.enrolled ?? 0

  /* ═══════════════════════════════════════════════ */
  /*  MOBILE: full-screen immersive layout           */
  /* ═══════════════════════════════════════════════ */
  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          {/* Hero image area */}
          <div className="relative w-full aspect-[4/3]">
            <Image
              src={displayThumbnail}
              alt={displayTitle}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />

            {/* Transparent header -- back button only */}
            <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-3 pt-[env(safe-area-inset-top,0px)]">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center justify-center h-10 w-10 rounded-full bg-black/30 backdrop-blur-sm mt-3"
                aria-label="Voltar"
              >
                <ChevronLeft className="h-5 w-5 text-white" />
              </button>
            </div>

            {/* Centered Play button */}
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <button
                type="button"
                className="flex items-center justify-center h-16 w-16 rounded-full bg-primary shadow-lg shadow-primary/30 active:scale-95 transition-transform"
                aria-label="Reproduzir"
              >
                <Play className="h-7 w-7 fill-primary-foreground text-primary-foreground ml-0.5" />
              </button>
            </div>

            {/* Title overlaid at bottom of hero */}
            <div className="absolute bottom-0 left-0 right-0 z-20 px-4 pb-4">
              <h1 className="text-white font-extrabold text-xl leading-tight drop-shadow-lg text-balance">
                {displayTitle}
              </h1>
            </div>
          </div>

          {/* Content below hero */}
          <div className="px-4 pt-3 pb-24">
            {/* Metadata row */}
            <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
              <span className="text-emerald-500 font-bold">{displayMatch}% Match</span>
              <span className="text-muted-foreground">{displayYear}</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold border border-muted-foreground/40 text-muted-foreground leading-none">HD</span>
              <span className="px-1.5 py-0.5 rounded border border-muted-foreground/40 text-muted-foreground text-[10px]">{displayRating}</span>
              <span className="text-muted-foreground">{displayTags.join(", ")}</span>
            </div>

            {/* Trail stats */}
            {(trailCourses > 0 || trailDuration) && (
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                {trailCourses > 0 && (
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{trailCourses} cursos</span>
                )}
                {trailDuration && (
                  <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{trailDuration}</span>
                )}
                {trailEnrolled > 0 && (
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{trailEnrolled.toLocaleString("pt-BR")}</span>
                )}
              </div>
            )}

            {/* Description */}
            <p className="text-foreground/80 text-sm leading-relaxed mb-4">
              {displayDescription}
            </p>

            {/* Action buttons -- mobile */}
            <div className="flex items-center gap-2 mb-5">
              <button
                type="button"
                className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg py-3 text-sm font-bold active:scale-[0.98] transition-transform"
              >
                <Play className="h-4 w-4 fill-current" />
                Reproduzir
              </button>
              <button
                type="button"
                className="h-11 w-11 rounded-lg border border-border bg-card flex items-center justify-center active:bg-secondary transition-colors"
                aria-label="Adicionar a lista"
              >
                <Plus className="h-5 w-5 text-foreground" />
              </button>
              <button
                type="button"
                className="h-11 w-11 rounded-lg border border-border bg-card flex items-center justify-center active:bg-secondary transition-colors"
                aria-label="Gostei"
              >
                <ThumbsUp className="h-5 w-5 text-foreground" />
              </button>
            </div>

            {/* Cast + Genres */}
            <div className="space-y-1.5 text-xs mb-5">
              <div>
                <span className="text-muted-foreground">Elenco: </span>
                <span className="text-foreground/80">{displayCast.join(", ")}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Generos: </span>
                <span className="text-foreground/80">{displayGenres.join(", ")}</span>
              </div>
            </div>

            <div className="border-t border-border mb-4" />

            {/* Conteúdo / Módulos (igual aos detalhes do conteúdo) */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-foreground text-lg font-bold">Conteúdo</h2>
              {totalModules > 0 && (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setModuleDropdownOpen(!moduleDropdownOpen)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card text-foreground text-xs font-medium active:bg-secondary transition-colors"
                  >
                    Módulo {selectedModule}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moduleDropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  {moduleDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg z-20 min-w-[140px]">
                      {modules.map((_, i) => {
                        const num = i + 1
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleSelectModule(num)}
                            className={`w-full text-left px-4 py-2.5 text-sm active:bg-accent transition-colors ${
                              num === selectedModule ? "text-foreground font-semibold" : "text-muted-foreground"
                            }`}
                          >
                            Módulo {num}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Lista de módulos (accordion) — mesmo layout dos detalhes do conteúdo */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="divide-y divide-border">
                {modules.map((mod, idx) => {
                  const id = `module-${idx + 1}`
                  const isOpen = openModuleIds.has(id)
                  return (
                    <Collapsible key={id} open={isOpen} onOpenChange={() => toggleModule(id)}>
                      <CollapsibleTrigger asChild>
                        <button type="button" className="w-full flex items-center justify-between p-3 text-left hover:bg-accent/50 transition-colors">
                          <span className="text-foreground text-sm font-medium">{mod.title}</span>
                          {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="px-3 pb-3 space-y-2">
                          {mod.items.map((item, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-2 py-2 text-sm text-muted-foreground"
                            >
                              <FileText className="h-4 w-4 shrink-0" />
                              <span className="flex-1 truncate">{item.title}</span>
                              {item.completed && <span className="text-xs text-primary">Concluído</span>}
                              {item.duration && <span className="text-xs text-muted-foreground">{item.duration}</span>}
                            </div>
                          ))}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ═══════════════════════════════════════════════ */
  /*  DESKTOP: original Netflix-style modal          */
  /* ═══════════════════════════════════════════════ */
  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose()
      }}
    >
      <div className="relative w-full max-w-[850px] bg-[hsl(var(--background))] rounded-lg overflow-hidden my-8 mx-4 shadow-2xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-30 h-8 w-8 rounded-full bg-[hsl(var(--background))] flex items-center justify-center hover:bg-accent transition-colors"
          aria-label="Fechar"
        >
          <X className="h-4 w-4 text-foreground" />
        </button>

        {/* Hero image area */}
        <div className="relative w-full aspect-[16/9]">
          <Image
            src={displayThumbnail}
            alt={displayTitle}
            fill
            sizes="850px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--background))] via-transparent to-transparent" />

          {/* Action buttons bottom-left */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 bg-foreground text-background rounded-md px-5 py-2 text-sm font-bold hover:bg-foreground/90 transition-colors"
            >
              <Play className="h-5 w-5 fill-current" />
              Play
            </button>
            <button
              type="button"
              className="h-9 w-9 rounded-full border-2 border-muted-foreground/60 flex items-center justify-center hover:border-foreground transition-colors"
              aria-label="Adicionar a lista"
            >
              <Plus className="h-4 w-4 text-foreground" />
            </button>
            <button
              type="button"
              className="h-9 w-9 rounded-full border-2 border-muted-foreground/60 flex items-center justify-center hover:border-foreground transition-colors"
              aria-label="Gostei"
            >
              <ThumbsUp className="h-4 w-4 text-foreground" />
            </button>
          </div>

          {/* Mute button bottom-right */}
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            className="absolute bottom-4 right-4 h-9 w-9 rounded-full border-2 border-muted-foreground/60 flex items-center justify-center hover:border-foreground transition-colors"
            aria-label={muted ? "Ativar som" : "Desativar som"}
          >
            {muted ? <VolumeX className="h-4 w-4 text-foreground" /> : <Volume2 className="h-4 w-4 text-foreground" />}
          </button>
        </div>

        {/* Metadata + Description area */}
        <div className="px-6 md:px-10 pt-4 pb-6">
          <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8 mb-6">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-3 text-sm">
                <span className="text-emerald-500 font-bold">{displayMatch}% Match</span>
                <span className="text-muted-foreground">{displayYear}</span>
                <span className="text-muted-foreground">{totalModules} {totalModules === 1 ? "Módulo" : "Módulos"}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold border border-muted-foreground/40 text-muted-foreground leading-none">HD</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold border border-muted-foreground/40 text-muted-foreground leading-none">AD</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
                <span className="px-1.5 py-0.5 rounded border border-muted-foreground/40 text-muted-foreground text-[11px]">{displayRating}</span>
                <span className="text-muted-foreground">{displayTags.join(", ")}</span>
              </div>
              <p className="text-foreground/85 text-sm leading-relaxed">{displayDescription}</p>
            </div>
            <div className="md:w-[220px] flex-shrink-0 space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Cast: </span>
                <span className="text-foreground/85">{displayCast.join(", ")}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Genres: </span>
                <span className="text-foreground/85">{displayGenres.join(", ")}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-border mb-6" />

          {/* Conteúdo / Módulos (igual aos detalhes do conteúdo) */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-foreground text-xl font-bold">Conteúdo</h2>
            {totalModules > 0 && (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setModuleDropdownOpen(!moduleDropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-card text-foreground text-sm font-medium hover:bg-accent transition-colors"
                >
                  Módulo {selectedModule}
                  <ChevronDown className={`h-4 w-4 transition-transform ${moduleDropdownOpen ? "rotate-180" : ""}`} />
                </button>
                {moduleDropdownOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-md shadow-lg z-20 min-w-[140px]">
                    {modules.map((_, i) => {
                      const num = i + 1
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleSelectModule(num)}
                          className={`w-full text-left px-4 py-2 text-sm hover:bg-accent transition-colors ${
                            num === selectedModule ? "text-foreground font-semibold" : "text-muted-foreground"
                          }`}
                        >
                          Módulo {num}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-5 text-xs">
            <span className="font-semibold text-foreground text-sm">Módulo {selectedModule}:</span>
            <span className="px-1.5 py-0.5 rounded border border-muted-foreground/40 text-muted-foreground text-[11px]">{displayRating}</span>
            <span className="text-muted-foreground">{displayTags.join(", ")}</span>
          </div>

          {/* Lista de módulos (accordion) — mesmo layout dos detalhes do conteúdo */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="divide-y divide-border">
              {modules.map((mod, idx) => {
                const id = `module-${idx + 1}`
                const isOpen = openModuleIds.has(id)
                return (
                  <Collapsible key={id} open={isOpen} onOpenChange={() => toggleModule(id)}>
                    <CollapsibleTrigger asChild>
                      <button type="button" className="w-full flex items-center justify-between p-3 text-left hover:bg-accent/50 transition-colors">
                        <span className="text-foreground text-sm font-medium">{mod.title}</span>
                        {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-3 pb-3 space-y-2">
                        {mod.items.map((item, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <FileText className="h-4 w-4 shrink-0" />
                            <span className="flex-1 truncate">{item.title}</span>
                            {item.completed && <span className="text-xs text-primary">Concluído</span>}
                            {item.duration && <span className="text-xs text-muted-foreground">{item.duration}</span>}
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
