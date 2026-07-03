
import { useState, useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, MessageSquare, Check, Heart } from "lucide-react"
import { recommendations } from "@/lib/recommendations-data"
import { cn } from "@/lib/utils"

const AVATAR_COLORS = [
  "from-violet-500 to-purple-600",
  "from-blue-500 to-cyan-500",
  "from-pink-500 to-rose-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-indigo-500 to-blue-600",
]

interface RecommendationsRowProps {
  onOpenContent: (contentId: string) => void
}

function RecommendationCard({
  rec,
  onOpenContent,
}: {
  rec: (typeof recommendations)[0]
  onOpenContent: (contentId: string) => void
}) {
  const [showMessage, setShowMessage] = useState(false)
  const [thanked, setThanked] = useState(rec.thanked)

  return (
    <div className="flex-shrink-0 w-[300px] rounded-2xl bg-card border border-border/50 overflow-hidden group/card hover:border-border transition-colors">
      {/* Thumbnail */}
      <div
        className="relative aspect-video cursor-pointer overflow-hidden"
        onClick={() => onOpenContent(rec.contentId)}
      >
        <Image
          src={rec.contentThumbnail}
          alt={rec.contentTitle}
          fill
          className="object-cover transition-transform duration-300 group-hover/card:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        {rec.isNew && (
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-pink-500 text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
            Nova
          </span>
        )}

        <p className="absolute bottom-2.5 left-3 right-3 text-sm font-semibold text-white line-clamp-2 drop-shadow-lg">
          {rec.contentTitle}
        </p>
      </div>

      {/* Recommender info */}
      <div className="p-3.5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {rec.recommenders.map((r, i) => (
              <div
                key={r.id}
                className={cn(
                  "w-7 h-7 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-card",
                  AVATAR_COLORS[i % AVATAR_COLORS.length]
                )}
                title={r.name}
              >
                {r.avatar}
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-foreground truncate">
              {rec.recommenders.map((r) => r.name.split(" ")[0]).join(", ")}
            </p>
            <p className="text-[10px] text-muted-foreground">{rec.timestamp}</p>
          </div>
        </div>

        {/* Toggle message */}
        <button
          onClick={() => setShowMessage(!showMessage)}
          className="inline-flex items-center gap-1.5 text-xs text-primary font-medium hover:underline"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          {showMessage ? "Ocultar mensagem" : "Ver mensagem"}
        </button>

        {showMessage && (
          <p className="text-xs text-muted-foreground leading-relaxed bg-muted/50 rounded-xl p-3 animate-in fade-in slide-in-from-top-1 duration-200">
            &quot;{rec.message}&quot;
          </p>
        )}

        {/* Thank button */}
        <button
          onClick={() => setThanked(true)}
          disabled={thanked}
          className={cn(
            "w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all",
            thanked
              ? "bg-emerald-500/10 text-emerald-600 cursor-default"
              : "bg-primary/10 text-primary hover:bg-primary/20"
          )}
        >
          {thanked ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Agradecido!
            </>
          ) : (
            <>
              <Heart className="w-3.5 h-3.5" />
              Agradecer indicacao
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export function RecommendationsRow({ onOpenContent }: RecommendationsRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [showLeft, setShowLeft] = useState(false)
  const [showRight, setShowRight] = useState(true)

  const newCount = recommendations.filter((r) => r.isNew).length

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setShowLeft(el.scrollLeft > 10)
    setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction === "left" ? -320 : 320, behavior: "smooth" })
  }

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="px-4 md:px-0">
        <div className="flex items-center gap-3 mb-1">
          <h2 className="text-xl font-bold text-foreground">Recomendacoes do seu time</h2>
          {newCount > 0 && (
            <span className="relative inline-flex items-center px-2.5 py-0.5 rounded-full bg-pink-500/10 text-pink-500 text-xs font-bold animate-bounce">
              {newCount} {newCount === 1 ? "nova" : "novas"}
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-pink-500 rounded-full animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-pink-500 rounded-full" />
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Conteudos indicados por colegas para o seu desenvolvimento
        </p>
      </div>

      {/* Scroll area */}
      <div className="relative group">
        {/* Left arrow */}
        {showLeft && (
          <button
            onClick={() => scroll("left")}
            className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 border border-border shadow-lg flex items-center justify-center text-foreground transition-opacity hidden md:flex"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Right arrow */}
        {showRight && (
          <button
            onClick={() => scroll("right")}
            className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card/90 border border-border shadow-lg flex items-center justify-center text-foreground transition-opacity hidden md:flex"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-4 overflow-x-auto hide-scrollbar px-4 md:px-0 pb-2"
        >
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.id} rec={rec} onOpenContent={onOpenContent} />
          ))}
        </div>
      </div>
    </section>
  )
}
