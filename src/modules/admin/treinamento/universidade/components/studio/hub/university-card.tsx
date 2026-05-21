
import { useEffect, useRef, useState } from "react"
import { Building2, Pencil, ExternalLink, Sparkles, MoreVertical, History, CheckCircle2, CircleDashed } from "lucide-react"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import { cn } from "@/lib/utils"

interface UniversityCardProps {
  university: AcademyDraft
  /** Quando true, indica que já existe conteúdo customizado (usado pelo botão de template). */
  hasContent: boolean
  /** Métricas inline mostradas no body (academias, pessoas). */
  metrics?: {
    academiesCount: number
    peopleCount: number
  }
  onEdit: () => void
  onPreview: () => void
  onChangeTemplate: () => void
  onViewHistory?: () => void
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora mesmo"
  if (mins < 60) return `há ${mins}min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `há ${days}d`
  return `há ${Math.floor(days / 30)} meses`
}

export function UniversityCard({
  university,
  hasContent,
  metrics,
  onEdit,
  onPreview,
  onChangeTemplate,
  onViewHistory,
}: UniversityCardProps) {
  const coverUrl = university.config.landing?.heroBackgroundImage
  const isDataUrl = typeof coverUrl === "string" && coverUrl.startsWith("data:")
  const isPublished = university.status === "published"
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [menuOpen])

  return (
    <section className="mb-8">
      <div className="group bg-[#12121a] border border-white/10 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all duration-200 w-full">
        {/* Cover */}
        <div className="relative h-56 md:h-64 bg-gradient-to-br from-violet-900/30 to-indigo-900/30 overflow-hidden">
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              {...(isDataUrl ? {} : {})}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Building2 className="h-14 w-14 text-violet-400/50" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          {/* Badges sobrepostos */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium bg-black/60 text-gray-100 backdrop-blur-md border border-white/15">
              Página inicial
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold backdrop-blur-md border",
                isPublished
                  ? "bg-emerald-500/85 text-white border-emerald-400/40"
                  : "bg-amber-500/85 text-amber-950 border-amber-400/40",
              )}
            >
              {isPublished ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <CircleDashed className="h-3.5 w-3.5" />
              )}
              {isPublished ? "No ar" : "Não publicada"}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-bold text-white text-lg leading-tight">
                {university.name}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Banner, métricas, recomendações e linhas de academias. Editado{" "}
                {timeAgo(university.updatedAt)}.
              </p>
            </div>
            {/* Overflow menu */}
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Mais ações da universidade"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-10 z-30 w-56 rounded-xl border border-white/10 bg-[#161620] shadow-2xl py-1.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      onChangeTemplate()
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-200 hover:bg-white/5 transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    {hasContent ? "Trocar template" : "Aplicar template"}
                  </button>
                  {onViewHistory && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false)
                        onViewHistory()
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-200 hover:bg-white/5 transition-colors"
                    >
                      <History className="h-3.5 w-3.5 text-blue-300" />
                      Histórico de versões
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Métricas inline */}
          {metrics && (
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span>
                <strong className="text-gray-300 font-semibold">
                  {metrics.academiesCount}
                </strong>{" "}
                academia{metrics.academiesCount === 1 ? "" : "s"}
              </span>
              <span aria-hidden>·</span>
              <span>
                <strong className="text-gray-300 font-semibold">
                  {metrics.peopleCount}
                </strong>{" "}
                pessoa{metrics.peopleCount === 1 ? "" : "s"}
              </span>
            </div>
          )}

          {/* Ações */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 transition-colors"
            >
              <Pencil className="h-4 w-4" />
              Editar página inicial
            </button>
            <button
              onClick={onPreview}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-gray-300 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Preview
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
