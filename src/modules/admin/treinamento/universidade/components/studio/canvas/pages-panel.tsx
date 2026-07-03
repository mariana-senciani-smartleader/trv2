
import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  Globe,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Search,
  Check,
} from "lucide-react"
import { academies, academyCategories } from "@/lib/academy-data"
import { UNIVERSITY_ID } from "@/lib/studio/studio-persistence"

interface PagesPanelProps {
  /** ID da página atualmente em edição (vem do `useParams().id` do editor). */
  currentPageId?: string
}

const categoryNameById: Record<string, string> = academyCategories.reduce(
  (acc, c) => {
    acc[c.id] = c.name
    return acc
  },
  {} as Record<string, string>,
)

export function PagesPanel({ currentPageId }: PagesPanelProps) {
  const router = useRouter()
  const isUniversityActive = currentPageId === UNIVERSITY_ID
  const isAcademyActive = !!currentPageId && !isUniversityActive
  const [expanded, setExpanded] = useState<boolean>(isAcademyActive)
  const [search, setSearch] = useState("")

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- expande a secao quando uma academy fica ativa (sincroniza com prop derivada de rota); mover pra render mudaria o comportamento
    if (isAcademyActive) setExpanded(true)
  }, [isAcademyActive])

  const filteredAcademies = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return academies
    return academies.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        (categoryNameById[a.category] ?? "").toLowerCase().includes(q),
    )
  }, [search])

  function goTo(pageId: string) {
    if (pageId === currentPageId) return
    router.push(`/studio/academy/${pageId}`)
  }

  return (
    <div className="p-3 space-y-3" aria-label="Páginas da universidade">
      <div>
        <p className="px-1 pb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
          Página principal
        </p>
        <PageCard
          icon={<Globe className="h-4 w-4" />}
          title="Universidade"
          subtitle="Página inicial da universidade"
          active={isUniversityActive}
          onClick={() => goTo(UNIVERSITY_ID)}
        />
      </div>

      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left transition-colors ${
            isAcademyActive
              ? "border-violet-500/60 bg-violet-500/10 hover:bg-violet-500/15"
              : "border-border hover:bg-muted/40"
          }`}
          aria-expanded={expanded}
          aria-controls="pages-panel-academies-list"
        >
          <BookOpen className="h-4 w-4 text-violet-300 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              Conteúdo da universidade
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {academies.length} academias editáveis
            </p>
          </div>
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
        </button>

        {expanded && (
          <div id="pages-panel-academies-list" className="mt-2 space-y-2">
            <label className="relative block">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar academia..."
                className="w-full pl-8 pr-3 py-2 text-xs rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-violet-400/60"
                aria-label="Buscar academia"
              />
            </label>

            {filteredAcademies.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                Nenhuma academia encontrada para "{search}".
              </p>
            ) : (
              <ul className="space-y-1.5 max-h-[55vh] overflow-y-auto pr-1">
                {filteredAcademies.map((academy) => {
                  const active = currentPageId === academy.slug
                  return (
                    <li key={academy.id}>
                      <button
                        type="button"
                        onClick={() => goTo(academy.slug)}
                        className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-md border text-left transition-colors ${
                          active
                            ? "border-violet-500/60 bg-violet-500/10"
                            : "border-transparent hover:border-violet-400/40 hover:bg-muted/40"
                        }`}
                        aria-current={active ? "page" : undefined}
                      >
                        <div className="relative h-8 w-8 rounded-md overflow-hidden border border-border shrink-0 bg-muted">
                          <Image
                            src={academy.thumbnail || "/placeholder.svg"}
                            alt=""
                            fill
                            sizes="32px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">
                            {academy.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate">
                            {categoryNameById[academy.category] ?? academy.category}
                          </p>
                        </div>
                        {active && (
                          <Check className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

interface PageCardProps {
  icon: React.ReactNode
  title: string
  subtitle: string
  active: boolean
  onClick: () => void
}

function PageCard({ icon, title, subtitle, active, onClick }: PageCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-colors ${
        active
          ? "border-violet-500/60 bg-violet-500/10"
          : "border-border hover:border-violet-400/40 hover:bg-muted/40"
      }`}
      aria-current={active ? "page" : undefined}
    >
      <div
        className={`flex items-center justify-center h-8 w-8 rounded-md shrink-0 ${
          active
            ? "bg-violet-500/20 text-violet-300"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{title}</p>
        <p className="text-[11px] text-muted-foreground truncate">{subtitle}</p>
      </div>
      {active && <Check className="h-3.5 w-3.5 text-violet-400 shrink-0" />}
    </button>
  )
}
