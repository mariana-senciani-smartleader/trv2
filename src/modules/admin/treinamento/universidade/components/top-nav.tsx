
import { useState, useRef, useEffect, useCallback, useMemo, type ReactNode } from "react"
import {
  Search,
  Bell,
  Sparkles,
  Settings,
  BarChart3,
  X,
  ChevronLeft,
  ChevronDown,
  Building2,
  Check,
  Sun,
  Moon,
  Pencil,
  Camera,
  Menu,
  LayoutDashboard,
  HelpCircle,
  BookOpen,
  Heart,
  Award,
  UserPlus,
  MessageSquare,
  TrendingUp,
  GraduationCap,
  Trophy,
  ShieldAlert,
  CalendarClock,
  AlertTriangle,
  CalendarDays,
  Siren,
} from "lucide-react"
import Image from "next/image"
import type { Academy, Company } from "@/lib/academy-data"
import { companies } from "@/lib/academy-data"
import { ThemePicker } from "@/components/theme-picker"
import type { ThemePreset } from "@/lib/theme-presets"
import { dispatchOpenSearchModal } from "@/lib/search-modal-events"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TrainingCalendar } from "@/components/training-calendar"

interface Notification {
  id: string
  type: "recommendation" | "content" | "achievement" | "social" | "system"
  title: string
  description: string
  avatar?: string
  timestamp: string
  read: boolean
  thumbnail?: string
}

const NOTIFICATIONS: Notification[] = [
  { id: "n1",  type: "recommendation", title: "Ana Carolina te indicou um conteudo", description: "Academia de Lideranca — \"Achei muito relevante para o seu desenvolvimento!\"", avatar: "AC", timestamp: "2min", read: false, thumbnail: "/images/thumb-1.jpg" },
  { id: "n2",  type: "recommendation", title: "Bruno Oliveira te indicou um conteudo", description: "Academia de Inovacao — \"Tem relacao com nosso projeto atual!\"", avatar: "BO", timestamp: "15min", read: false, thumbnail: "/images/thumb-2.jpg" },
  { id: "n3",  type: "content",        title: "Novo conteudo disponivel", description: "Trilha de Lideranca Estrategica recebeu 3 novos modulos", timestamp: "30min", read: false, thumbnail: "/images/trail-lideranca.jpg" },
  { id: "n4",  type: "recommendation", title: "Camila e Daniel te indicaram", description: "Academia de Cultura Organizacional — \"Material excelente para o time!\"", avatar: "CF", timestamp: "1h", read: false, thumbnail: "/images/trend-3.jpg" },
  { id: "n5",  type: "achievement",    title: "Parabens! Voce completou um modulo", description: "Fundamentos da Lideranca — Certificado disponivel", timestamp: "2h", read: false, thumbnail: "/images/thumb-1.jpg" },
  { id: "n6",  type: "social",         title: "Elena agradeceu sua indicacao", description: "Ela adorou o conteudo sobre Metodologias Ageis", avatar: "ER", timestamp: "2h", read: false, thumbnail: "/images/trail-digital.jpg" },
  { id: "n7",  type: "content",        title: "Conteudo atualizado", description: "Academia de Gestao de Projetos foi atualizada com novos cases", timestamp: "3h", read: false, thumbnail: "/images/thumb-3.jpg" },
  { id: "n8",  type: "recommendation", title: "Henrique Costa te indicou", description: "Academia de Competencias — \"Vai te ajudar na avaliacao de desempenho\"", avatar: "HC", timestamp: "4h", read: true, thumbnail: "/images/thumb-3.jpg" },
  { id: "n9",  type: "achievement",    title: "Sequencia de 5 dias!", description: "Voce acessou a plataforma por 5 dias consecutivos. Continue assim!", timestamp: "5h", read: true, thumbnail: "/images/trail-bemestar.jpg" },
  { id: "n10", type: "social",         title: "Felipe agradeceu sua indicacao", description: "Ele ja iniciou a Trilha de Transformacao Digital", avatar: "FM", timestamp: "6h", read: true, thumbnail: "/images/trail-digital.jpg" },
  { id: "n11", type: "content",        title: "Live amanha as 14h", description: "Masterclass: Inteligencia Emocional na Lideranca com Diego Martins", timestamp: "7h", read: true, thumbnail: "/images/thumb-1.jpg" },
  { id: "n12", type: "recommendation", title: "Gabriela Nunes te indicou", description: "Governanca Corporativa — \"Essencial para compliance do nosso setor\"", avatar: "GN", timestamp: "8h", read: true, thumbnail: "/images/course-compliance.jpg" },
  { id: "n13", type: "achievement",    title: "Nivel desbloqueado!", description: "Voce subiu para o nivel Prata com 120h de conteudo consumido", timestamp: "1d", read: true, thumbnail: "/images/trail-lideranca.jpg" },
  { id: "n14", type: "content",        title: "Trilha recomendada para voce", description: "Baseado no seu perfil: Trilha de Comunicacao Executiva", timestamp: "1d", read: true, thumbnail: "/images/trail-comunicacao.jpg" },
  { id: "n15", type: "recommendation", title: "Isabela Ramos te indicou", description: "Marketing de Performance — \"ROI mensuravel em cada campanha\"", avatar: "IR", timestamp: "1d", read: true, thumbnail: "/images/thumb-2.jpg" },
  { id: "n16", type: "social",         title: "3 colegas completaram a mesma trilha", description: "Ana, Bruno e Camila finalizaram Lideranca Estrategica", timestamp: "2d", read: true, thumbnail: "/images/trail-lideranca.jpg" },
  { id: "n17", type: "content",        title: "Novo podcast disponivel", description: "Episodio 12: Tendencias de RH para 2026 com Patricia Lima", timestamp: "2d", read: true, thumbnail: "/images/trail-pessoas.jpg" },
  { id: "n18", type: "recommendation", title: "Joao Pedro te indicou", description: "Automacao e Industria 4.0 — \"Conteudo top sobre IoT industrial\"", avatar: "JP", timestamp: "3d", read: true, thumbnail: "/images/trail-digital.jpg" },
  { id: "n19", type: "achievement",    title: "Certificado emitido", description: "Seu certificado de Bem-estar Corporativo esta pronto para download", timestamp: "3d", read: true, thumbnail: "/images/trail-bemestar.jpg" },
  { id: "n20", type: "recommendation", title: "Karla Duarte te indicou", description: "Gestao Financeira — \"Fundamental para gestores nao-financeiros\"", avatar: "KD", timestamp: "4d", read: true, thumbnail: "/images/thumb-2.jpg" },
]

interface MandatoryContentItem {
  id: string
  title: string
  academy: string
  dueLabel: string
  daysLeft: number
  progressPct: number
  thumbnail: string
}

const MANDATORY_CONTENT: MandatoryContentItem[] = [
  { id: "m1", title: "Integracao e cultura organizacional", academy: "Onboarding corporativo", dueLabel: "Prazo maximo", daysLeft: 5,  progressPct: 40, thumbnail: "/images/thumb-1.jpg" },
  { id: "m2", title: "Seguranca da informacao e LGPD",     academy: "Compliance",            dueLabel: "Obrigatorio ate", daysLeft: 12, progressPct: 0,  thumbnail: "/images/course-compliance.jpg" },
  { id: "m3", title: "Diversidade e inclusao no trabalho", academy: "RH estrategico",         dueLabel: "Prazo maximo",  daysLeft: 21, progressPct: 65, thumbnail: "/images/trend-3.jpg" },
]

interface DeadlineReminderItem {
  id: string
  title: string
  subtitle: string
  dateLabel: string
  urgency: "overdue" | "today" | "soon" | "later"
  thumbnail: string
}

const DEADLINE_REMINDERS: DeadlineReminderItem[] = [
  { id: "d1", title: "Renovacao NR-35 — trabalho em altura", subtitle: "Certificacao valida ate o vencimento", dateLabel: "Vence em 2 dias",    urgency: "soon",    thumbnail: "/images/thumb-3.jpg" },
  { id: "d2", title: "Curso de primeiros socorros",           subtitle: "Exigencia do SESMT",                 dateLabel: "Vence hoje",          urgency: "today",   thumbnail: "/images/thumb-4.jpg" },
  { id: "d3", title: "Treinamento de brigada de incendio",    subtitle: "Renovacao trienal",                  dateLabel: "Atrasado ha 4 dias",  urgency: "overdue", thumbnail: "/images/thumb-3.jpg" },
]

const AVATAR_COLORS = [
  "from-pink-500 to-rose-500",
  "from-blue-500 to-indigo-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-violet-500 to-purple-500",
  "from-cyan-500 to-sky-500",
]

const NOTIF_ICONS: Record<Notification["type"], React.ElementType> = {
  recommendation: UserPlus,
  content: BookOpen,
  achievement: Trophy,
  social: Heart,
  system: Bell,
}

function deadlineUrgencyStyles(u: DeadlineReminderItem["urgency"]) {
  switch (u) {
    case "overdue":
      return {
        bar: "border-l-red-500 bg-red-500/5",
        pill: "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30",
        icon: "text-red-500",
      }
    case "today":
      return {
        bar: "border-l-amber-500 bg-amber-500/5",
        pill: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30",
        icon: "text-amber-600",
      }
    case "soon":
      return {
        bar: "border-l-orange-500 bg-orange-500/5",
        pill: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border border-orange-500/25",
        icon: "text-orange-600",
      }
    default:
      return {
        bar: "border-l-muted-foreground/40 bg-muted/30",
        pill: "bg-muted text-muted-foreground border border-border",
        icon: "text-muted-foreground",
      }
  }
}

function mandatoryAccent(daysLeft: number) {
  if (daysLeft <= 7) return "border-l-red-500"
  if (daysLeft <= 14) return "border-l-amber-500"
  return "border-l-primary"
}

type NotifFilter = "all" | "mandatory" | "deadlines" | "activity"

const FILTER_LABELS: Record<NotifFilter, string> = {
  all:       "Todos",
  mandatory: "Obrigatórios",
  deadlines: "Vencimentos",
  activity:  "Atividade",
}

function FilterDropdown({
  value,
  onChange,
  unreadCount,
}: {
  value: NotifFilter
  onChange: (f: NotifFilter) => void
  unreadCount: number
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [])

  const options: {
    id: NotifFilter
    label: string
    icon: React.ElementType
    iconColor: string
    count: number
  }[] = [
    { id: "all",       label: "Todos",        icon: Bell,        iconColor: "text-muted-foreground",    count: unreadCount + MANDATORY_CONTENT.length + DEADLINE_REMINDERS.length },
    { id: "mandatory", label: "Obrigatórios", icon: ShieldAlert, iconColor: "text-amber-500",           count: MANDATORY_CONTENT.length },
    { id: "deadlines", label: "Vencimentos",  icon: CalendarClock, iconColor: "text-sky-500",           count: DEADLINE_REMINDERS.length },
    { id: "activity",  label: "Atividade",    icon: Bell,        iconColor: "text-primary",             count: unreadCount },
  ]

  const selected = options.find((o) => o.id === value)!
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
        aria-label="Filtrar notificações"
        aria-expanded={open}
      >
        <SelIcon className={cn("h-3.5 w-3.5 shrink-0", value !== "all" ? "text-primary" : selected.iconColor)} />
        <span className="hidden sm:inline">{selected.label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-52 rounded-xl border border-border bg-popover shadow-xl z-[70] overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
          {options.map((opt) => {
            const Icon = opt.icon
            const isActive = value === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => { onChange(opt.id); setOpen(false) }}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-sm text-left transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground hover:bg-secondary/60",
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : opt.iconColor)} />
                <span className="flex-1">{opt.label}</span>
                {opt.count > 0 && (
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                    isActive ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground",
                  )}>
                    {opt.count}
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

function NotificationsDropdown() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(NOTIFICATIONS)
  const [filter, setFilter] = useState<NotifFilter>("all")
  const [query, setQuery] = useState("")
  const ref = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const unreadCount = items.filter((n) => !n.read).length

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 80)
  }, [open])

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, read: true })))

  const q = query.trim().toLowerCase()

  const filteredMandatory = useMemo(() =>
    MANDATORY_CONTENT.filter((m) => !q || m.title.toLowerCase().includes(q) || m.academy.toLowerCase().includes(q)),
    [q])

  const filteredDeadlines = useMemo(() =>
    DEADLINE_REMINDERS.filter((d) => !q || d.title.toLowerCase().includes(q) || d.subtitle.toLowerCase().includes(q)),
    [q])

  const filteredActivity = useMemo(() =>
    items.filter((n) => !q || n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q)),
    [items, q])

  const showMandatory = filter === "all" || filter === "mandatory"
  const showDeadlines = filter === "all" || filter === "deadlines"
  const showActivity  = filter === "all" || filter === "activity"

  const totalResults =
    (showMandatory ? filteredMandatory.length : 0) +
    (showDeadlines ? filteredDeadlines.length : 0) +
    (showActivity  ? filteredActivity.length  : 0)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "relative rounded-md p-1.5 text-muted-foreground transition-colors",
          "hover:text-foreground hover:bg-secondary/80",
          open && "text-primary bg-primary/10 ring-2 ring-primary/40"
        )}
        aria-label="Notificacoes"
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none shadow-sm">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Centro de notificacoes"
          className="absolute top-full right-0 mt-2 w-[min(100vw-1.5rem,440px)] max-h-[min(88vh,660px)] rounded-xl bg-popover border border-border shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col overflow-hidden"
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
            <h3 className="text-foreground text-sm font-bold tracking-tight">Notificações</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-primary text-[11px] font-medium hover:underline shrink-0"
              >
                Marcar todas como lidas
              </button>
            )}
          </div>

          {/* ── Search + Filter dropdown ── */}
          <div className="flex items-center gap-2 px-4 pt-3 pb-3">
            {/* Search */}
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 h-9">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar notificações…"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 outline-none"
                aria-label="Buscar notificações"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Limpar busca">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Filter custom dropdown */}
            <FilterDropdown
              value={filter}
              onChange={setFilter}
              unreadCount={unreadCount}
            />
          </div>

          {/* ── Content ── */}
          <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-border/40">

            {/* Empty search state */}
            {q && totalResults === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center px-6">
                <Search className="h-8 w-8 text-muted-foreground/40 mb-3" />
                <p className="text-foreground text-sm font-medium">Nenhum resultado</p>
                <p className="text-muted-foreground text-xs mt-1">Tente buscar por outro termo.</p>
              </div>
            )}

            {/* Obrigatórios */}
            {showMandatory && filteredMandatory.length > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-popover sticky top-0 z-10 border-b border-border/60">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Obrigatórios</span>
                  <span className="ml-auto text-[10px] text-muted-foreground/70 tabular-nums">{filteredMandatory.length} pendente{filteredMandatory.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="px-3 py-2 space-y-2">
                  {filteredMandatory.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={cn(
                        "group w-full flex items-center gap-3 text-left rounded-lg border border-border/60 bg-secondary/30 p-2.5 transition-colors",
                        "hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                        "border-l-4", mandatoryAccent(m.daysLeft)
                      )}
                    >
                      {/* Thumb */}
                      <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image src={m.thumbnail} alt={m.title} fill sizes="64px" className="object-cover" />
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
                          <div className="h-full bg-primary" style={{ width: `${m.progressPct}%` }} />
                        </div>
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground leading-tight line-clamp-1">{m.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{m.academy}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${m.progressPct}%` }} />
                          </div>
                          <span className="text-[10px] text-muted-foreground tabular-nums">{m.progressPct}%</span>
                        </div>
                      </div>
                      {/* Days badge */}
                      <span className={cn(
                        "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                        m.daysLeft <= 7 ? "bg-red-500/15 text-red-500" : "bg-muted text-muted-foreground"
                      )}>
                        {m.daysLeft}d
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Vencimentos */}
            {showDeadlines && filteredDeadlines.length > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-popover sticky top-0 z-10 border-b border-border/60">
                  <CalendarClock className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Vencimentos</span>
                </div>
                <div className="px-3 py-2 space-y-2">
                  {filteredDeadlines.map((d) => {
                    const st = deadlineUrgencyStyles(d.urgency)
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={cn(
                          "group w-full flex items-center gap-3 text-left rounded-lg border border-border/60 bg-secondary/30 p-2.5 transition-colors",
                          "hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                          "border-l-4", st.bar
                        )}
                      >
                        {/* Thumb */}
                        <div className="relative h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image src={d.thumbnail} alt={d.title} fill sizes="64px" className="object-cover" />
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-foreground leading-tight line-clamp-1">{d.title}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{d.subtitle}</p>
                          <span className={cn("inline-flex mt-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium", st.pill)}>
                            {d.dateLabel}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Atividade recente */}
            {showActivity && filteredActivity.length > 0 && (
              <div>
                <div className="flex items-center gap-2 px-4 py-2 bg-popover sticky top-0 z-10 border-b border-border/60">
                  <Bell className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Atividade</span>
                  {unreadCount > 0 && (
                    <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary tabular-nums">
                      {unreadCount} novas
                    </span>
                  )}
                </div>
                {filteredActivity.map((n, idx) => {
                  const Icon = NOTIF_ICONS[n.type]
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className={cn(
                        "group w-full flex items-center gap-3 px-3 py-2.5 border-b border-border/30 text-left transition-colors",
                        "hover:bg-secondary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50",
                        !n.read && "bg-primary/[0.05]"
                      )}
                      onClick={() => setItems((prev) => prev.map((x) => x.id === n.id ? { ...x, read: true } : x))}
                    >
                      {/* Thumb ou avatar/ícone — nunca os dois juntos */}
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {n.thumbnail ? (
                          <Image src={n.thumbnail} alt="" fill sizes="40px" className="object-cover" />
                        ) : n.avatar ? (
                          <span className={cn(
                            "flex h-full w-full items-center justify-center text-white text-[10px] font-bold bg-gradient-to-br",
                            AVATAR_COLORS[idx % AVATAR_COLORS.length]
                          )}>
                            {n.avatar}
                          </span>
                        ) : (
                          <div className={cn(
                            "flex h-full w-full items-center justify-center",
                            n.type === "achievement" ? "bg-amber-500/20 text-amber-500" :
                            n.type === "content"     ? "bg-blue-500/20 text-blue-500"   :
                            "bg-primary/20 text-primary"
                          )}>
                            <Icon className="h-4 w-4" />
                          </div>
                        )}
                      </div>

                      {/* Text */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={cn("text-xs leading-tight line-clamp-1", !n.read && "font-semibold text-foreground", n.read && "text-foreground")}>
                            {n.title}
                          </p>
                          {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                        </div>
                        <p className="text-muted-foreground text-[11px] leading-snug mt-0.5 line-clamp-1">{n.description}</p>
                        <p className="text-muted-foreground/55 text-[10px] mt-0.5">{n.timestamp}</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function TrainingCalendarHeaderPopover({ children }: { children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="z-[60] w-[min(100vw-1.5rem,400px)] max-h-[min(85vh,560px)] overflow-hidden border-border bg-popover p-0 shadow-xl"
      >
        <TrainingCalendar className="rounded-xl border-0 bg-transparent shadow-none" />
      </PopoverContent>
    </Popover>
  )
}

interface TopNavProps {
  selectedAcademy?: Academy | null
  onBackToUniversity?: () => void
  selectedCompany?: Company | null
  onSelectCompany?: (company: Company) => void
  lightMode?: boolean
  hasDarkMode?: boolean
  onToggleLightMode?: () => void
  isEditMode?: boolean
  onToggleEditMode?: () => void
  isAdmin?: boolean
  isAdminMode?: boolean
  onToggleAdminMode?: () => void
  customThemeId?: string | null
  onSelectTheme?: (theme: ThemePreset) => void
  onApplyCustomColors?: (vars: Record<string, string>) => void
  customLogoUrl?: string | null
  onUploadLogo?: (url: string) => void
  onMenuOpen?: () => void
  onOpenSearch?: () => void
  onOpenTutorial?: () => void
  alertStateActive?: boolean
  onAlertStateClick?: () => void
}

export function TopNav({
  selectedAcademy,
  onBackToUniversity,
  selectedCompany,
  onSelectCompany,
  lightMode,
  hasDarkMode,
  onToggleLightMode,
  isEditMode,
  onToggleEditMode,
  isAdmin,
  isAdminMode,
  onToggleAdminMode,
  customThemeId,
  onSelectTheme,
  onApplyCustomColors,
  customLogoUrl,
  onUploadLogo,
  onMenuOpen,
  onOpenSearch,
  onOpenTutorial,
  alertStateActive = false,
  onAlertStateClick,
}: TopNavProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)

  const handleLogoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      const url = URL.createObjectURL(file)
      onUploadLogo?.(url)
      e.target.value = ""
    },
    [onUploadLogo],
  )

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const hasCustomBrand = selectedCompany && selectedCompany.theme !== "default"

  return (
    <>
    {/* ═══════ MOBILE HEADER (below md) ═══════ */}
    <header className="fixed top-0 left-0 right-0 z-50 flex md:hidden flex-col bg-background/95 backdrop-blur-md border-b border-border">
      {/* Main row */}
      <div className="flex items-center justify-between h-12 px-3">
        {/* Left: hamburger (or back) */}
        <div className="flex items-center gap-2 w-20">
          {selectedAcademy ? (
            <button
              type="button"
              onClick={onBackToUniversity}
              className="flex items-center justify-center h-9 w-9 rounded-full text-muted-foreground active:bg-secondary transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onMenuOpen}
              className="flex items-center justify-center h-9 w-9 rounded-full text-muted-foreground active:bg-secondary transition-colors"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Center: logo */}
        <div className="flex-1 flex items-center justify-center">
          {selectedCompany ? (
            <>
              {customLogoUrl ? (
                <img
                  src={customLogoUrl}
                  alt="Custom logo"
                  className="h-5 w-auto object-contain max-w-[100px]"
                />
              ) : hasCustomBrand && selectedCompany.logoImage ? (
                <Image
                  src={selectedCompany.logoImage}
                  alt={selectedCompany.name}
                  width={100}
                  height={28}
                  className="h-5 w-auto object-contain"
                />
              ) : hasCustomBrand ? (
                <span className={`text-sm ${selectedCompany.logoStyle}`}>
                  {selectedCompany.logoText}
                </span>
              ) : (
                <Image
                  src="/images/logomarca-sml.png"
                  alt="Smartleader"
                  width={120}
                  height={32}
                  className="h-6 w-auto object-contain"
                />
              )}
            </>
          ) : (
            <Image
              src="/images/logomarca-sml.png"
              alt="Smartleader"
              width={120}
              height={32}
              className="h-6 w-auto object-contain"
            />
          )}
        </div>

        {/* Right: calendário / edit-save / search + avatar */}
        <div className="flex items-center gap-1 justify-end shrink-0">
          {isEditMode ? (
            <button
              type="button"
              onClick={onToggleEditMode}
              className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full px-3 py-1.5 active:opacity-80 transition-opacity"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Salvar</span>
            </button>
          ) : (
            <>
              {!selectedAcademy && (
                <TrainingCalendarHeaderPopover>
                  <button
                    type="button"
                    className="flex items-center justify-center h-9 w-9 rounded-full text-muted-foreground active:bg-secondary transition-colors"
                    aria-label="Calendário de treinamentos"
                  >
                    <CalendarDays className="h-5 w-5" />
                  </button>
                </TrainingCalendarHeaderPopover>
              )}
              <button
                type="button"
                data-testid="open-search-btn"
                onClick={() => { dispatchOpenSearchModal(); onOpenSearch?.() }}
                className="flex items-center justify-center h-9 w-9 rounded-full text-muted-foreground active:bg-secondary transition-colors cursor-pointer"
                aria-label="Pesquisar"
              >
                <Search className="h-5 w-5" />
              </button>
              <button type="button" className="h-7 w-7 rounded-full overflow-hidden border-2 border-primary/50 flex-shrink-0">
                <div className="h-full w-full bg-gradient-to-br from-primary/60 to-primary/30 flex items-center justify-center">
                  <span className="text-[10px] font-semibold text-primary-foreground">U</span>
                </div>
              </button>
            </>
          )}
        </div>
      </div>

    </header>

    {/* ═══════ DESKTOP HEADER (md and above) ═══════ */}
    <header className="fixed top-0 left-0 right-0 z-50 hidden md:flex items-center justify-between h-12 px-4 bg-background/80 backdrop-blur-md border-b border-border">
      {/* Left: Logo + back + company */}
      <div className="flex items-center gap-2 min-w-0">
        {selectedAcademy ? (
          <button
            type="button"
            onClick={onBackToUniversity}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors mr-1 md:mr-2 flex-shrink-0"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="text-xs font-medium hidden sm:inline">Voltar</span>
          </button>
        ) : null}

          {/* Logo area -- clickable to upload when a company is selected */}
          {selectedCompany ? (
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="group/logo relative flex items-center flex-shrink-0 cursor-pointer rounded-md hover:opacity-80 transition-opacity"
              title="Clique para alterar o logo"
            >
              {customLogoUrl ? (
                <img
                  src={customLogoUrl}
                  alt="Custom logo"
                  className="h-5 md:h-6 w-auto object-contain max-w-[100px]"
                />
              ) : hasCustomBrand && selectedCompany.logoImage ? (
                <Image
                  src={selectedCompany.logoImage}
                  alt={selectedCompany.name}
                  width={100}
                  height={28}
                  className="h-5 md:h-6 w-auto object-contain"
                />
              ) : hasCustomBrand ? (
                <span className={`text-sm md:text-base ${selectedCompany.logoStyle}`}>
                  {selectedCompany.logoText}
                </span>
              ) : (
                <Image
                  src="/images/logomarca-sml.png"
                  alt="Smartleader"
                  width={120}
                  height={32}
                  className="h-6 md:h-7 w-auto object-contain"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/0 group-hover/logo:bg-black/30 transition-colors">
                <Camera className="h-3.5 w-3.5 text-white opacity-0 group-hover/logo:opacity-100 transition-opacity" />
              </div>
            </button>
          ) : (
            <Image
              src="/images/logomarca-sml.png"
              alt="Smartleader"
              width={120}
              height={32}
              className="h-6 md:h-7 w-auto object-contain flex-shrink-0"
            />
          )}
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="hidden"
          />

        {/* Academy breadcrumb -- hidden on mobile */}
        {selectedAcademy && (
          <div className="hidden sm:flex items-center gap-1.5 ml-2 pl-2 border-l border-border">
            <span className="text-foreground/80 text-xs font-semibold truncate max-w-[160px]">
              {selectedAcademy.name}
            </span>
          </div>
        )}

        {/* Alert State button */}
        {!selectedAcademy && (
          <button
            type="button"
            onClick={onAlertStateClick}
            className={cn(
              "hidden sm:flex items-center gap-1.5 ml-2 rounded-md px-2.5 py-1 text-xs font-semibold border transition-all duration-300",
              alertStateActive
                ? "bg-red-500/20 border-red-500/60 text-red-400"
                : "bg-red-500/20 border-red-500/60 text-red-400 hover:bg-red-500/30",
            )}
            aria-label="Alert State"
          >
            <Siren className="h-3 w-3" />
            Alert State
          </button>
        )}

        {/* Company dropdown */}
        <div className="relative ml-2 md:ml-3 flex-shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-1 md:gap-1.5 rounded-md bg-secondary/60 border border-border px-2 md:px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <Building2 className="h-3 w-3" />
            <span className="font-medium hidden sm:inline">
              {selectedCompany?.name || "Empresa"}
            </span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-52 rounded-lg bg-card border border-border shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
                  Selecionar empresa
                </p>
              </div>
              {companies.map((c) => {
                const brandColors: Record<string, string> = {
                  smartleader: "bg-orange-500",
                  alife: "bg-[#C9A96E]",
                  vivara: "bg-[#C9A96E]",
                  estapar: "bg-[#1A1A1A]",
                  consigaz: "bg-[#001B69]",
                  aviva: "bg-[#1E464D]",
                  semparar: "bg-[#D60B52]",
                  amcor: "bg-[#00205B]",
                  "torra-torra": "bg-[#F05A22]",
                  "alvarez-marsal": "bg-[#002855]",
                  milkymoo: "bg-[#E91E8C]",
                  thyssenkrupp: "bg-[#00A0E1]",
                }
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelectCompany?.(c)
                      setDropdownOpen(false)
                    }}
                    className="flex items-center justify-between w-full px-3 py-2 text-sm text-foreground hover:bg-accent/50 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${brandColors[c.id] || "bg-muted-foreground"}`} />
                      <span className={selectedCompany?.id === c.id ? "font-semibold" : ""}>{c.name}</span>
                    </span>
                    {selectedCompany?.id === c.id && (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center: Search — opens global search modal */}
      <div className="flex items-center gap-2 md:gap-3 flex-1 justify-center mx-2 md:mx-0 md:flex-none">
        <button
          type="button"
          data-testid="open-search-btn"
          onClick={() => { dispatchOpenSearchModal(); onOpenSearch?.() }}
          className="flex items-center gap-2 rounded-full bg-secondary/60 border border-border px-3 py-1.5 w-full max-w-[240px] sm:max-w-none sm:w-72 text-left hover:bg-secondary transition-colors cursor-pointer"
        >
          <Search className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
          <span className="text-sm text-muted-foreground flex-1 min-w-0 truncate">
            Pesquisar <kbd className="hidden sm:inline pointer-events-none ml-0.5 text-[10px] opacity-70">⌘</kbd>
          </span>
          <span className="hidden sm:flex items-center justify-center h-5 w-5 rounded-md bg-border/60 flex-shrink-0">
            <Sparkles className="h-3 w-3 text-muted-foreground" />
          </span>
        </button>
      </div>

      {/* Right icons */}
      <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
        {/* Admin Studio (desktop only, só para admins) */}
        {isAdmin && !selectedAcademy && (
          <a
            href="/studio"
            className="hidden md:flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 hover:border-purple-500/50 transition-all duration-300"
          >
            <Sparkles className="h-3 w-3" />
            <span>Admin Studio</span>
          </a>
        )}

        {/* Calendário de treinamentos + Editar (universidade) */}
        {!selectedAcademy && (
          <TrainingCalendarHeaderPopover>
            <button
              type="button"
              className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border border-border bg-secondary/60 text-muted-foreground transition-all duration-300 hover:bg-secondary hover:text-foreground"
              aria-label="Calendário de treinamentos"
            >
              <CalendarDays className="h-3 w-3" />
              <span className="hidden lg:inline">Calendário de treinamentos</span>
            </button>
          </TrainingCalendarHeaderPopover>
        )}
        {!selectedAcademy && (
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border transition-all duration-300 ${
              isEditMode
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
            }`}
          >
            <Pencil className="h-3 w-3" />
            <span>{isEditMode ? "Salvar" : "Editar"}</span>
          </button>
        )}

        {/* Dark/Light mode toggle */}
        {hasDarkMode && (() => {
          // All companies: lightMode=false => dark, lightMode=true => light
          const currentlyDark = !lightMode
          return (
            <button
              type="button"
              onClick={onToggleLightMode}
              className="hidden sm:flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium border border-border bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-300"
              aria-label={currentlyDark ? "Mudar para modo claro" : "Mudar para modo escuro"}
            >
              {currentlyDark ? (
                <>
                  <Sun className="h-3 w-3" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3 w-3" />
                  <span>Dark</span>
                </>
              )}
            </button>
          )
        })()}

        {/* Theme Picker */}
        {selectedCompany && onSelectTheme && onApplyCustomColors && (
          <ThemePicker
            selectedThemeId={customThemeId ?? null}
            onSelectTheme={onSelectTheme}
            onApplyCustomColors={onApplyCustomColors}
          />
        )}

        <span className="text-border hidden md:inline">|</span>
        <button type="button" onClick={onOpenTutorial} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Tutorial">
          <HelpCircle className="h-4 w-4" />
        </button>
        <NotificationsDropdown />
        <button type="button" className="hidden md:block text-muted-foreground hover:text-foreground transition-colors">
          <BarChart3 className="h-4 w-4" />
        </button>
        <button type="button" className="hidden md:block text-muted-foreground hover:text-foreground transition-colors">
          <Settings className="h-4 w-4" />
        </button>
        <button type="button" className="h-7 w-7 rounded-full overflow-hidden border-2 border-primary/50 flex-shrink-0">
          <div className="h-full w-full bg-gradient-to-br from-primary/60 to-primary/30 flex items-center justify-center">
            <span className="text-[10px] font-semibold text-primary-foreground">U</span>
          </div>
        </button>
      </div>
    </header>
    </>
  )
  }
