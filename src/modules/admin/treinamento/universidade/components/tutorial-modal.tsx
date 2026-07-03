
import { useState, useRef } from "react"
import { X, Sparkles, Palette, Maximize2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface TutorialModalProps {
  open: boolean
  onClose: () => void
}

export function TutorialModal({ open, onClose }: TutorialModalProps) {
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hovering, setHovering] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const expandedVideoRef = useRef<HTMLVideoElement>(null)

  // Sincroniza o estado ao abrir (prop `open` → true). Padrão de "ajustar estado
  // durante o render" recomendado pelo React em vez de useEffect · o fechamento é
  // animado por handleClose, então `visible` não deriva puramente de `open`.
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setVisible(true)
      setClosing(false)
    }
  }

  const handleClose = () => {
    setClosing(true)
    setTimeout(() => {
      setVisible(false)
      setClosing(false)
      setExpanded(false)
      onClose()
    }, 300)
  }

  if (!visible) return null

  return (
    <>
      {/* Main modal */}
      <div
        className={cn(
          "fixed bottom-4 right-4 w-[340px] z-[60] rounded-2xl bg-card border border-border/50 shadow-2xl overflow-hidden transition-all duration-300",
          closing ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
        )}
      >
        {/* Video area */}
        <div
          className="relative aspect-video cursor-pointer group"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onClick={() => setExpanded(true)}
        >
          <video
            ref={videoRef}
            src="/videos/tutorial-theme.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div
            className={cn(
              "absolute inset-0 bg-black/40 flex items-center justify-center gap-2 transition-opacity duration-200",
              hovering ? "opacity-100" : "opacity-0"
            )}
          >
            <Maximize2 className="w-5 h-5 text-white" />
            <span className="text-sm font-medium text-white">Expandir video</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Personalize seu tema</h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Novo
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Agora voce pode personalizar as cores e o tema visual da plataforma. Acesse as configuracoes de aparencia para deixar tudo com a sua cara.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleClose}
              className="flex-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
            >
              Entendi!
            </button>
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

      {/* Expanded video overlay */}
      {expanded && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setExpanded(false)}
        >
          <div className="relative w-full max-w-[900px] mx-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setExpanded(false)}
              className="absolute -top-10 right-0 p-1.5 rounded-lg text-white/70 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <video
              ref={expandedVideoRef}
              src="/videos/tutorial-theme.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  )
}
