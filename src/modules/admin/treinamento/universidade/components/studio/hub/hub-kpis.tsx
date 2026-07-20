
import { useMemo } from "react"
import {
  CheckCircle2,
  CircleDashed,
  Globe,
  Layers,
  BookOpen,
  Users,
} from "lucide-react"
import { HubKpis as DSHubKpis, type HubKpiItem } from "@smartleader/ui"
import type { AcademyDraft } from "@/lib/studio/studio-types"
import { MOCK_CONTEUDOS } from "@/lib/studio/studio-conteudos-data"
import { loadMembers, loadInvitations } from "@/lib/studio/studio-access"

interface HubKpisProps {
  university: AcademyDraft | null
  academies: AcademyDraft[]
  onNavigate: (tab: "academia" | "conteudos" | "pessoas") => void
  onOpenPreview: () => void
}

export function HubKpis({
  university,
  academies,
  onNavigate,
  onOpenPreview,
}: HubKpisProps) {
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

  const items: HubKpiItem[] = [
    {
      id: "home",
      icon: <Globe className="h-5 w-5" />,
      label: "Página inicial",
      value: (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "1rem", fontWeight: 600 }}>
          {isPublished ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <CircleDashed className="h-4 w-4" />
          )}
          {isPublished ? "No ar" : "Não publicada"}
        </span>
      ),
      sub: isPublished ? "Visível para todos os usuários" : "Publique para liberar",
      accent: isPublished ? "emerald" : "amber",
      onClick: onOpenPreview,
      ctaLabel: isPublished ? "Ver no ar" : "Abrir preview",
    },
    {
      id: "academies",
      icon: <Layers className="h-5 w-5" />,
      label: "Academias",
      value: <span style={{ fontSize: "1.5rem", fontWeight: 700 }}>{academyStats.total}</span>,
      sub: `${academyStats.published} publicadas · ${academyStats.draft} rascunhos`,
      accent: "violet",
      onClick: () => onNavigate("academia"),
    },
    {
      id: "content",
      icon: <BookOpen className="h-5 w-5" />,
      label: "Conteúdos",
      value: <span style={{ fontSize: "1.5rem", fontWeight: 700 }}>{contentStats.total}</span>,
      sub: `${contentStats.visible} visíveis · ${contentStats.total - contentStats.visible} ocultos`,
      accent: "blue",
      onClick: () => onNavigate("conteudos"),
    },
    {
      id: "people",
      icon: <Users className="h-5 w-5" />,
      label: "Pessoas",
      value: <span style={{ fontSize: "1.5rem", fontWeight: 700 }}>{peopleStats.total}</span>,
      sub:
        peopleStats.pending > 0
          ? `${peopleStats.pending} convite${peopleStats.pending === 1 ? "" : "s"} pendente${peopleStats.pending === 1 ? "" : "s"}`
          : "Nenhum convite pendente",
      accent: "pink",
      onClick: () => onNavigate("pessoas"),
    },
  ]

  return <DSHubKpis items={items} />
}
