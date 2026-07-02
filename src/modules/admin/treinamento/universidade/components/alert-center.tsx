
import Image from "next/image"
import {
  AlertTriangle,
  Clock,
  Pin,
  ArrowRight,
  ChevronDown,
  Plus,
  Search,
  X,
  Check,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useMemo, useRef, useState, useEffect, useCallback } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

// ─── Types ────────────────────────────────────────────────────────────────────

type AlertLevel = "critical" | "attention" | "informative"
type DrawerFilter = "all" | "critical" | "attention" | "informative"

export interface CourseAlert {
  id: string
  level: AlertLevel
  courseTitle: string
  academyName: string
  days?: number
  href?: string
  contentId?: string
  thumbnail?: string
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_ALERTS: CourseAlert[] = [
  { id: "a1", level: "critical",    courseTitle: "Compliance & Ética Corporativa", academyName: "Academia de Governança", days: 5,  contentId: "c4", thumbnail: "/images/course-compliance.jpg" },
  { id: "a2", level: "critical",    courseTitle: "Segurança da Informação",         academyName: "Academia de Tecnologia",  days: 12, contentId: "2",  thumbnail: "/images/thumb-2.jpg"           },
  { id: "a3", level: "attention",   courseTitle: "Liderança Situacional",           academyName: "Academia de Liderança",   days: 3,  contentId: "1",  thumbnail: "/images/thumb-1.jpg"           },
  { id: "a4", level: "attention",   courseTitle: "Gestão de Conflitos",             academyName: "Academia de Pessoas",     days: 7,  contentId: "1",  thumbnail: "/images/trail-pessoas.jpg"     },
  { id: "a5", level: "informative", courseTitle: "Fundamentos de Agilidade",        academyName: "Academia de Inovação",              contentId: "2",  thumbnail: "/images/trail-digital.jpg"     },
  { id: "a6", level: "informative", courseTitle: "Excel para Gestores",             academyName: "Academia de Negócios",              contentId: "3",  thumbnail: "/images/thumb-3.jpg"           },
]

// ─── Config ───────────────────────────────────────────────────────────────────

const LEVEL_CONFIG = {
  critical: {
    icon: AlertTriangle,
    label: "Atrasado",
    accent: "border-l-red-500",
    rowBg: "bg-red-500/[0.04] hover:bg-red-500/[0.07]",
    iconColor: "text-red-500",
    labelColor: "text-red-500",
    dot: "bg-red-500 animate-pulse",
    statusText: (days?: number) => `${days} dia${(days ?? 0) !== 1 ? "s" : ""} em atraso`,
    statusColor: "text-red-400",
    sectionTitle: "Em atraso",
    sectionHint: "Resolva primeiro — impacto direto em compliance e prazos.",
  },
  attention: {
    icon: Clock,
    label: "Vencendo",
    accent: "border-l-amber-500",
    rowBg: "bg-amber-500/[0.03] hover:bg-amber-500/[0.06]",
    iconColor: "text-amber-500",
    labelColor: "text-amber-500",
    dot: "bg-amber-400",
    statusText: (days?: number) => `Vence em ${days} dia${(days ?? 0) !== 1 ? "s" : ""}`,
    statusColor: "text-amber-400",
    sectionTitle: "Vencendo em breve",
    sectionHint: "Priorize o que está mais próximo do vencimento.",
  },
  informative: {
    icon: Pin,
    label: "Obrigatório",
    accent: "border-l-violet-500",
    rowBg: "bg-violet-500/[0.03] hover:bg-violet-500/[0.05]",
    iconColor: "text-violet-400",
    labelColor: "text-violet-400",
    dot: "bg-violet-400",
    statusText: () => "Pendente de conclusão",
    statusColor: "text-violet-400",
    sectionTitle: "Obrigatórios pendentes",
    sectionHint: "Conclua quando os itens acima estiverem sob controle.",
  },
} as const

// ─── AlertRow (inline — sem thumb) ───────────────────────────────────────────

function AlertRow({
  alert,
  onSelectContent,
}: {
  alert: CourseAlert
  onSelectContent?: (contentId: string) => void
}) {
  const cfg = LEVEL_CONFIG[alert.level]
  const Icon = cfg.icon
  return (
    <button
      type="button"
      onClick={() => alert.contentId && onSelectContent?.(alert.contentId)}
      className={cn(
        "group w-full flex items-center gap-3 pl-3 pr-4 py-3 text-left",
        "border-l-2 transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50",
        cfg.accent, cfg.rowBg,
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", cfg.iconColor)} aria-hidden />
      <div className="flex-1 min-w-0">
        <p className="text-foreground text-sm font-medium leading-snug truncate">{alert.courseTitle}</p>
        <p className="text-muted-foreground text-xs mt-0.5 truncate">{alert.academyName}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className={cn("text-xs font-medium tabular-nums whitespace-nowrap hidden sm:block", cfg.statusColor)}>
          {cfg.statusText(alert.days)}
        </span>
        <span className={cn("flex items-center gap-1 text-xs font-semibold transition-transform duration-150 group-hover:translate-x-0.5", cfg.labelColor)}>
          Acessar <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </button>
  )
}

// ─── DrawerAlertCard (com thumb) ─────────────────────────────────────────────

function DrawerAlertCard({
  alert,
  onSelectContent,
}: {
  alert: CourseAlert
  onSelectContent?: (contentId: string) => void
}) {
  const cfg = LEVEL_CONFIG[alert.level]
  const Icon = cfg.icon
  return (
    <button
      type="button"
      onClick={() => alert.contentId && onSelectContent?.(alert.contentId)}
      className={cn(
        "group w-full flex items-center gap-3 p-3 text-left rounded-xl border border-border/60 transition-colors duration-150",
        "hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        "border-l-4", cfg.accent.replace("border-l-", "border-l-"),
      )}
    >
      {/* Thumbnail */}
      <div className="relative h-12 w-[72px] shrink-0 overflow-hidden rounded-md bg-muted">
        {alert.thumbnail ? (
          <Image src={alert.thumbnail} alt={alert.courseTitle} fill sizes="72px" className="object-cover" />
        ) : (
          <div className={cn("flex h-full w-full items-center justify-center", cfg.iconColor)}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Icon className={cn("h-3 w-3 shrink-0", cfg.iconColor)} aria-hidden />
          <span className={cn("text-[11px] font-semibold uppercase tracking-wide", cfg.labelColor)}>{cfg.label}</span>
        </div>
        <p className="text-foreground text-sm font-semibold leading-snug mt-0.5 line-clamp-1">{alert.courseTitle}</p>
        <p className="text-muted-foreground text-xs mt-0.5 truncate">{alert.academyName}</p>
      </div>

      {/* Status + CTA */}
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className={cn("text-xs font-medium tabular-nums whitespace-nowrap", cfg.statusColor)}>
          {cfg.statusText(alert.days)}
        </span>
        <span className={cn("flex items-center gap-1 text-xs font-semibold transition-transform group-hover:translate-x-0.5", cfg.labelColor)}>
          Acessar <ArrowRight className="h-3 w-3" />
        </span>
      </div>
    </button>
  )
}

// ─── Drawer filter dropdown ───────────────────────────────────────────────────

const DRAWER_FILTER_OPTIONS: { id: DrawerFilter; label: string; icon: typeof AlertTriangle; iconColor: string }[] = [
  { id: "all",         label: "Todos",               icon: Pin,           iconColor: "text-muted-foreground" },
  { id: "critical",    label: "Em atraso",            icon: AlertTriangle, iconColor: "text-red-500"           },
  { id: "attention",   label: "Vencendo em breve",    icon: Clock,         iconColor: "text-amber-500"         },
  { id: "informative", label: "Obrigatórios",         icon: Pin,           iconColor: "text-violet-500"        },
]

function DrawerFilterDropdown({
  value,
  onChange,
  counts,
}: {
  value: DrawerFilter
  onChange: (f: DrawerFilter) => void
  counts: Record<DrawerFilter, number>
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", outside)
    return () => document.removeEventListener("mousedown", outside)
  }, [])

  const selected = DRAWER_FILTER_OPTIONS.find((o) => o.id === value)!
  const SelIcon = selected.icon

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border px-3 h-9 text-sm font-medium transition-colors",
          value !== "all"
            ? "border-primary/50 bg-primary/10 text-primary"
            : "border-border bg-secondary/50 text-foreground hover:bg-secondary",
        )}
        aria-expanded={open}
        aria-label="Filtrar pendências"
      >
        <SelIcon className={cn("h-3.5 w-3.5 shrink-0", value !== "all" ? "text-primary" : selected.iconColor)} />
        <span className="hidden sm:inline">{selected.label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-border bg-popover shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {DRAWER_FILTER_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const isActive = value === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => { onChange(opt.id); setOpen(false) }}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-sm text-left transition-colors",
                  isActive ? "bg-primary/10 text-primary font-semibold" : "text-foreground hover:bg-secondary/60",
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : opt.iconColor)} />
                <span className="flex-1">{opt.label}</span>
                {counts[opt.id] > 0 && (
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                    isActive ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"
                  )}>
                    {counts[opt.id]}
                  </span>
                )}
                {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Sheet drawer ─────────────────────────────────────────────────────────────

function AlertDrawer({
  open,
  onOpenChange,
  sorted,
  onSelectContent,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  sorted: CourseAlert[]
  onSelectContent?: (contentId: string) => void
}) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<DrawerFilter>("all")
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 100)
  }, [open])

  const q = query.trim().toLowerCase()

  const filtered = useMemo(() => {
    return sorted.filter((a) => {
      const matchLevel = filter === "all" || a.level === filter
      const matchQuery = !q || a.courseTitle.toLowerCase().includes(q) || a.academyName.toLowerCase().includes(q)
      return matchLevel && matchQuery
    })
  }, [sorted, filter, q])

  const groups = useMemo(() => {
    const levels: AlertLevel[] = ["critical", "attention", "informative"]
    return levels
      .map((level) => ({ level, items: filtered.filter((a) => a.level === level) }))
      .filter((g) => g.items.length > 0)
  }, [filtered])

  const counts: Record<DrawerFilter, number> = {
    all:         sorted.length,
    critical:    sorted.filter((a) => a.level === "critical").length,
    attention:   sorted.filter((a) => a.level === "attention").length,
    informative: sorted.filter((a) => a.level === "informative").length,
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col overflow-hidden border-l border-border p-0">
        {/* Header */}
        <SheetHeader className="px-5 pt-5 pb-4 border-b border-border shrink-0">
          <SheetTitle className="text-lg">Todas as pendências</SheetTitle>
          <SheetDescription className="text-sm leading-relaxed">
            Ordem sugerida:{" "}
            <strong className="text-foreground font-medium">atrasados</strong>,{" "}
            <strong className="text-foreground font-medium">vencendo</strong> e{" "}
            <strong className="text-foreground font-medium">obrigatórios</strong> pendentes.
          </SheetDescription>
        </SheetHeader>

        {/* Search + filter */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border shrink-0">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 h-9">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar pendências…"
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 outline-none"
              aria-label="Buscar pendências"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Limpar busca">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <DrawerFilterDropdown value={filter} onChange={setFilter} counts={counts} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-5">
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Search className="h-8 w-8 text-muted-foreground/40 mb-3" />
              <p className="text-foreground text-sm font-medium">Nenhum resultado</p>
              <p className="text-muted-foreground text-xs mt-1">Tente buscar por outro termo ou remova o filtro.</p>
            </div>
          )}

          {groups.map(({ level, items }) => {
            const cfg = LEVEL_CONFIG[level]
            return (
              <div key={level} className="space-y-2">
                {/* Section header */}
                <div className="flex items-start gap-2.5 rounded-lg bg-secondary/40 border border-border/60 px-3 py-2.5">
                  <cfg.icon className={cn("h-4 w-4 shrink-0 mt-0.5", cfg.iconColor)} aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-foreground leading-tight">{cfg.sectionTitle}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{cfg.sectionHint}</p>
                  </div>
                </div>
                {/* Cards with thumbnail */}
                <div className="space-y-2">
                  {items.map((alert) => (
                    <DrawerAlertCard key={alert.id} alert={alert} onSelectContent={onSelectContent} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ─── AlertCenter ─────────────────────────────────────────────────────────────

const INITIAL_VISIBLE = 4

interface AlertCenterProps {
  alerts?: CourseAlert[]
  onSelectContent?: (contentId: string) => void
  highlighted?: boolean
}

export function AlertCenter({ alerts = MOCK_ALERTS, onSelectContent, highlighted = false }: AlertCenterProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [pulsing, setPulsing] = useState(false)

  // Scroll into view and trigger one-shot pulse when highlighted activates
  useEffect(() => {
    if (!highlighted) return
    const el = document.getElementById("alert-center-section")
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
    }
    // brief delay so scroll settles before pulse is visible
    const t1 = setTimeout(() => setPulsing(true), 300)
    const t2 = setTimeout(() => setPulsing(false), 1200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [highlighted])

  const sorted = useMemo(() => {
    const critical    = alerts.filter((a) => a.level === "critical").sort((a, b) => (b.days ?? 0) - (a.days ?? 0))
    const attention   = alerts.filter((a) => a.level === "attention").sort((a, b) => (a.days ?? 0) - (b.days ?? 0))
    const informative = alerts.filter((a) => a.level === "informative")
    return [...critical, ...attention, ...informative]
  }, [alerts])

  if (sorted.length === 0) return null

  const criticalCount    = alerts.filter((a) => a.level === "critical").length
  const attentionCount   = alerts.filter((a) => a.level === "attention").length
  const pendingCount     = alerts.filter((a) => a.level === "informative").length
  const visible          = sorted.slice(0, INITIAL_VISIBLE)
  const hiddenCount      = sorted.length - INITIAL_VISIBLE

  return (
    <>
      <section
        id="alert-center-section"
        className={cn(
          "mb-6 uc-animate uc-fade-up uc-delay-2",
          pulsing && "alert-pulse-once",
        )}
        aria-label="Pendências e prazos"
      >
        <div className="flex items-center justify-between mb-2 px-0.5">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-foreground text-sm font-semibold">Pendências</h2>
            <div className="flex items-center gap-1.5">
              {criticalCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-800/50 bg-red-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-red-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                  {criticalCount} atrasado{criticalCount !== 1 ? "s" : ""}
                </span>
              )}
              {attentionCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-800/40 bg-amber-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                  {attentionCount} vencendo
                </span>
              )}
              {pendingCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-800/40 bg-violet-950/40 px-2.5 py-0.5 text-[11px] font-semibold text-violet-400">
                  {pendingCount} obrigatório{pendingCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-card/50 overflow-hidden divide-y divide-border/40">
          {visible.map((alert) => (
            <AlertRow key={alert.id} alert={alert} onSelectContent={onSelectContent} />
          ))}
          {hiddenCount > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/40 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Ver mais {hiddenCount} pendência{hiddenCount !== 1 ? "s" : ""}
            </button>
          )}
        </div>
      </section>

      <AlertDrawer open={drawerOpen} onOpenChange={setDrawerOpen} sorted={sorted} onSelectContent={onSelectContent} />
    </>
  )
}
