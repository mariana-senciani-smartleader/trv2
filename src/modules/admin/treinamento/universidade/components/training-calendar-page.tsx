
import { useMemo, useState, useRef, useCallback } from "react"
import Image from "next/image"
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CheckCircle2,
  PlayCircle,
  Circle,
  Search,
  X,
  ArrowRight,
  ChevronDown,
  SlidersHorizontal,
  Check,
  Clock,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { dispatchOpenVideoContent } from "@/lib/search-modal-events"
import type { PlannedTrainingItem, TrainingPlanStatus } from "@/components/training-calendar"

// ─── Types ────────────────────────────────────────────────────────────────────

interface ScheduledItem extends PlannedTrainingItem {
  day: number
  monthOffset: number
  academy: string
  category: string
}

// ─── Mock data — 3 meses, ~8-10 items/mês ────────────────────────────────────

const RAW_SCHEDULE: Omit<ScheduledItem, "day">[] = [
  // Mês 0
  { id: "t01", title: "LGPD e proteção de dados",              status: "completed",   academy: "Compliance",           category: "Compliance",  periodHint: "Seg 1.ª sem", contentId: "c4", monthOffset: 0, week: 1 },
  { id: "t02", title: "Segurança da informação — baseline",    status: "completed",   academy: "Academia de TI",        category: "Tecnologia",  periodHint: "Qua 1.ª sem", contentId: "2",  monthOffset: 0, week: 1 },
  { id: "t03", title: "Liderança situacional na prática",      status: "in_progress", academy: "Academia de Liderança", category: "Liderança",   periodHint: "Ter 2.ª sem", contentId: "1",  monthOffset: 0, week: 2 },
  { id: "t04", title: "Comunicação assertiva",                 status: "in_progress", academy: "Academia de Pessoas",   category: "Soft Skills", periodHint: "Qui 2.ª sem", contentId: "5",  monthOffset: 0, week: 2 },
  { id: "t05", title: "Gestão de conflitos em equipes",        status: "not_started", academy: "Academia de Liderança", category: "Liderança",   periodHint: "Sex 2.ª sem", contentId: "1",  monthOffset: 0, week: 2 },
  { id: "t06", title: "Diversidade e inclusão no trabalho",    status: "not_started", academy: "RH Estratégico",        category: "Diversidade", periodHint: "Seg 3.ª sem", contentId: "t3", monthOffset: 0, week: 3 },
  { id: "t07", title: "Fundamentos de agilidade",              status: "not_started", academy: "Academia de Inovação",  category: "Inovação",    periodHint: "Ter 3.ª sem", contentId: "2",  monthOffset: 0, week: 3 },
  { id: "t08", title: "Indicadores e OKRs para o time",        status: "not_started", academy: "Gestão & Performance",  category: "Gestão",      periodHint: "Qua 4.ª sem", contentId: "t4", monthOffset: 0, week: 4 },
  { id: "t09", title: "Bem-estar e saúde mental no trabalho",  status: "not_started", academy: "Academia de Pessoas",   category: "Soft Skills", periodHint: "Sex 4.ª sem", contentId: "6",  monthOffset: 0, week: 4 },
  // Mês 1
  { id: "t10", title: "Excelência no atendimento ao cliente",  status: "not_started", academy: "Academia Comercial",    category: "Vendas",      periodHint: "Seg 1.ª sem", contentId: "3",  monthOffset: 1, week: 1 },
  { id: "t11", title: "Negociação consultiva",                 status: "not_started", academy: "Academia Comercial",    category: "Vendas",      periodHint: "Ter 1.ª sem", contentId: "3",  monthOffset: 1, week: 1 },
  { id: "t12", title: "Power BI para gestores",                status: "not_started", academy: "Academia de TI",        category: "Tecnologia",  periodHint: "Qui 2.ª sem", contentId: "t4", monthOffset: 1, week: 2 },
  { id: "t13", title: "Delegação e gestão do tempo",           status: "not_started", academy: "Academia de Liderança", category: "Liderança",   periodHint: "Sex 2.ª sem", contentId: "1",  monthOffset: 1, week: 2 },
  { id: "t14", title: "Design thinking na prática",            status: "not_started", academy: "Academia de Inovação",  category: "Inovação",    periodHint: "Seg 3.ª sem", contentId: "2",  monthOffset: 1, week: 3 },
  { id: "t15", title: "Compliance anticorrupção avançado",     status: "not_started", academy: "Compliance",            category: "Compliance",  periodHint: "Ter 3.ª sem", contentId: "c4", monthOffset: 1, week: 3 },
  { id: "t16", title: "Oratória e storytelling executivo",     status: "not_started", academy: "Academia de Pessoas",   category: "Soft Skills", periodHint: "Qua 4.ª sem", contentId: "5",  monthOffset: 1, week: 4 },
  { id: "t17", title: "Métricas de RH e people analytics",    status: "not_started", academy: "RH Estratégico",        category: "Gestão",      periodHint: "Sex 4.ª sem", contentId: "t4", monthOffset: 1, week: 4 },
  // Mês 2
  { id: "t18", title: "IA aplicada aos negócios",              status: "not_started", academy: "Academia de TI",        category: "Tecnologia",  periodHint: "Seg 1.ª sem", contentId: "2",  monthOffset: 2, week: 1 },
  { id: "t19", title: "Comunicação executiva e storytelling",  status: "not_started", academy: "Academia de Pessoas",   category: "Soft Skills", periodHint: "Ter 1.ª sem", contentId: "5",  monthOffset: 2, week: 1 },
  { id: "t20", title: "Liderança de times remotos",            status: "not_started", academy: "Academia de Liderança", category: "Liderança",   periodHint: "Qui 2.ª sem", contentId: "1",  monthOffset: 2, week: 2 },
  { id: "t21", title: "Automação de processos — RPA",          status: "not_started", academy: "Academia de TI",        category: "Tecnologia",  periodHint: "Sex 2.ª sem", contentId: "2",  monthOffset: 2, week: 2 },
  { id: "t22", title: "Compliance anticorrupção",              status: "not_started", academy: "Compliance",            category: "Compliance",  periodHint: "Seg 3.ª sem", contentId: "c4", monthOffset: 2, week: 3 },
  { id: "t23", title: "Gestão financeira para líderes",        status: "not_started", academy: "Gestão & Performance",  category: "Gestão",      periodHint: "Ter 3.ª sem", contentId: "t4", monthOffset: 2, week: 3 },
  { id: "t24", title: "Bem-estar e saúde mental no trabalho",  status: "not_started", academy: "Academia de Pessoas",   category: "Soft Skills", periodHint: "Qua 4.ª sem", contentId: "6",  monthOffset: 2, week: 4 },
  { id: "t25", title: "Workshop de feedback contínuo",         status: "not_started", academy: "Academia de Liderança", category: "Liderança",   periodHint: "Sex 4.ª sem", contentId: "c3", monthOffset: 2, week: 4 },
]

function buildItems(today: Date): ScheduledItem[] {
  const y0 = today.getFullYear()
  const m0 = today.getMonth()
  const dim = (y: number, m: number) => new Date(y, m + 1, 0).getDate()

  // deterministic day offsets per id so items don't cluster on the same day
  const dayOffsets: Record<string, number> = {
    t01: 0, t02: 2, t03: 1, t04: 3, t05: 4,
    t06: 0, t07: 2, t08: 2, t09: 4,
    t10: 0, t11: 2, t12: 3, t13: 4, t14: 0, t15: 2, t16: 2, t17: 4,
    t18: 0, t19: 2, t20: 3, t21: 4, t22: 0, t23: 2, t24: 2, t25: 4,
  }

  return RAW_SCHEDULE.map((s) => {
    const month = (m0 + s.monthOffset) % 12
    const year  = y0 + Math.floor((m0 + s.monthOffset) / 12)
    const daysInMonth = dim(year, month)
    const weekStart = [1, 8, 15, 22][(s.week ?? 1) - 1] ?? 1
    const offset = dayOffsets[s.id] ?? 0
    const day = Math.min(weekStart + offset, daysInMonth)
    return { ...s, day }
  })
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const WEEK_DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]

const STATUS_PILL: Record<TrainingPlanStatus, string> = {
  completed:   "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  in_progress: "bg-primary/20 text-primary border-primary/30",
  not_started: "bg-secondary text-muted-foreground border-border/60",
}

const STATUS_DOT: Record<TrainingPlanStatus, string> = {
  completed:   "bg-emerald-500",
  in_progress: "bg-primary",
  not_started: "bg-muted-foreground/40",
}

const STATUS_COPY: Record<TrainingPlanStatus, string> = {
  completed:   "Concluído",
  in_progress: "Em andamento",
  not_started: "Não iniciado",
}

// ─── Content thumbnails by contentId ─────────────────────────────────────────

const CONTENT_THUMBS: Record<string, { thumbnail: string; subtitle: string; duration: string }> = {
  "1":   { thumbnail: "/images/thumb-1.jpg",            subtitle: "Inspire equipes e transforme resultados",      duration: "48h" },
  "2":   { thumbnail: "/images/thumb-2.jpg",            subtitle: "Lidere a transformação digital",                duration: "36h" },
  "3":   { thumbnail: "/images/thumb-3.jpg",            subtitle: "Mapeie e evolua suas habilidades",              duration: "32h" },
  "5":   { thumbnail: "/images/trail-comunicacao.jpg",  subtitle: "Comunique com impacto e clareza",               duration: "28h" },
  "6":   { thumbnail: "/images/trail-bemestar.jpg",     subtitle: "Saúde e bem-estar no trabalho",                 duration: "24h" },
  "c4":  { thumbnail: "/images/course-compliance.jpg",  subtitle: "Ética e transparência nos negócios",            duration: "40h" },
  "c3":  { thumbnail: "/images/trail-pessoas.jpg",      subtitle: "Coaching de alta performance",                  duration: "20h" },
  "t3":  { thumbnail: "/images/trend-3.jpg",            subtitle: "Diversidade como vantagem competitiva",         duration: "24h" },
  "t4":  { thumbnail: "/images/trail-digital.jpg",      subtitle: "Decisões inteligentes com people analytics",   duration: "32h" },
}

// ─── Hover popover ────────────────────────────────────────────────────────────

interface HoverState {
  item: ScheduledItem
  rect: DOMRect
}

function EventHoverCard({ hoverState }: { hoverState: HoverState }) {
  const { item, rect } = hoverState
  const meta = item.contentId ? CONTENT_THUMBS[item.contentId] : undefined

  // Position: above the element by default, flip below if near top
  const top  = rect.top > 220 ? rect.top - 8 : rect.bottom + 8
  const left = Math.max(8, Math.min(rect.left + rect.width / 2 - 140, window.innerWidth - 296))
  const isAbove = rect.top > 220

  return (
    <div
      className={cn(
        "pointer-events-none fixed z-[300] w-72 rounded-xl border border-border bg-popover shadow-2xl overflow-hidden",
        "animate-in fade-in zoom-in-95 duration-150",
        isAbove ? "origin-bottom" : "origin-top",
      )}
      style={{
        top:  isAbove ? undefined : top,
        bottom: isAbove ? window.innerHeight - top : undefined,
        left,
      }}
    >
      {/* Thumbnail */}
      {meta ? (
        <div className="relative h-36 w-full bg-muted">
          <Image src={meta.thumbnail} alt={item.title} fill sizes="288px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-2 left-3 right-3">
            <span className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
              STATUS_PILL[item.status],
            )}>
              <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[item.status])} />
              {STATUS_COPY[item.status]}
            </span>
          </div>
        </div>
      ) : (
        <div className="h-20 w-full bg-secondary flex items-center justify-center">
          <CalendarDays className="h-8 w-8 text-muted-foreground/30" />
        </div>
      )}

      {/* Info */}
      <div className="px-3 py-3 space-y-1.5">
        <p className="text-foreground text-sm font-semibold leading-snug line-clamp-2">{item.title}</p>
        {meta?.subtitle && (
          <p className="text-muted-foreground text-xs leading-snug line-clamp-1">{meta.subtitle}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
          <span className="text-xs text-muted-foreground">{item.academy}</span>
          {meta?.duration && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {meta.duration}
            </span>
          )}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">
            {item.category}
          </span>
        </div>
        {item.periodHint && (
          <p className="text-[11px] text-muted-foreground/70">{item.periodHint}</p>
        )}
      </div>
    </div>
  )
}

function StatusIcon({ status, size = 14 }: { status: TrainingPlanStatus; size?: number }) {
  const style = { width: size, height: size }
  switch (status) {
    case "completed":   return <CheckCircle2 className="shrink-0 text-emerald-500 fill-current" style={style} strokeWidth={1.5} />
    case "in_progress": return <PlayCircle   className="shrink-0 text-primary"                  style={style} strokeWidth={2}   />
    default:            return <Circle       className="shrink-0 text-muted-foreground/50"       style={style} strokeWidth={2}   />
  }
}

function monthAtOffset(base: Date, offset: number) {
  return new Date(base.getFullYear(), base.getMonth() + offset, 1)
}

function formatMonthFull(d: Date) {
  const raw = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(d)
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

function buildCells(monthDate: Date): (number | null)[] {
  const year  = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDow    = (new Date(year, month, 1).getDay() + 6) % 7 // Mon=0
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = Array(firstDow).fill(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

// ─── Filter dropdown ──────────────────────────────────────────────────────────

function FilterDropdown<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string; dot?: string }[]
  value: T
  onChange: (v: T) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = options.find((o) => o.id === value)!

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border px-3 h-9 text-sm font-medium transition-colors",
          value !== options[0].id
            ? "border-primary/50 bg-primary/10 text-primary"
            : "border-border bg-secondary/50 text-foreground hover:bg-secondary",
        )}
      >
        {selected.dot && <span className={cn("h-2 w-2 rounded-full shrink-0", selected.dot)} />}
        <span>{selected.label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform ml-0.5", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 min-w-[180px] rounded-xl border border-border bg-popover shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {options.map((opt) => {
            const isActive = value === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => { onChange(opt.id); setOpen(false) }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors",
                  isActive ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-secondary/60",
                )}
              >
                {opt.dot && <span className={cn("h-2 w-2 rounded-full shrink-0", opt.dot)} />}
                <span className="flex-1">{opt.label}</span>
                {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── TrainingCalendarPage ─────────────────────────────────────────────────────

type StatusFilter   = "all" | TrainingPlanStatus
type CategoryFilter = "all" | string

export function TrainingCalendarPage() {
  const today    = useMemo(() => new Date(), [])
  const allItems = useMemo(() => buildItems(today), [today])

  const [offset,     setOffset]     = useState(0)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [catFilter,  setCatFilter]  = useState<CategoryFilter>("all")
  const [query,      setQuery]      = useState("")
  const [expandDay,  setExpandDay]  = useState<number | null>(null)
  const [detailItem, setDetailItem] = useState<ScheduledItem | null>(null)
  const [hoverState, setHoverState] = useState<HoverState | null>(null)
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handlePillMouseEnter = useCallback((item: ScheduledItem, e: React.MouseEvent) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setHoverState({ item, rect })
  }, [])

  const handlePillMouseLeave = useCallback(() => {
    hoverTimeout.current = setTimeout(() => setHoverState(null), 80)
  }, [])

  const monthDate  = useMemo(() => monthAtOffset(today, offset), [today, offset])
  const monthLabel = useMemo(() => formatMonthFull(monthDate), [monthDate])
  const cells      = useMemo(() => buildCells(monthDate), [monthDate])

  const todayDay = today.getMonth() === monthDate.getMonth() && today.getFullYear() === monthDate.getFullYear()
    ? today.getDate() : null

  const categories = useMemo(() => {
    const cats = Array.from(new Set(allItems.map((i) => i.category))).sort()
    return cats
  }, [allItems])

  const q = query.trim().toLowerCase()

  const visibleItems = useMemo(() =>
    allItems.filter((item) => {
      if (item.monthOffset !== offset) return false
      if (statusFilter !== "all" && item.status !== statusFilter) return false
      if (catFilter !== "all" && item.category !== catFilter) return false
      if (q && !item.title.toLowerCase().includes(q) && !item.academy.toLowerCase().includes(q)) return false
      return true
    }),
    [allItems, offset, statusFilter, catFilter, q],
  )

  const byDay = useMemo(() => {
    const map = new Map<number, ScheduledItem[]>()
    visibleItems.forEach((item) => {
      const arr = map.get(item.day) ?? []
      arr.push(item)
      map.set(item.day, arr)
    })
    return map
  }, [visibleItems])

  const statusOptions: { id: StatusFilter; label: string; dot?: string }[] = [
    { id: "all",         label: "Todos os status" },
    { id: "completed",   label: "Concluídos",    dot: "bg-emerald-500" },
    { id: "in_progress", label: "Em andamento",  dot: "bg-primary"     },
    { id: "not_started", label: "Não iniciados", dot: "bg-muted-foreground/40" },
  ]

  const categoryOptions: { id: CategoryFilter; label: string }[] = [
    { id: "all", label: "Todas as categorias" },
    ...categories.map((c) => ({ id: c, label: c })),
  ]

  const activeFiltersCount = (statusFilter !== "all" ? 1 : 0) + (catFilter !== "all" ? 1 : 0)

  const clearFilters = () => { setStatusFilter("all"); setCatFilter("all"); setQuery("") }

  return (
    <div className="uc-page-wrapper w-full bg-background">
      <div className="mx-auto max-w-[1240px] px-4 py-5 md:px-8">

        {/* ── Top bar ── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-5">
          {/* Left */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-foreground text-xl font-bold tracking-tight leading-tight">{monthLabel}</h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                {new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" }).format(monthDate)}
                {" – "}
                {new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", year: "numeric" }).format(
                  new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)
                )}
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search */}
            <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 h-9 w-52">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar treinamentos…"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Nav */}
            <div className="flex items-center gap-0.5 rounded-lg border border-border bg-secondary/50 p-0.5">
              <button type="button" disabled={offset === 0} onClick={() => { setOffset((o) => Math.max(0, o - 1)); setExpandDay(null) }}
                className={cn("flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                  offset > 0 ? "text-foreground hover:bg-secondary" : "cursor-not-allowed text-muted-foreground/30")}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setOffset(0)}
                className="h-8 rounded-md px-3 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                Hoje
              </button>
              <button type="button" disabled={offset === 2} onClick={() => { setOffset((o) => Math.min(2, o + 1)); setExpandDay(null) }}
                className={cn("flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                  offset < 2 ? "text-foreground hover:bg-secondary" : "cursor-not-allowed text-muted-foreground/30")}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ── Filter bar ── */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="flex items-center gap-1.5 text-muted-foreground mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">Filtrar:</span>
          </div>

          {/* Status dropdown */}
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
          />

          {/* Category dropdown */}
          <FilterDropdown
            label="Categoria"
            options={categoryOptions}
            value={catFilter}
            onChange={setCatFilter}
          />

          {/* Active filter pills */}
          {statusFilter !== "all" && (
            <span className="flex items-center gap-1.5 rounded-full bg-primary/15 border border-primary/30 px-2.5 py-1 text-xs font-medium text-primary">
              {STATUS_COPY[statusFilter as TrainingPlanStatus]}
              <button type="button" onClick={() => setStatusFilter("all")} aria-label="Remover filtro de status">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {catFilter !== "all" && (
            <span className="flex items-center gap-1.5 rounded-full bg-primary/15 border border-primary/30 px-2.5 py-1 text-xs font-medium text-primary">
              {catFilter}
              <button type="button" onClick={() => setCatFilter("all")} aria-label="Remover filtro de categoria">
                <X className="h-3 w-3" />
              </button>
            </span>
          )}

          {/* Clear all */}
          {activeFiltersCount > 0 && (
            <button type="button" onClick={clearFilters}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2">
              Limpar filtros
            </button>
          )}

          {/* Count */}
          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {visibleItems.length} atividade{visibleItems.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* ── Calendar grid ── */}
        <div className="rounded-xl border border-border overflow-hidden">
          {/* Week headers */}
          <div className="grid grid-cols-7 border-b border-border bg-secondary/20">
            {WEEK_DAYS.map((d) => (
              <div key={d} className="py-2.5 text-center text-[11px] font-semibold text-muted-foreground uppercase tracking-wide border-r last:border-r-0 border-border/50">
                {d}
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="grid grid-cols-7">
            {cells.map((day, i) => {
              if (!day) {
                return (
                  <div key={`p-${i}`}
                    className="min-h-[100px] border-r last:border-r-0 border-b border-border/30 bg-muted/5" />
                )
              }

              const isToday = day === todayDay
              const items   = byDay.get(day) ?? []
              const VISIBLE = 3
              const shown   = expandDay === day ? items : items.slice(0, VISIBLE)
              const extra   = items.length - VISIBLE

              return (
                <div key={day}
                  className={cn(
                    "min-h-[100px] border-r last:border-r-0 border-b border-border/30 p-1.5 flex flex-col gap-1",
                    isToday && "bg-primary/[0.03]",
                  )}
                >
                  {/* Day number */}
                  <span
                    className={cn(
                      "self-start flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold mb-0.5",
                      isToday ? "bg-primary text-primary-foreground" : "text-foreground",
                    )}
                  >
                    {day}
                  </span>

                  {/* Pills */}
                  {shown.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDetailItem(item)}
                      onMouseEnter={(e) => handlePillMouseEnter(item, e)}
                      onMouseLeave={handlePillMouseLeave}
                      className={cn(
                        "group w-full flex items-center gap-1 rounded-md border px-1.5 py-1 text-left transition-all text-[11px] font-medium leading-tight",
                        "hover:brightness-110 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50",
                        STATUS_PILL[item.status],
                      )}
                    >
                      <StatusIcon status={item.status} size={10} />
                      <span className="truncate flex-1">{item.title}</span>
                    </button>
                  ))}

                  {extra > 0 && expandDay !== day && (
                    <button type="button" onClick={() => setExpandDay(day)}
                      className="text-left text-[11px] text-muted-foreground hover:text-foreground pl-1 transition-colors">
                      + {extra} mais
                    </button>
                  )}
                  {expandDay === day && items.length > VISIBLE && (
                    <button type="button" onClick={() => setExpandDay(null)}
                      className="text-left text-[11px] text-muted-foreground hover:text-foreground pl-1 transition-colors">
                      Ver menos
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Empty state */}
        {visibleItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <CalendarDays className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-foreground text-sm font-medium">Nenhum treinamento encontrado</p>
            <p className="text-muted-foreground text-xs mt-1">
              {q ? "Tente buscar por outro termo." : "Nenhuma atividade para estes filtros neste mês."}
            </p>
            {(activeFiltersCount > 0 || q) && (
              <button type="button" onClick={clearFilters}
                className="mt-4 text-xs text-primary hover:underline">
                Limpar todos os filtros
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Hover card ── */}
      {hoverState && <EventHoverCard hoverState={hoverState} />}

      {/* ── Event detail modal ── */}
      {detailItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDetailItem(null)} />
          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-border bg-popover shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <StatusIcon status={detailItem.status} size={18} />
                <div>
                  <p className="text-foreground text-sm font-bold leading-snug">{detailItem.title}</p>
                  <p className="text-muted-foreground text-xs mt-1">{detailItem.academy}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={cn("flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium border", STATUS_PILL[detailItem.status])}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[detailItem.status])} />
                      {STATUS_COPY[detailItem.status]}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{detailItem.periodHint}</span>
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => setDetailItem(null)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="px-5 py-4">
              <div className="flex items-center gap-2 mb-4 text-xs text-muted-foreground">
                <span className="rounded-full bg-secondary px-2.5 py-1">{detailItem.category}</span>
              </div>
              <button
                type="button"
                onClick={() => { detailItem.contentId && dispatchOpenVideoContent(detailItem.contentId); setDetailItem(null) }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                Abrir treinamento
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
