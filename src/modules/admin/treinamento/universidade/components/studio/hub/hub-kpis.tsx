
import { useMemo } from "react"
import {
  Globe,
  Layers,
  BookOpen,
  Users,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
} from "lucide-react"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import { MOCK_CONTEUDOS } from "@/lib/studio/studio-conteudos-data"
import { loadMembers, loadInvitations } from "@/lib/studio/studio-access"
import { cn } from "@/lib/utils"

interface HubKpisProps {
  university: AcademyDraft | null
  academies: AcademyDraft[]
  onNavigate: (tab: "academia" | "conteudos" | "pessoas") => void
  /** Click no card "Página inicial" abre o preview público em nova aba. */
  onOpenPreview: () => void
}

export function HubKpis({ university, academies, onNavigate, onOpenPreview }: HubKpisProps) {
  const isPublished = university?.status === "published"

  const academyStats = useMemo(() => {
    const published = academies.filter((a) => a.status === "published").length
    const draft = academies.filter((a) => a.status === "draft").length
    return { total: academies.length, published, draft }
  }, [academies])

  const contentStats = useMemo(() => {
    const total = MOCK_CONTEUDOS.length
    const visible = MOCK_CONTEUDOS.filter((c) => c.visible).length
    return { total, visible }
  }, [])

  const peopleStats = useMemo(() => {
    if (typeof window === "undefined") return { total: 0, pending: 0 }
    const members = loadMembers()
    const invites = loadInvitations()
    const pending = invites.filter((i) => i.status === "pending").length
    return { total: members.length, pending }
  }, [])

  return (
    <section
      aria-label="Indicadores da universidade"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8"
    >
      <KpiCard
        icon={<Globe className="h-5 w-5" />}
        label="Página inicial"
        value={
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-base font-semibold",
              isPublished ? "text-emerald-300" : "text-amber-300",
            )}
          >
            {isPublished ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <CircleDashed className="h-4 w-4" />
            )}
            {isPublished ? "No ar" : "Não publicada"}
          </span>
        }
        sub={isPublished ? "Visível para todos os usuários" : "Publique para liberar"}
        accent={isPublished ? "emerald" : "amber"}
        onClick={onOpenPreview}
        ctaLabel={isPublished ? "Ver no ar" : "Abrir preview"}
      />
      <KpiCard
        icon={<Layers className="h-5 w-5" />}
        label="Academias"
        value={<span className="text-2xl font-bold text-white">{academyStats.total}</span>}
        sub={`${academyStats.published} publicadas · ${academyStats.draft} rascunhos`}
        accent="violet"
        onClick={() => onNavigate("academia")}
      />
      <KpiCard
        icon={<BookOpen className="h-5 w-5" />}
        label="Conteúdos"
        value={<span className="text-2xl font-bold text-white">{contentStats.total}</span>}
        sub={`${contentStats.visible} visíveis · ${contentStats.total - contentStats.visible} ocultos`}
        accent="blue"
        onClick={() => onNavigate("conteudos")}
      />
      <KpiCard
        icon={<Users className="h-5 w-5" />}
        label="Pessoas"
        value={<span className="text-2xl font-bold text-white">{peopleStats.total}</span>}
        sub={
          peopleStats.pending > 0
            ? `${peopleStats.pending} convite${peopleStats.pending === 1 ? "" : "s"} pendente${peopleStats.pending === 1 ? "" : "s"}`
            : "Nenhum convite pendente"
        }
        accent="pink"
        onClick={() => onNavigate("pessoas")}
      />
    </section>
  )
}

interface KpiCardProps {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  sub: string
  accent: "violet" | "blue" | "emerald" | "amber" | "pink"
  onClick?: () => void
  ctaLabel?: string
}

const ACCENT_BG: Record<KpiCardProps["accent"], string> = {
  violet: "bg-violet-500/15 text-violet-300",
  blue: "bg-blue-500/15 text-blue-300",
  emerald: "bg-emerald-500/15 text-emerald-300",
  amber: "bg-amber-500/15 text-amber-300",
  pink: "bg-pink-500/15 text-pink-300",
}

function KpiCard({ icon, label, value, sub, accent, onClick, ctaLabel }: KpiCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-2xl border border-white/10 bg-[#12121a] p-4 hover:border-violet-500/40 hover:bg-[#16161f] focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className={cn("inline-flex items-center justify-center h-9 w-9 rounded-xl", ACCENT_BG[accent])}>
          {icon}
        </span>
        <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
      </div>
      <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500 mb-1">
        {label}
      </p>
      <div className="mb-1">{value}</div>
      <p className="text-xs text-gray-500 truncate" title={sub}>
        {ctaLabel ? (
          <span className="text-violet-300/80 group-hover:text-violet-300">
            {ctaLabel} →
          </span>
        ) : (
          sub
        )}
      </p>
      {ctaLabel && <p className="text-[10px] text-gray-600 truncate mt-0.5">{sub}</p>}
    </button>
  )
}
