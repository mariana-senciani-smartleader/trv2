
import { useEffect, useRef, useState, useCallback } from "react"
import {
  EpisodePlayerModal,
  EpisodeListSheet,
  type EpisodeListItem,
} from "@smartleader/ui"
import type { Episode, VideoContent } from "@/lib/content-data"

type PlayerPhase = "playing" | "completed"

interface VideoPlayerModalProps {
  episode: Episode | null
  content: VideoContent | null
  onClose: () => void
  onNextEpisode?: () => void
  onPlayEpisode?: (episode: Episode) => void
  /** Disparado uma vez quando o vídeo chega ao fim (atividade de vídeo do curso). */
  onComplete?: () => void
  /** "Bloquear avanço do vídeo" · desliga o arraste da linha do tempo. */
  lockSeek?: boolean
}

export function VideoPlayerModal({
  episode,
  content,
  onClose,
  onNextEpisode,
  onPlayEpisode,
  onComplete,
  lockSeek = false,
}: VideoPlayerModalProps) {
  const [phase, setPhase] = useState<PlayerPhase>("playing")
  const [progress, setProgress] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [episodeSheetOpen, setEpisodeSheetOpen] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const SIMULATED_DURATION = 15

  const resetState = useCallback(() => {
    setPhase("playing")
    setProgress(0)
    setIsPlaying(true)
    setEpisodeSheetOpen(false)
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reinicia o player (fase/progresso/play) quando o `episode` muda; sincroniza state interno com a prop externa
    if (episode) resetState()
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [episode, resetState])

  /* Avisa quem abriu o player quando o vídeo termina · ref pra não reagir a
     um callback novo a cada render do pai. */
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])
  useEffect(() => {
    if (phase === "completed") onCompleteRef.current?.()
  }, [phase])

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

  if (!episode || !content) return null

  const allEpisodes = content.episodes
  const posterSrc = content.thumbnail || content.heroImage || "/placeholder.svg"

  const sheetEpisodes: EpisodeListItem[] = allEpisodes.map((ep) => ({
    id: String(ep.number),
    numberLabel: `E${ep.number}`,
    title: ep.title,
    description: ep.description,
    duration: ep.duration,
    thumbnail: ep.thumbnail,
  }))

  const handleSelectEpisode = (id: string) => {
    const ep = allEpisodes.find((e) => String(e.number) === id)
    if (ep && onPlayEpisode) onPlayEpisode(ep)
  }

  return (
    <>
      <EpisodePlayerModal
        open
        episodeTitle={episode.title}
        contentTitle={content.title}
        episodeNumberLabel={`E${episode.number}`}
        posterSrc={posterSrc}
        progress={progress}
        onSeek={lockSeek ? undefined : setProgress}
        isPlaying={isPlaying}
        onPlayingChange={setIsPlaying}
        muted={isMuted}
        onMutedChange={setIsMuted}
        phase={phase}
        totalTime={episode.duration}
        onClose={onClose}
        onOpenEpisodeList={
          allEpisodes.length > 1 ? () => setEpisodeSheetOpen(true) : undefined
        }
        episodeCount={allEpisodes.length}
        onNext={onNextEpisode}
        learningSummary={episode.learningSummary}
        /* Sem a pílula de estágio, a barra fina do topo e o X · dentro do curso
           o player fica limpo; quem fecha é o Esc. */
        showKnowledgeStage={false}
        showTopProgress={false}
        showCloseButton={false}
        ariaLabel={`Reproduzindo: ${episode.title}`}
      />

      <EpisodeListSheet
        open={episodeSheetOpen}
        onOpenChange={setEpisodeSheetOpen}
        title={content.title}
        episodes={sheetEpisodes}
        activeEpisodeId={String(episode.number)}
        onSelectEpisode={handleSelectEpisode}
      />
    </>
  )
}
