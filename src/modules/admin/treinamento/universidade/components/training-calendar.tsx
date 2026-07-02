
import { useCallback, useMemo, useRef, useState } from "react"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  PlayCircle,
  Circle,
  ArrowRight,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { dispatchOpenVideoContent, dispatchOpenCalendarPage } from "@/lib/search-modal-events"

export type TrainingPlanStatus = "completed" | "in_progress" | "not_started"

export interface PlannedTrainingItem {
  id: string
  title: string
  status: TrainingPlanStatus
  periodHint?: string
  contentId?: string
  /** Semana do mês (1–4) onde o item deve aparecer na grade */
  week?: 1 | 2 | 3 | 4
}

const MOCK_SCHEDULE: [PlannedTrainingItem[], PlannedTrainingItem[], PlannedTrainingItem[]] = [
  [
    { id: "t1", title: "LGPD e proteção de dados",              status: "completed",  periodHint: "1.ª semana", contentId: "c4", week: 1 },
    { id: "t2", title: "Liderança situacional na prática",       status: "in_progress",periodHint: "2.ª semana", contentId: "1",  week: 2 },
    { id: "t3", title: "Segurança da informação — baseline",     status: "not_started",periodHint: "3.ª semana", contentId: "2",  week: 3 },
    { id: "t4", title: "Diversidade e inclusão no trabalho",     status: "not_started",periodHint: "4.ª semana", contentId: "t3", week: 4 },
  ],
  [
    { id: "t5", title: "Excelência no atendimento ao cliente",  status: "not_started",periodHint: "Início do mês", contentId: "3",  week: 1 },
    { id: "t6", title: "Gestão de conflitos em equipes",        status: "not_started",periodHint: "Meio do mês",  contentId: "1",  week: 2 },
    { id: "t7", title: "Indicadores e OKRs para o time",        status: "not_started",periodHint: "Final do mês", contentId: "t4", week: 4 },
  ],
  [
    { id: "t8",  title: "Comunicação executiva e storytelling", status: "not_started",periodHint: "Semana 1–2",   contentId: "5",  week: 1 },
    { id: "t9",  title: "Compliance anticorrupção",             status: "not_started",periodHint: "Semana 3",     contentId: "c4", week: 3 },
    { id: "t10", title: "Bem-estar e saúde mental no trabalho", status: "not_started",periodHint: "Semana 4",     contentId: "6",  week: 4 },
    { id: "t11", title: "Workshop de feedback contínuo",        status: "not_started",periodHint: "Última semana",contentId: "c3", week: 4 },
  ],
]

const STATUS_COPY: Record<TrainingPlanStatus, string> = {
  completed:   "Concluído",
  in_progress: "Em andamento",
  not_started: "Não iniciado",
}

const STATUS_DOT: Record<TrainingPlanStatus, string> = {
  completed:   "bg-emerald-500",
  in_progress: "bg-primary",
  not_started: "bg-muted-foreground/40",
}

const STATUS_CARD: Record<TrainingPlanStatus, string> = {
  completed:   "border-l-emerald-500 bg-emerald-500/5",
  in_progress: "border-l-primary bg-primary/5",
  not_started: "border-l-border bg-secondary/30",
}

function StatusIcon({ status }: { status: TrainingPlanStatus }) {
  switch (status) {
    case "completed":
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center text-emerald-600" aria-hidden>
          <CheckCircle2 className="h-5 w-5 fill-current stroke-emerald-950/25" strokeWidth={1.5} />
        </span>
      )
    case "in_progress":
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center text-primary" aria-hidden>
          <PlayCircle className="h-5 w-5" strokeWidth={2} />
        </span>
      )
    default:
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center text-muted-foreground" aria-hidden>
          <Circle className="h-5 w-5" strokeWidth={2} />
        </span>
      )
  }
}

function monthAtOffset(from: Date, offset: number): Date {
  return new Date(from.getFullYear(), from.getMonth() + offset, 1)
}

function formatMonthTitle(d: Date): string {
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(d)
}

function buildCalendarDays(monthDate: Date): (number | null)[] {
  const year  = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay() // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = Array(firstDay).fill(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

function weekOfDay(day: number): 1 | 2 | 3 | 4 {
  if (day <= 7)  return 1
  if (day <= 14) return 2
  if (day <= 21) return 3
  return 4
}

// ─── Calendar Grid Modal ──────────────────────────────────────────────────────

function CalendarGridModal({
  open,
  onClose,
  monthDate,
  monthLabel,
  items,
}: {
  open: boolean
  onClose: () => void
  monthDate: Date
  monthLabel: string
  items: PlannedTrainingItem[]
}) {
  const days  = useMemo(() => buildCalendarDays(monthDate), [monthDate])
  const today = useMemo(() => new Date(), [])
  const todayDay = today.getMonth() === monthDate.getMonth() && today.getFullYear() === monthDate.getFullYear()
    ? today.getDate()
    : null

  const [selectedDay, setSelectedDay] = useState<number | null>(null)

  const itemsByWeek = useMemo(() => {
    const map: Record<number, PlannedTrainingItem[]> = { 1: [], 2: [], 3: [], 4: [] }
    items.forEach((item) => {
      const w = item.week ?? 1
      map[w].push(item)
    })
    return map
  }, [items])

  const selectedItems = useMemo(() => {
    if (!selectedDay) return []
    const w = weekOfDay(selectedDay)
    return itemsByWeek[w] ?? []
  }, [selectedDay, itemsByWeek])

  if (!open) return null

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Calendário de ${monthLabel}`}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-popover shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarDays className="h-4 w-4" />
            </div>
            <div>
              <p className="text-foreground text-sm font-semibold leading-tight">{monthLabel}</p>
              <p className="text-muted-foreground text-xs mt-0.5">
                {items.length} atividade{items.length !== 1 ? "s" : ""} planejada{items.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Fechar calendário"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grid */}
        <div className="px-4 pt-4 pb-3">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            {(["completed", "in_progress", "not_started"] as TrainingPlanStatus[]).map((s) => (
              <span key={s} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className={cn("h-2 w-2 rounded-full shrink-0", STATUS_DOT[s])} />
                {STATUS_COPY[s]}
              </span>
            ))}
          </div>

          {/* Week day headers */}
          <div className="grid grid-cols-7 mb-1">
            {weekDays.map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold text-muted-foreground/70 uppercase py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-y-0.5">
            {days.map((day, i) => {
              if (!day) return <div key={`e-${i}`} />
              const week = weekOfDay(day)
              const dayItems = itemsByWeek[week] ?? []
              const isToday = day === todayDay
              const isSelected = day === selectedDay
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                  className={cn(
                    "relative flex flex-col items-center justify-start rounded-lg py-1.5 gap-0.5 transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                    isSelected
                      ? "bg-primary/15 ring-1 ring-primary/40"
                      : "hover:bg-secondary/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                      isToday && "bg-primary text-primary-foreground font-bold",
                      !isToday && "text-foreground",
                    )}
                  >
                    {day}
                  </span>
                  {/* Dots for items in this week */}
                  {dayItems.length > 0 && (
                    <div className="flex gap-0.5 flex-wrap justify-center max-w-[28px]">
                      {dayItems.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          className={cn("h-1.5 w-1.5 rounded-full shrink-0", STATUS_DOT[item.status])}
                        />
                      ))}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Selected day detail */}
        {selectedDay && (
          <div className="border-t border-border px-4 py-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Semana {weekOfDay(selectedDay)} — {selectedItems.length} atividade{selectedItems.length !== 1 ? "s" : ""}
            </p>
            {selectedItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { item.contentId && dispatchOpenVideoContent(item.contentId); onClose() }}
                className={cn(
                  "group w-full flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-left transition-colors",
                  "hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  STATUS_CARD[item.status],
                )}
              >
                <span className={cn("h-2 w-2 rounded-full shrink-0", STATUS_DOT[item.status])} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground leading-snug line-clamp-1">{item.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{STATUS_COPY[item.status]}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        )}

        {/* Footer hint */}
        <div className="px-4 pb-4 pt-1">
          <p className="text-[11px] text-muted-foreground/60 text-center">
            Clique em um dia para ver os treinamentos da semana
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── TrainingCalendar ─────────────────────────────────────────────────────────

const MAX_FUTURE_OFFSET = 2

export function TrainingCalendar({ className }: { className?: string }) {
  const today = useMemo(() => new Date(), [])
  const [offset, setOffset] = useState(0)
  const slideFromRef = useRef<"left" | "right">("right")

  const monthDate  = useMemo(() => monthAtOffset(today, offset), [today, offset])
  const monthLabel = useMemo(() => {
    const raw = formatMonthTitle(monthDate)
    return raw.charAt(0).toUpperCase() + raw.slice(1)
  }, [monthDate])

  const items = MOCK_SCHEDULE[offset] ?? []

  const goPrev = useCallback(() => {
    setOffset((o) => {
      if (o <= 0) return o
      slideFromRef.current = "left"
      return o - 1
    })
  }, [])

  const goNext = useCallback(() => {
    setOffset((o) => {
      if (o >= MAX_FUTURE_OFFSET) return o
      slideFromRef.current = "right"
      return o + 1
    })
  }, [])

  const canPrev = offset > 0
  const canNext = offset < MAX_FUTURE_OFFSET

  return (
    <>
      <section
        className={cn(
          "rounded-2xl border border-border/80 bg-card/80 shadow-sm backdrop-blur-sm",
          className,
        )}
        aria-labelledby="training-calendar-heading"
      >
        <div className="border-b border-border/60 px-4 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarDays className="h-4 w-4" aria-hidden />
              </div>
              <div className="min-w-0">
                <h2 id="training-calendar-heading" className="text-foreground text-sm font-semibold leading-tight">
                  Calendário de treinamentos
                </h2>
                <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
                  Visão mensal dos cursos planejados — sem distrações.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-border/80 bg-background/50 p-0.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={!canPrev}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                  canPrev ? "text-foreground hover:bg-secondary" : "cursor-not-allowed text-muted-foreground/35",
                )}
                aria-label="Mês anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={!canNext}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-md transition-colors",
                  canNext ? "text-foreground hover:bg-secondary" : "cursor-not-allowed text-muted-foreground/35",
                )}
                aria-label="Próximo mês"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 overflow-hidden">
            <div
              key={offset}
              className={cn(
                "duration-300 ease-out motion-reduce:transition-none motion-reduce:animate-none",
                "animate-in fade-in",
                slideFromRef.current === "right" ? "slide-in-from-right-3" : "slide-in-from-left-3",
              )}
            >
              <p className="text-foreground text-lg font-bold tracking-tight">{monthLabel}</p>
              <p className="text-muted-foreground text-xs mt-0.5">
                {items.length === 0
                  ? "Nenhum treinamento planejado neste mês."
                  : `${items.length} ${items.length === 1 ? "atividade planejada" : "atividades planejadas"}`}
              </p>
            </div>
          </div>
        </div>

        <ul className="max-h-[min(52vh,420px)] overflow-y-auto overscroll-contain px-2 py-1" role="list">
          {items.map((item) => {
            const clickable = !!item.contentId
            return (
              <li key={item.id} className="last:border-b-0">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => item.contentId && dispatchOpenVideoContent(item.contentId)}
                  className={cn(
                    "group flex w-full gap-3 border-b border-border/40 px-2 py-3 text-left sm:px-3",
                    "transition-colors duration-150",
                    clickable
                      ? "cursor-pointer hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 rounded-lg"
                      : "cursor-default",
                  )}
                  aria-label={clickable ? `Abrir ${item.title}` : undefined}
                >
                  <StatusIcon status={item.status} />
                  <div className="min-w-0 flex-1">
                    <p className={cn(
                      "text-sm font-medium leading-snug",
                      clickable ? "text-foreground group-hover:text-primary transition-colors" : "text-foreground",
                    )}>
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-muted-foreground text-[11px] font-medium">{STATUS_COPY[item.status]}</span>
                      {item.periodHint && (
                        <>
                          <span className="text-muted-foreground/50 text-[10px]" aria-hidden>·</span>
                          <span className="text-muted-foreground/90 text-[11px]">{item.periodHint}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {clickable && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 self-center text-muted-foreground/40 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Footer: full page */}
        <div className="border-t border-border/60 px-4 py-2.5">
          <button
            type="button"
            onClick={dispatchOpenCalendarPage}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-primary/80 hover:text-primary hover:bg-primary/5 transition-colors"
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
            Ver calendário completo
          </button>
        </div>
      </section>
    </>
  )
}
