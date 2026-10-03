
import { useState } from "react"
import { BookOpen, Clock, Users } from "lucide-react"
import type { LearningTrail, VideoContent } from "@/lib/content-data"
import { videoContents } from "@/lib/content-data"
import { useIsMobile } from "@/hooks/use-mobile"
import { usePreviewActivity } from '@/hooks/use-preview-activity'
import {
  ContentDetailOverlay,
  ContentDetailHero,
  ContentDetailActions,
  ContentDetailStats,
  ContentDetailMetaRow,
  ContentDetailCredits,
  ContentModuleToolbar,
  ContentModulesAccordion,
} from "@smartleader/ui"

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
    const moduleComplete = chunk.every((_, j) => progressPct >= ((i + j + 1) / episodes.length) * 100)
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
  const previewActivity = usePreviewActivity()
  const [muted, setMuted] = useState(true)
  const [selectedModule, setSelectedModule] = useState(1)
  const [openModuleIds, setOpenModuleIds] = useState<string[]>(["module-1"])
  const isMobile = useIsMobile()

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

  const progressPct = previewActivity?.progressFor(content?.id ?? trail?.id ?? '') ?? 50
  const modules = buildTrailModules(allEpisodes, progressPct)
  const totalModules = modules.length
  const displayTags = content ? content.tags : trail ? ["lideranca", "gestao"] : []

  // Mapeia os módulos locais para o shape do ContentModulesAccordion / ContentModuleToolbar da DS.
  const dsModules = modules.map((mod, idx) => {
    const moduleId = `module-${idx + 1}`
    return {
      id: moduleId,
      title: mod.title,
      lessons: mod.items.map((item, i) => ({
        id: `${moduleId}-lesson-${i}`,
        title: item.title,
        duration: item.duration,
        completed: item.completed,
        type: item.type,
      })),
    }
  })
  const moduleOptions = modules.map((_, i) => ({ id: `module-${i + 1}`, label: `Módulo ${i + 1}` }))
  const selectedModuleId = `module-${selectedModule}`

  const handleModuleChange = (moduleId: string) => {
    const num = Number(moduleId.replace("module-", ""))
    if (!Number.isFinite(num)) return
    setSelectedModule(num)
    setOpenModuleIds((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]))
  }

  const trailCourses = trail?.courses ?? content?.episodes.length ?? 0
  const trailDuration = trail?.duration ?? ""
  const trailEnrolled = trail?.enrolled ?? 0

  /* ═══════════════════════════════════════════════ */
  /*  MOBILE: full-screen immersive layout           */
  /* ═══════════════════════════════════════════════ */
  if (isMobile) {
    return (
      <ContentDetailOverlay open variant="immersive" onClose={onClose} ariaLabel={displayTitle}>
        {/* Hero imersivo (play central + título sobreposto) — DS ContentDetailHero layout="immersive" */}
        <ContentDetailHero
          posterSrc={displayThumbnail}
          posterAlt={displayTitle}
          layout="immersive"
          aspectRatio="4/3"
          title={displayTitle}
          priorityImage
          onPlay={() => {}}
        />

        {/* Content below hero */}
        <div className="px-4 pt-3 pb-24">
          {/* Metadata row */}
          <ContentDetailMetaRow
            matchPercent={displayMatch}
            year={displayYear}
            badges={["HD"]}
            ratingLetter={displayRating}
            tags={displayTags}
            className="mb-3"
          />

          {/* Trail stats — DS ContentDetailStats */}
          {(trailCourses > 0 || trailDuration) && (
            <ContentDetailStats
              items={[
                ...(trailCourses > 0
                  ? [{ icon: <BookOpen className="h-3 w-3" />, label: `${trailCourses} cursos` }]
                  : []),
                ...(trailDuration
                  ? [{ icon: <Clock className="h-3 w-3" />, label: trailDuration }]
                  : []),
                ...(trailEnrolled > 0
                  ? [{ icon: <Users className="h-3 w-3" />, label: trailEnrolled.toLocaleString("pt-BR") }]
                  : []),
              ]}
              className="mb-3"
            />
          )}

          {/* Description */}
          <p className="text-foreground/80 text-sm leading-relaxed mb-4">
            {displayDescription}
          </p>

          {/* Action buttons full-width — DS ContentDetailActions */}
          <ContentDetailActions
            onPlay={() => {}}
            onAdd={() => {}}
            onLike={() => {}}
            addLabel="Adicionar a lista"
            className="mb-5"
          />

          {/* Cast + Genres */}
          <ContentDetailCredits
            cast={displayCast}
            genres={displayGenres}
            castLabel="Elenco"
            genresLabel="Generos"
            className="mb-5"
          />

          <div className="border-t border-border mb-4" />

          {/* Conteúdo + seletor de módulo */}
          <ContentModuleToolbar
            title="Conteúdo"
            modules={moduleOptions}
            selectedModuleId={selectedModuleId}
            onModuleChange={handleModuleChange}
            className="mb-4"
          />

          {/* Lista de módulos (accordion) */}
          <ContentModulesAccordion
            modules={dsModules}
            openModuleIds={openModuleIds}
            onOpenModuleIdsChange={setOpenModuleIds}
          />
        </div>
      </ContentDetailOverlay>
    )
  }

  /* ═══════════════════════════════════════════════ */
  /*  DESKTOP: original Netflix-style modal          */
  /* ═══════════════════════════════════════════════ */
  return (
    <ContentDetailOverlay open variant="centered" onClose={onClose} ariaLabel={displayTitle}>
      {/* Hero image area */}
      <ContentDetailHero
        posterSrc={displayThumbnail}
        posterAlt={displayTitle}
        aspectRatio="16/9"
        priorityImage
        onPlay={() => {}}
        onAdd={() => {}}
        onLike={() => {}}
        muted={muted}
        onMutedChange={setMuted}
        showMute
      />

      {/* Metadata + Description area */}
      <div className="px-6 md:px-10 pt-4 pb-6">
        <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8 mb-6">
          <div className="flex-1 min-w-0">
            <ContentDetailMetaRow
              matchPercent={displayMatch}
              year={displayYear}
              moduleCount={totalModules}
              moduleLabel={totalModules === 1 ? "Módulo" : "Módulos"}
              badges={["HD", "AD"]}
              ratingLetter={displayRating}
              tags={displayTags}
              className="mb-4"
            />
            <p className="text-foreground/85 text-sm leading-relaxed">{displayDescription}</p>
          </div>
          <div className="md:w-[220px] flex-shrink-0">
            <ContentDetailCredits
              cast={displayCast}
              genres={displayGenres}
              castLabel="Cast"
              genresLabel="Genres"
            />
          </div>
        </div>

        <div className="border-t border-border mb-6" />

        {/* Conteúdo + seletor de módulo + subheader (Módulo N: + classificação + tags) */}
        <ContentModuleToolbar
          title="Conteúdo"
          modules={moduleOptions}
          selectedModuleId={selectedModuleId}
          onModuleChange={handleModuleChange}
          subheader={{ ratingLetter: displayRating, tags: displayTags }}
          className="mb-5"
        />

        {/* Lista de módulos (accordion) */}
        <ContentModulesAccordion
          modules={dsModules}
          openModuleIds={openModuleIds}
          onOpenModuleIdsChange={setOpenModuleIds}
        />
      </div>
    </ContentDetailOverlay>
  )
}
