
import React from "react"

import { useEffect, useRef, useState, useCallback } from "react"
import Image from "next/image"
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  SkipForward,
  CheckCircle2,
  BookOpen,
  Trophy,
  Sparkles,
  ArrowRight,
  ListVideo,
  ChevronDown,
} from "lucide-react"
import type { Episode, VideoContent } from "@/lib/content-data"
import { useIsMobile } from "@/hooks/use-mobile"

type PlayerPhase = "playing" | "completed"

interface KnowledgeStage {
  label: string
  icon: React.ReactNode
  threshold: number
  color: string
}

const KNOWLEDGE_STAGES: KnowledgeStage[] = [
  { label: "Iniciando jornada", icon: <BookOpen className="h-4 w-4" />, threshold: 0, color: "text-blue-400" },
  { label: "Adquirindo conhecimento", icon: <Sparkles className="h-4 w-4" />, threshold: 20, color: "text-amber-400" },
  { label: "Aprofundando conceitos", icon: <BookOpen className="h-4 w-4" />, threshold: 50, color: "text-emerald-400" },
  { label: "Consolidando aprendizado", icon: <Trophy className="h-4 w-4" />, threshold: 80, color: "text-primary" },
]

function getKnowledgeStage(progress: number): KnowledgeStage {
  let current = KNOWLEDGE_STAGES[0]
  for (const stage of KNOWLEDGE_STAGES) {
    if (progress >= stage.threshold) current = stage
  }
  return current
}

interface VideoPlayerModalProps {
  episode: Episode | null
  content: VideoContent | null
  onClose: () => void
  onNextEpisode?: () => void
  onPlayEpisode?: (episode: Episode) => void
}

export function VideoPlayerModal({
  episode,
  content,
  onClose,
  onNextEpisode,
  onPlayEpisode,
}: VideoPlayerModalProps) {
  const isMobile = useIsMobile()
  const [phase, setPhase] = useState<PlayerPhase>("playing")
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [episodeSheetOpen, setEpisodeSheetOpen] = useState(false)
  const [isScrubbing, setIsScrubbing] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const scrubberRef = useRef<HTMLDivElement>(null)

  const SIMULATED_DURATION = 15

  const resetState = useCallback(() => {
    setPhase("playing")
    setProgress(0)
    setIsPlaying(true)
    setShowControls(true)
    setEpisodeSheetOpen(false)
  }, [])

  useEffect(() => {
    if (episode) {
      document.body.style.overflow = "hidden"
      resetState()
    }
    return () => {
      document.body.style.overflow = ""
      if (timerRef.current) clearInterval(timerRef.current)
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current)
    }
  }, [episode, resetState])

  // Simulate playback progress
  useEffect(() => {
    if (!episode || phase !== "playing") return

    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setProgress((prev) => {
          const next = prev + 100 / (SIMULATED_DURATION * 10)
          if (next >= 100) {
            if (timerRef.current) clearInterval(timerRef.current)
            setPhase("completed")
            setIsPlaying(false)
            return 100
          }
          return next
        })
      }, 100)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [episode, isPlaying, phase])

  // Auto-hide controls
  const scheduleHideControls = useCallback(() => {
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current)
    if (phase === "playing" && isPlaying && !episodeSheetOpen) {
      controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000)
    }
  }, [phase, isPlaying, episodeSheetOpen])

  const handleInteraction = useCallback(() => {
    setShowControls(true)
    scheduleHideControls()
  }, [scheduleHideControls])

  // Touch scrubbing
  const handleScrub = useCallback(
    (clientX: number) => {
      if (!scrubberRef.current) return
      const rect = scrubberRef.current.getBoundingClientRect()
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
      setProgress(pct)
    },
    []
  )

  const handleScrubStart = useCallback(
    (clientX: number) => {
      setIsScrubbing(true)
      setIsPlaying(false)
      handleScrub(clientX)
    },
    [handleScrub]
  )

  const handleScrubEnd = useCallback(() => {
    setIsScrubbing(false)
    if (progress < 100) setIsPlaying(true)
  }, [progress])

  // Touch handlers for the scrubber
  const onTouchStartScrub = useCallback(
    (e: React.TouchEvent) => {
      e.stopPropagation()
      handleScrubStart(e.touches[0].clientX)
    },
    [handleScrubStart]
  )

  const onTouchMoveScrub = useCallback(
    (e: React.TouchEvent) => {
      e.stopPropagation()
      if (isScrubbing) handleScrub(e.touches[0].clientX)
    },
    [isScrubbing, handleScrub]
  )

  // Mouse handlers for the scrubber
  const onMouseDownScrub = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      handleScrubStart(e.clientX)
      const onMove = (ev: MouseEvent) => handleScrub(ev.clientX)
      const onUp = () => {
        setIsScrubbing(false)
        setIsPlaying(true)
        window.removeEventListener("mousemove", onMove)
        window.removeEventListener("mouseup", onUp)
      }
      window.addEventListener("mousemove", onMove)
      window.addEventListener("mouseup", onUp)
    },
    [handleScrubStart, handleScrub]
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (episodeSheetOpen) {
          setEpisodeSheetOpen(false)
        } else {
          onClose()
        }
      }
      if (e.key === " ") {
        e.preventDefault()
        if (phase === "playing") setIsPlaying((p) => !p)
      }
    }
    if (episode) window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [episode, onClose, phase, episodeSheetOpen])

  if (!episode || !content) return null

  const stage = getKnowledgeStage(progress)
  const progressPercent = Math.min(100, Math.round(progress))
  const allEpisodes = content.episodes

  /* ═══════════════════════════════════════════════════
     Episode bottom sheet (mobile)
  ═══════════════════════════════════════════════════ */
  const EpisodeBottomSheet = () => (
    <div
      className={`fixed inset-0 z-[210] transition-all duration-300 ${episodeSheetOpen ? "pointer-events-auto" : "pointer-events-none"}`}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${episodeSheetOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setEpisodeSheetOpen(false)}
      />

      {/* Sheet */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-card rounded-t-2xl transition-transform duration-300 ease-out ${
          episodeSheetOpen ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "70vh" }}
      >
        {/* Handle */}
        <div className="flex items-center justify-center py-3">
          <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-3 border-b border-border">
          <div>
            <h3 className="text-foreground text-base font-bold">Episodios</h3>
            <p className="text-muted-foreground text-xs">{content.title}</p>
          </div>
          <button
            type="button"
            onClick={() => setEpisodeSheetOpen(false)}
            className="flex items-center justify-center h-8 w-8 rounded-full bg-secondary text-muted-foreground"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        {/* Episode list */}
        <div className="overflow-y-auto overscroll-contain" style={{ maxHeight: "calc(70vh - 80px)" }}>
          {allEpisodes.map((ep) => {
            const isActive = ep.number === episode.number
            return (
              <button
                key={ep.number}
                type="button"
                onClick={() => {
                  if (!isActive && onPlayEpisode) {
                    onPlayEpisode(ep)
                  }
                  setEpisodeSheetOpen(false)
                }}
                className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors ${
                  isActive ? "bg-primary/10" : "active:bg-secondary"
                }`}
              >
                {/* Thumbnail */}
                <div className="relative flex-shrink-0 w-28 aspect-video rounded-lg overflow-hidden">
                  <Image
                    src={ep.thumbnail || "/placeholder.svg"}
                    alt={ep.title}
                    fill
                    className="object-cover"
                    sizes="112px"
                  />
                  {isActive && (
                    <div className="absolute inset-0 bg-primary/30 flex items-center justify-center">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                        <Pause className="h-3.5 w-3.5 fill-primary-foreground text-primary-foreground" />
                      </div>
                    </div>
                  )}
                  {!isActive && (
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="h-8 w-8 rounded-full bg-black/50 flex items-center justify-center">
                        <Play className="h-3.5 w-3.5 fill-white text-white ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[10px] font-bold ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                      E{ep.number}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{ep.duration}</span>
                  </div>
                  <p className={`text-sm font-semibold truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                    {ep.title}
                  </p>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                    {ep.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black"
      onMouseMove={!isMobile ? handleInteraction : undefined}
      onClick={isMobile ? handleInteraction : undefined}
      role="dialog"
      aria-modal="true"
      aria-label={`Reproduzindo: ${episode.title}`}
    >
      {/* Video simulation (thumbnail as background — course thumbnail for consistency) */}
      {phase === "playing" && (
        <>
          <div className="absolute inset-0">
            <Image
              src={content.thumbnail || content.heroImage || "/placeholder.svg"}
              alt={content.title}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>

          {/* Knowledge stage indicator - top center */}
          <div
            className={`absolute top-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full bg-black/60 backdrop-blur-md px-4 py-2 transition-opacity duration-500 ${
              showControls ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className={`${stage.color} animate-pulse`}>
              {stage.icon}
            </div>
            <span className={`text-sm font-medium ${stage.color}`}>
              {stage.label}
            </span>
            <span className="text-muted-foreground text-xs ml-1">
              {progressPercent}%
            </span>
          </div>

          {/* Knowledge progress bar (thin top bar) */}
          <div className="absolute top-0 left-0 right-0 z-30 h-1 bg-muted-foreground/20">
            <div
              className="h-full bg-primary transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Controls overlay */}
          <div
            className={`absolute inset-0 z-20 flex flex-col justify-between transition-opacity duration-300 ${
              showControls ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Top bar */}
            <div className="flex items-center justify-between p-4">
              <div className="flex-1 min-w-0 mr-3">
                <p className="text-white text-sm font-semibold truncate">
                  {content.title}
                </p>
                <p className="text-white/60 text-xs truncate">
                  E{episode.number}: {episode.title}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onClose() }}
                className="flex items-center justify-center h-10 w-10 md:h-9 md:w-9 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors flex-shrink-0"
                aria-label="Fechar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Center play/pause */}
            <div className="flex items-center justify-center flex-1">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying) }}
                className="flex items-center justify-center h-18 w-18 md:h-16 md:w-16 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                style={{ height: isMobile ? "72px" : "64px", width: isMobile ? "72px" : "64px" }}
                aria-label={isPlaying ? "Pausar" : "Reproduzir"}
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8 md:h-7 md:w-7 fill-white" />
                ) : (
                  <Play className="h-8 w-8 md:h-7 md:w-7 fill-white ml-1" />
                )}
              </button>
            </div>

            {/* Bottom controls */}
            <div className="p-4 pb-6 md:pb-4" onClick={(e) => e.stopPropagation()}>
              {/* Scrubber / progress bar -- themed with primary color + touch-friendly */}
              <div
                ref={scrubberRef}
                className="relative mb-3 group/bar cursor-pointer touch-none"
                onMouseDown={onMouseDownScrub}
                onTouchStart={onTouchStartScrub}
                onTouchMove={onTouchMoveScrub}
                onTouchEnd={handleScrubEnd}
              >
                {/* Track */}
                <div className={`${isScrubbing || isMobile ? "h-2" : "h-1 group-hover/bar:h-2"} transition-all bg-white/20 rounded-full overflow-visible relative`}>
                  {/* Filled */}
                  <div
                    className="absolute top-0 left-0 h-full bg-primary rounded-full transition-[width] duration-100 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                  {/* Thumb -- always visible on mobile, hover-only on desktop */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-primary shadow-lg shadow-primary/30 transition-all ${
                      isMobile || isScrubbing
                        ? "h-4 w-4 -ml-2 opacity-100"
                        : "h-3 w-3 -ml-1.5 opacity-0 group-hover/bar:opacity-100"
                    }`}
                    style={{ left: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Button row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 md:gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="text-white hover:text-white/80 transition-colors p-1"
                    aria-label={isPlaying ? "Pausar" : "Reproduzir"}
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5 fill-white" />
                    )}
                  </button>
                  {onNextEpisode && (
                    <button
                      type="button"
                      onClick={onNextEpisode}
                      className="text-white hover:text-white/80 transition-colors p-1"
                      aria-label="Proximo episodio"
                    >
                      <SkipForward className="h-5 w-5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsMuted(!isMuted)}
                    className="text-white hover:text-white/80 transition-colors p-1"
                    aria-label={isMuted ? "Ativar som" : "Desativar som"}
                  >
                    {isMuted ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </button>
                  <span className="text-white/60 text-xs">
                    {episode.duration}
                  </span>
                </div>
                <div className="flex items-center gap-4 md:gap-3">
                  {/* Episode list button */}
                  {allEpisodes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setEpisodeSheetOpen(true)}
                      className="text-white hover:text-white/80 transition-colors p-1 relative"
                      aria-label="Lista de episodios"
                    >
                      <ListVideo className="h-5 w-5" />
                      <span className="absolute -top-1 -right-1.5 bg-primary text-primary-foreground text-[8px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
                        {allEpisodes.length}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-white hover:text-white/80 transition-colors p-1"
                    aria-label="Tela cheia"
                  >
                    <Maximize className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Completion screen — course thumbnail for consistency */}
      {phase === "completed" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="absolute inset-0">
            <Image
              src={content.thumbnail || content.heroImage || "/placeholder.svg"}
              alt=""
              fill
              sizes="100vw"
              className="object-cover blur-xl scale-110"
            />
            <div className="absolute inset-0 bg-black/80" />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-30 flex items-center justify-center h-10 w-10 md:h-9 md:w-9 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative z-20 max-w-xl w-full mx-6 text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping" />
                <div className="relative flex items-center justify-center h-16 w-16 rounded-full bg-emerald-400/20">
                  <CheckCircle2 className="h-9 w-9 text-emerald-400" />
                </div>
              </div>
            </div>

            <h2 className="text-white text-2xl font-bold mb-2">
              Episodio concluido!
            </h2>
            <p className="text-white/60 text-sm mb-1">
              {content.title} - E{episode.number}
            </p>
            <p className="text-white text-lg font-semibold mb-8">
              {episode.title}
            </p>

            <div className="text-left bg-white/5 backdrop-blur-md rounded-xl p-5 md:p-6 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-primary" />
                <h3 className="text-white text-base font-bold">
                  O que voce aprendeu
                </h3>
              </div>
              <div className="flex flex-col gap-3">
                {episode.learningSummary.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-white/85 text-sm leading-relaxed">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              {onNextEpisode && (
                <button
                  type="button"
                  onClick={onNextEpisode}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-6 py-3.5 md:py-3 text-sm font-semibold hover:bg-primary/90 transition-colors"
                >
                  Proximo episodio
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-full border border-white/30 bg-transparent px-6 py-3.5 md:py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Episode bottom sheet */}
      <EpisodeBottomSheet />
    </div>
  )
}
