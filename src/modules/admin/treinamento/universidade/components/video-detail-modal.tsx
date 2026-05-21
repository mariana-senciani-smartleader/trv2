
import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import {
  X,
  Play,
  Share2,
  Heart,
  Clock,
  Star,
  User,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  FileText,
  HelpCircle,
  Calendar,
  Mail,
  Phone,
  Globe,
  Download,
  MoreVertical,
  MessageCircle,
  ThumbsUp,
  Bell,
  Copy,
  Pencil,
  Image as ImageIcon,
  Route,
  Plus,
  Trash2,
  GripVertical,
  Send,
  Tag,
  Archive,
  Filter,
  Sparkles,
  MessageSquare,
} from "lucide-react"
import type { VideoContent, Episode } from "@/lib/content-data"
import { useIsMobile } from "@/hooks/use-mobile"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { useFavorites } from "@/components/favorites-context"
import { RecommendModal } from "@/components/recommend-modal"
import { getRecommendationsForContent, type Recommendation } from "@/lib/recommendations-data"
import { cn } from "@/lib/utils"

function IconWhatsApp({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}

function IconTelegram({ className }: { className?: string }) {
  return (
    <svg className={cn("size-4 shrink-0", className)} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  )
}

function RecommendationBanner({ recommenders, message, avatarColors }: {
  recommenders: { id: string; name: string; avatar: string; role: string }[]
  message: string
  avatarColors: string[]
}) {
  const [thanked, setThanked] = useState(false)
  const [showMessage, setShowMessage] = useState(false)
  const names = recommenders.map((r) => r.name.split(" ")[0])
  const label = names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} e ${names[1]}` : `${names[0]}, ${names[1]} +${names.length - 2}`

  return (
    <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 mb-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-2">
            {recommenders.slice(0, 3).map((r, i) => (
              <div key={r.id} className={cn("h-8 w-8 rounded-full flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-card bg-gradient-to-br", avatarColors[i % avatarColors.length])} title={`${r.name} · ${r.role}`}>
                {r.avatar}
              </div>
            ))}
          </div>
          <div>
            <p className="text-foreground text-xs font-semibold">
              <Sparkles className="h-3 w-3 text-primary inline mr-1" />
              Indicado por {label}
            </p>
            <button type="button" onClick={() => setShowMessage(!showMessage)} className="text-muted-foreground text-[11px] hover:text-foreground transition-colors flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {showMessage ? "Ocultar mensagem" : "Ver mensagem"}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setThanked(true)}
          disabled={thanked}
          className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0", thanked ? "bg-emerald-500/10 text-emerald-600" : "bg-primary text-primary-foreground hover:bg-primary/90")}
        >
          {thanked ? <><CheckCircle2 className="h-3.5 w-3.5" /> Agradecido!</> : <><Heart className="h-3.5 w-3.5" /> Agradecer</>}
        </button>
      </div>
      {showMessage && (
        <p className="text-muted-foreground text-[11px] leading-relaxed bg-background/50 rounded-lg p-2.5 mt-2.5 animate-in fade-in slide-in-from-top-1 duration-200">
          &ldquo;{message}&rdquo;
        </p>
      )}
    </div>
  )
}

interface VideoDetailModalProps {
  content: VideoContent | null
  onClose: () => void
  /** @deprecated use "sobre" - kept for compatibility */
  initialTab?: "sobre" | "certificado" | "forum" | "versoes" | "episodes" | "learning"
  onPlayEpisode?: (episode: Episode, content: VideoContent) => void
}

// Mock events for sidebar
const MOCK_EVENTS = [
  { id: "e1", title: "Nome do evento", date: "12/11/2023" },
  { id: "e2", title: "Nome do evento", date: "13/11/2023" },
  { id: "e3", title: "Encontro final e encerramento", date: "14/11/2023" },
]

// Build modules from episodes (e.g. 2–3 episodes per module)
function buildModules(episodes: Episode[], progressPct: number) {
  const perModule = Math.max(1, Math.ceil(episodes.length / 3))
  const modules: { title: string; items: { type: "video" | "doc" | "quiz"; title: string; duration?: string; completed?: boolean; episodeIndex?: number }[] }[] = []
  for (let i = 0; i < episodes.length; i += perModule) {
    const chunk = episodes.slice(i, i + perModule)
    const moduleNum = modules.length + 1
    const moduleComplete = chunk.every((_, j) => progressPct >= ((i + j) / episodes.length) * 100)
    modules.push({
      title: `Módulo ${moduleNum}${moduleComplete ? " - Completo" : ""}`,
      items: chunk.map((ep, j) => ({
        type: "video" as const,
        title: ep.title,
        duration: ep.duration,
        completed: progressPct >= ((i + j + 1) / episodes.length) * 100,
        episodeIndex: i + j,
      })),
    })
  }
  if (modules.length === 0) modules.push({ title: "Módulo 1", items: [] })
  return modules
}

// Comment type for state
interface CommentItem {
  id: string
  author: string
  date: string
  text: string
  likes: number
  liked?: boolean
}

// Forum topic for Fórum tab
interface ForumTopic {
  id: string
  title: string
  authorName: string
  turma: string
  timeAgo: string
  body: string
  likes: number
  commentCount: number
  newCommentsCount: number | null
}

const MOCK_FORUM_TOPICS: ForumTopic[] = [
  {
    id: "ft1",
    title: "Alguém já conseguiu colocar em prática os conhecimentos obtidos neste conteúdo?",
    authorName: "Anna Jordan",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu. Gostaria de ouvir suas experiências e saber como foi aplicar esses novos conhecimentos no dia a dia profissional. Compartilhem suas histórias e dicas, isso pode ser muito útil para todos nós!",
    likes: 127,
    commentCount: 11,
    newCommentsCount: 10,
  },
  {
    id: "ft2",
    title: "Alguém já conseguiu colocar em prática os conhecimentos obtidos neste conteúdo?",
    authorName: "Koray Okumus",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu. Gostaria de ouvir suas experiências e saber como foi aplicar esses novos conhecimentos no dia a dia profissional. Compartilhem suas histórias e dicas, isso pode ser muito útil para todos nós!",
    likes: 127,
    commentCount: 11,
    newCommentsCount: 7,
  },
  {
    id: "ft3",
    title: "Alguém já conseguiu colocar em prática os conhecimentos obtidos neste conteúdo?",
    authorName: "Phoenix Bakker",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu.",
    likes: 0,
    commentCount: 0,
    newCommentsCount: null,
  },
]

// Versões: timeline de updates do curso
type VersionActivityType =
  | "title_change"
  | "cover_change"
  | "add_trail"
  | "add_content"
  | "remove_content"
  | "edit_description"
  | "reorder_modules"
  | "publish"
  | "add_episode"
  | "remove_episode"
  | "change_thumbnail"
  | "add_tag"
  | "remove_tag"
  | "change_duration"
  | "rename_module"
  | "archive_content"

interface VersionLog {
  id: string
  type: VersionActivityType
  author: "Allan Mineiro" | "Bruno Delorence"
  date: Date
  detail?: string
}

function buildVersionLogs(): VersionLog[] {
  const authors: ("Allan Mineiro" | "Bruno Delorence")[] = ["Allan Mineiro", "Bruno Delorence"]
  const types: VersionActivityType[] = [
    "title_change",
    "cover_change",
    "add_trail",
    "add_content",
    "remove_content",
    "edit_description",
    "reorder_modules",
    "add_episode",
    "remove_episode",
    "change_thumbnail",
    "add_tag",
    "remove_tag",
    "change_duration",
    "rename_module",
    "archive_content",
    "publish",
  ]
  const details: Partial<Record<VersionActivityType, string>> = {
    title_change: "Título anterior: Introdução à Liderança",
    cover_change: "Nova imagem de capa aplicada",
    add_trail: "Trilha de Liderança Estratégica",
    add_content: "Módulo 3 – Comunicação",
    remove_content: "Episódio 2 do Módulo 1",
    edit_description: "Descrição do curso atualizada",
    reorder_modules: "Módulos 2 e 3 trocados",
    add_episode: "Episódio 5 em Módulo 2",
    remove_episode: "Episódio 4 do Módulo 2",
    change_thumbnail: "Thumbnail do episódio 1",
    add_tag: "Tags: liderança, gestão",
    remove_tag: "Tag removida: obsoleto",
    change_duration: "Duração total: 2h 15min",
    rename_module: "Módulo 1 → Fundamentos",
    archive_content: "Conteúdo arquivado para revisão",
    publish: "Curso publicado",
  }
  const logs: VersionLog[] = []
  const now = new Date()
  let id = 1
  for (let i = 0; i < 52; i++) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    d.setHours(9 + (i % 8), (i * 17) % 60, 0, 0)
    logs.push({
      id: `v${id++}`,
      type: types[i % types.length],
      author: authors[i % 2],
      date: d,
      detail: details[types[i % types.length]],
    })
  }
  return logs.sort((a, b) => b.date.getTime() - a.date.getTime())
}

const VERSION_LOGS = buildVersionLogs()

const VERSION_ACTIVITY_LABELS: Record<VersionActivityType, string> = {
  title_change: "Mudou o título do conteúdo",
  cover_change: "Mudou a capa",
  add_trail: "Adicionou uma trilha",
  add_content: "Adicionou conteúdo",
  remove_content: "Removeu conteúdo",
  edit_description: "Editou a descrição do curso",
  reorder_modules: "Reordenou os módulos",
  publish: "Publicou o curso",
  add_episode: "Adicionou episódio",
  remove_episode: "Removeu episódio",
  change_thumbnail: "Mudou a thumbnail",
  add_tag: "Adicionou tag",
  remove_tag: "Removeu tag",
  change_duration: "Alterou a duração",
  rename_module: "Renomeou módulo",
  archive_content: "Arquivou conteúdo",
}

function VersionActivityIcon({ type }: { type: VersionActivityType }) {
  const className = "h-4 w-4 text-muted-foreground shrink-0"
  switch (type) {
    case "title_change":
    case "edit_description":
    case "rename_module":
      return <Pencil className={className} />
    case "cover_change":
    case "change_thumbnail":
      return <ImageIcon className={className} />
    case "add_trail":
      return <Route className={className} />
    case "add_content":
    case "add_episode":
    case "add_tag":
      return <Plus className={className} />
    case "remove_content":
    case "remove_episode":
    case "remove_tag":
      return <Trash2 className={className} />
    case "reorder_modules":
      return <GripVertical className={className} />
    case "publish":
      return <Send className={className} />
    case "change_duration":
      return <Clock className={className} />
    case "archive_content":
      return <Archive className={className} />
    default:
      return <FileText className={className} />
  }
}

function getWeekGroupLabel(date: Date): string {
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays <= 7) return "ESTA SEMANA"
  if (diffDays <= 14) return "SEMANA PASSADA"
  if (diffDays <= 21) return "HÁ 2 SEMANAS"
  if (diffDays <= 30) return "HÁ 3 SEMANAS"
  if (diffDays <= 60) return "HÁ 1 MÊS"
  if (diffDays <= 90) return "HÁ 2 MESES"
  return "MAIS ANTIGO"
}

function formatVersionDate(d: Date): string {
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
}

// Vista do aluno: agrupamento por versão / reciclagem (pelo menos 6 versões, 3 com certificado)
interface ContentVersionBlock {
  versionNumber: number
  date: string
  contentTitle: string
  progress: number
  grade: string | null
  timeSpent: string
  startDate: string | null
  endDate: string | null
  isCurrentVersion: boolean
  certificadoDisponivel: boolean
}

const CONTENT_VERSIONS_ALUNO: ContentVersionBlock[] = [
  { versionNumber: 6, date: "02/03/2026", contentTitle: "", progress: 0, grade: null, timeSpent: "00:00", startDate: null, endDate: null, isCurrentVersion: true, certificadoDisponivel: true },
  { versionNumber: 5, date: "15/02/2026", contentTitle: "", progress: 100, grade: "9,5", timeSpent: "02:15", startDate: "10/02/2026", endDate: "15/02/2026", isCurrentVersion: false, certificadoDisponivel: true },
  { versionNumber: 4, date: "20/01/2026", contentTitle: "", progress: 100, grade: "8,0", timeSpent: "01:45", startDate: "05/01/2026", endDate: "18/01/2026", isCurrentVersion: false, certificadoDisponivel: false },
  { versionNumber: 3, date: "10/12/2025", contentTitle: "", progress: 100, grade: "9,0", timeSpent: "02:00", startDate: "01/12/2025", endDate: "10/12/2025", isCurrentVersion: false, certificadoDisponivel: true },
  { versionNumber: 2, date: "02/12/2025", contentTitle: "", progress: 0, grade: null, timeSpent: "00:00", startDate: null, endDate: null, isCurrentVersion: false, certificadoDisponivel: false },
  { versionNumber: 1, date: "20/11/2025", contentTitle: "", progress: 0, grade: null, timeSpent: "00:00", startDate: null, endDate: null, isCurrentVersion: false, certificadoDisponivel: false },
]

function VersoesUsuario({
  contentTitle,
  onDownloadCertificate,
  onViewCertificate,
}: {
  contentTitle: string
  onDownloadCertificate?: (version: ContentVersionBlock) => void
  onViewCertificate?: (version: ContentVersionBlock) => void
}) {
  const versions = CONTENT_VERSIONS_ALUNO.map((v) => ({ ...v, contentTitle: contentTitle || "Conteúdo" }))
  return (
    <div className="space-y-6">
      <div className="relative space-y-0">
        {/* Linha vertical da timeline */}
        <div className="absolute left-4 top-4 bottom-4 w-px bg-border" style={{ transform: "translateX(-50%)" }} aria-hidden />
        {versions.map((v) => (
          <div key={v.versionNumber} className="relative flex gap-3 pb-6 last:pb-0">
            <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-background bg-muted/80" />
            <div className="min-w-0 flex-1 rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-foreground font-bold">Versão #{String(v.versionNumber).padStart(2, "0")}</span>
                <span className="text-muted-foreground text-sm">{v.date}</span>
                {v.isCurrentVersion && (
                  <span className="rounded-full bg-primary/15 text-primary px-2.5 py-0.5 text-xs font-semibold">Versão atual</span>
                )}
                {v.certificadoDisponivel && (
                  <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 text-xs font-semibold">Certificado disponível</span>
                )}
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                <div><dt className="text-muted-foreground inline">Conteúdo: </dt><dd className="inline text-foreground">{v.contentTitle}</dd></div>
                <div><dt className="text-muted-foreground inline">Versão: </dt><dd className="inline text-foreground">#{String(v.versionNumber).padStart(2, "0")}</dd></div>
                <div><dt className="text-muted-foreground inline">Progresso: </dt><dd className="inline text-foreground">{v.progress}%</dd></div>
                <div><dt className="text-muted-foreground inline">Nota: </dt><dd className="inline text-foreground">{v.grade ?? "—"}</dd></div>
                <div><dt className="text-muted-foreground inline">Tempo no curso: </dt><dd className="inline text-foreground">{v.timeSpent}</dd></div>
                <div><dt className="text-muted-foreground inline">Data de início: </dt><dd className="inline text-foreground">{v.startDate ?? "—"}</dd></div>
                <div><dt className="text-muted-foreground inline">Data de término: </dt><dd className="inline text-foreground">{v.endDate ?? "—"}</dd></div>
              </dl>
              {v.certificadoDisponivel && (onDownloadCertificate || onViewCertificate) && (
                <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-border">
                  {onViewCertificate && (
                    <Button variant="outline" size="sm" className="h-6 px-2 text-xs border-border text-foreground" onClick={() => onViewCertificate(v)}>
                      Visualizar certificado
                    </Button>
                  )}
                  {onDownloadCertificate && (
                    <Button size="sm" className="h-6 px-2 text-xs bg-primary text-primary-foreground" onClick={() => onDownloadCertificate(v)}>
                      <Download className="h-3.5 w-3.5 mr-1" />
                      Baixar certificado
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function VersoesTimeline({
  logs,
  showAllActivity,
  onShowAllActivityChange,
}: {
  logs: VersionLog[]
  showAllActivity: boolean
  onShowAllActivityChange: (v: boolean) => void
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, VersionLog[]>()
    const limit = showAllActivity ? logs.length : 20
    logs.slice(0, limit).forEach((log) => {
      const key = getWeekGroupLabel(log.date)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(log)
    })
    const order = ["ESTA SEMANA", "SEMANA PASSADA", "HÁ 2 SEMANAS", "HÁ 3 SEMANAS", "HÁ 1 MÊS", "HÁ 2 MESES", "MAIS ANTIGO"]
    return order.filter((k) => map.has(k)).map((k) => ({ label: k, items: map.get(k)! }))
  }, [logs, showAllActivity])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-foreground font-bold text-lg">Versões</h2>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <Switch checked={showAllActivity} onCheckedChange={onShowAllActivityChange} />
            <span>Mostrar todas as atividades</span>
          </label>
          <Button variant="outline" size="sm" className="border-border text-foreground">
            <Filter className="h-4 w-4 mr-1.5" />
            Filtrar
          </Button>
          <button type="button" className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent" aria-label="Mais opções">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-8">
        {grouped.map(({ label, items }) => (
          <div key={label}>
            <h3 className="text-primary font-bold text-xs uppercase tracking-wider mb-4">{label}</h3>
            <ul className="relative space-y-0">
              {/* Linha vertical da timeline — conecta todos os itens */}
              <div
                className="absolute left-4 top-4 bottom-4 w-px bg-border"
                aria-hidden
                style={{ transform: "translateX(-50%)" }}
              />
              {items.map((log) => (
                <li key={log.id} className="relative flex gap-3 pb-4 last:pb-0">
                  <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-background bg-muted/80 shadow-sm">
                    <VersionActivityIcon type={log.type} />
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-foreground font-semibold text-sm leading-tight">
                      {VERSION_ACTIVITY_LABELS[log.type]}
                    </p>
                    <p className="text-muted-foreground text-xs mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      {log.detail && <span>{log.detail}</span>}
                      {log.detail && <span>·</span>}
                      <span>{log.author}</span>
                      <span className="text-muted-foreground/80">{formatVersionDate(log.date)}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export function VideoDetailModal({ content, onClose, initialTab = "sobre", onPlayEpisode }: VideoDetailModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<"sobre" | "certificado" | "forum" | "versoes">(
    initialTab === "episodes" || initialTab === "learning" ? "sobre" : (initialTab ?? "sobre")
  )
  const [eventsOpen, setEventsOpen] = useState(true)
  const [recommendOpen, setRecommendOpen] = useState(false)
  const [openModules, setOpenModules] = useState<string[]>(["module-1"])
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const [competenciesExpanded, setCompetenciesExpanded] = useState(false)
  const [commentText, setCommentText] = useState("")
  const { isFavorite, toggleFavorite } = useFavorites()
  const [comments, setComments] = useState<CommentItem[]>([
    { id: "c1", author: "Cameron Williamson", date: "15/04/2023", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", likes: 2, liked: false },
    { id: "c2", author: "Ralph Edwards", date: "14/04/2023", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.", likes: 2, liked: false },
  ])
  const isMobile = useIsMobile()
  const certificateRef = useRef<HTMLDivElement>(null)
  const [showAllActivity, setShowAllActivity] = useState(true)
  const [versoesView, setVersoesView] = useState<"usuario" | "admin">("usuario")
  const [certificateViewVersion, setCertificateViewVersion] = useState<ContentVersionBlock | null>(null)

  useEffect(() => {
    if (content) {
      document.body.style.overflow = "hidden"
      setActiveTab(initialTab === "episodes" || initialTab === "learning" ? "sobre" : (initialTab ?? "sobre"))
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [content, initialTab])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (content) window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [content, onClose])

  if (!content) return null

  const episodes = content.episodes ?? []
  const tags = content.tags ?? []
  const progress = content.progress ?? 70
  const durationHours = Math.round((episodes.length * 18) / 60) || 15
  const rating = "4.5"
  const creator = content.cast?.[0] ?? "David Wallace"
  const modules = buildModules(episodes, progress)

  const toggleModule = (id: string) => {
    setOpenModules((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleSendComment = () => {
    if (!commentText.trim()) return
    setComments((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, author: "Você", date: new Date().toLocaleDateString("pt-BR"), text: commentText.trim(), likes: 0, liked: false },
    ])
    setCommentText("")
  }

  const handleLikeComment = (id: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 } : c))
    )
  }

  // Certificate: dynamic data (course = content; user/org from placeholders until wired)
  const certificateRecipientName = "Nome do colaborador"
  const certificateProgramName = content.title
  const certificateDate = typeof window !== "undefined" ? new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "MONTH, DAY YEAR"
  const certificateSignatory = "Signatory Name, Signatory Title"

  /** Converte data DD/MM/YYYY para "Month Day, Year" (selo do certificado) */
  function formatVersionDateForCertificate(dateStr: string): string {
    const [d, m, y] = dateStr.split("/").map(Number)
    if (!d || !m || !y) return dateStr
    const date = new Date(y, m - 1, d)
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  }

  function openCertificateWindow(programName: string, dateStr: string, autoPrint: boolean) {
    if (typeof window === "undefined") return
    const win = window.open("", "_blank", "width=700,height=900")
    if (!win) return
    const safe = (s: string) => s.replace(/</g, "&lt;")
    win.document.write(`
      <!DOCTYPE html><html><head>
        <meta charset="utf-8"><title>Certificado - ${safe(programName)}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Georgia, 'Times New Roman', serif; background: #f5f5f5; padding: 24px; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
          .cert { background: linear-gradient(135deg, #fdfbf7 0%, #f8f6f0 100%); color: #1a1a1a; max-width: 640px; width: 100%; padding: 48px 56px; border: 4px double #1a1a1a; box-shadow: 0 0 0 1px #b8860b, inset 0 0 60px rgba(184,134,11,0.06); position: relative; }
          .cert::before { content: ''; position: absolute; inset: 12px; border: 1px solid rgba(184,134,11,0.4); pointer-events: none; }
          .cert h1 { font-size: 11px; letter-spacing: 0.4em; text-transform: uppercase; text-align: center; margin-bottom: 8px; color: #333; }
          .cert .ack { font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase; text-align: center; margin-bottom: 16px; color: #555; }
          .cert .name { font-size: 22px; font-weight: 700; text-align: center; text-decoration: underline; text-underline-offset: 4px; margin-bottom: 12px; }
          .cert .completed { font-size: 9px; letter-spacing: 0.2em; text-transform: uppercase; text-align: center; margin-bottom: 8px; color: #555; }
          .cert .program { font-size: 16px; font-weight: 600; text-align: center; text-decoration: underline; margin-bottom: 32px; }
          .cert .bottom { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; flex-wrap: wrap; gap: 24px; }
          .cert .seal { width: 80px; height: 80px; border: 2px solid #b8860b; border-radius: 50%; background: linear-gradient(145deg, #fef9e6, #f0e6c8); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
          .cert .seal span { font-size: 8px; text-transform: uppercase; text-align: center; line-height: 1.2; color: #333; padding: 4px; }
          .cert .signed { flex: 1; min-width: 120px; text-align: center; font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; color: #555; }
          .cert .logo { width: 80px; height: 56px; border: 1px dashed #999; background: #eee; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #666; flex-shrink: 0; }
        </style>
      </head><body>
        <div class="cert">
          <h1>Certificate of Achievement</h1>
          <p class="ack">This acknowledges that</p>
          <p class="name">${safe(certificateRecipientName)}</p>
          <p class="completed">has successfully completed the</p>
          <p class="program">${safe(programName)}</p>
          <div class="bottom">
            <div class="seal"><span>${safe(dateStr)}</span></div>
            <p class="signed">Signed, ${safe(certificateSignatory)}</p>
            <div class="logo">Seu logo</div>
          </div>
        </div>
      </body></html>
    `)
    win.document.close()
    win.focus()
    if (autoPrint) {
      setTimeout(() => {
        win.print()
        win.onafterprint = () => win.close()
      }, 300)
    }
  }

  const handleDownloadCertificate = () => {
    openCertificateWindow(certificateProgramName, certificateDate, true)
  }

  const handleDownloadCertificateForVersion = (version: ContentVersionBlock) => {
    const programName = `${content.title} (Versão #${String(version.versionNumber).padStart(2, "0")})`
    const dateStr = formatVersionDateForCertificate(version.endDate || version.date)
    openCertificateWindow(programName, dateStr, true)
  }

  const handleViewCertificateForVersion = (version: ContentVersionBlock) => {
    setCertificateViewVersion(version)
  }

  const shareCertificateText = `Concluí o curso "${certificateProgramName}" na Smartleader.`
  const shareCertificateUrl = typeof window !== "undefined" ? window.location.href : ""

  const handleCopyLink = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return
    navigator.clipboard.writeText(`${shareCertificateText}\n${shareCertificateUrl}`)
  }

  const handleShareEmail = () => {
    const subject = encodeURIComponent("Meu certificado - Smartleader")
    const body = encodeURIComponent(`${shareCertificateText}\n\n${shareCertificateUrl}`)
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank", "noopener")
  }

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`${shareCertificateText} ${shareCertificateUrl}`)
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer")
  }

  const handleShareTelegram = () => {
    const url = encodeURIComponent(shareCertificateUrl)
    const text = encodeURIComponent(shareCertificateText)
    window.open(`https://t.me/share/url?url=${url}&text=${text}`, "_blank", "noopener,noreferrer")
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-background flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
    >
      {/* Top bar: back + close */}
      <div className="flex-shrink-0 flex items-center justify-between h-12 px-4 border-b border-border bg-background">
        <button type="button" onClick={onClose} className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors py-2" aria-label="Fechar">
          <X className="h-5 w-5" />
        </button>
        <span className="text-foreground text-sm font-medium truncate max-w-[50%]">Smartleader</span>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className={cn("mx-auto px-4 py-6", isMobile ? "max-w-full" : "max-w-6xl flex gap-8")}>
          {/* Two-column layout on desktop */}
          <div className={cn(isMobile ? "space-y-6" : "flex gap-8 flex-1")}>
            {/* Left column: main content */}
            <div className={cn("min-w-0", !isMobile && "flex-1")}>
              {/* Header: title, share/favorite, metadata, tags */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div className="flex-1 min-w-0">
                  <h1 className="text-foreground text-xl sm:text-2xl font-bold leading-tight mb-2">
                    {content.title}{content.subtitle ? `: ${content.subtitle}` : ""}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-2">
                    <span className="flex items-center gap-1.5">
                      <User className="h-4 w-4 text-muted-foreground" />
                      Criado por {creator}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      {durationHours}h de duração
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-primary fill-primary" />
                      {rating}/5.0
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tags.slice(0, 5).map((tag, i) => (
                      <span
                        key={tag}
                        className={cn(
                          "rounded-full px-3 py-0.5 text-xs font-medium",
                          i === 0 && "bg-primary/15 text-primary",
                          i === 1 && "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                          i >= 2 && "bg-secondary text-muted-foreground"
                        )}
                      >
                        {tag}
                      </span>
                    ))}
                    {tags.length > 5 && (
                      <span className="rounded-full px-2.5 py-0.5 text-xs text-muted-foreground bg-secondary">+{tags.length - 5}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button type="button" className="flex items-center justify-center h-9 w-9 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/50 transition-colors" aria-label="Compartilhar certificado">
                        <Share2 className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-[200px] z-[200]">
                      <DropdownMenuItem onClick={() => setRecommendOpen(true)}>
                        <Send className="h-4 w-4 mr-2" />
                        Recomendar para colaborador
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleCopyLink}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copiar link
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleShareEmail}>
                        <Mail className="h-4 w-4 mr-2" />
                        E-mail
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleShareWhatsApp}>
                        <IconWhatsApp className="mr-2" />
                        WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleShareTelegram}>
                        <IconTelegram className="mr-2" />
                        Telegram
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button
                    type="button"
                    onClick={() => content && toggleFavorite(content.id)}
                    className={cn("flex items-center justify-center h-9 w-9 rounded-full border transition-colors", content && isFavorite(content.id) ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/50")}
                    aria-label={content && isFavorite(content.id) ? "Remover dos favoritos" : "Favoritar"}
                  >
                    <Heart className={cn("h-4 w-4", content && isFavorite(content.id) && "fill-current")} />
                  </button>
                </div>
              </div>

              {/* Recommendation banner */}
              {content && (() => {
                const recs = getRecommendationsForContent(content.id)
                if (recs.length === 0) return null
                const allRecommenders = recs.flatMap((r) => r.recommenders)
                const unique = allRecommenders.filter((r, i, a) => a.findIndex((x) => x.id === r.id) === i)
                const avatarColors = ["from-pink-500 to-rose-500", "from-blue-500 to-indigo-500", "from-emerald-500 to-teal-500", "from-amber-500 to-orange-500", "from-violet-500 to-purple-500"]
                return (
                  <RecommendationBanner
                    recommenders={unique}
                    message={recs[0].message}
                    avatarColors={avatarColors}
                  />
                )
              })()}

              {/* Tabs: Sobre o Conteúdo | Certificado | Fórum | Versões */}
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)} className="w-full">
                <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0 h-auto gap-0">
                  {(["sobre", "certificado", "forum", "versoes"] as const).map((tab) => (
                    <TabsTrigger
                      key={tab}
                      value={tab}
                      className={cn(
                        "rounded-none border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground data-[state=active]:border-primary data-[state=active]:shadow-none"
                      )}
                    >
                      {tab === "sobre" && "Sobre o Conteúdo"}
                      {tab === "certificado" && "Certificado"}
                      {tab === "forum" && "Fórum"}
                      {tab === "versoes" && "Versões"}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="sobre" className="mt-6 focus-visible:outline-none">
                  {/* Video player */}
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-card border border-border mb-6">
                    <Image src={content.heroImage || content.thumbnail || "/placeholder.svg"} alt={content.title} fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <button
                        type="button"
                        onClick={() => episodes[0] && onPlayEpisode?.(episodes[0], content)}
                        className="flex items-center justify-center h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
                        aria-label="Reproduzir"
                      >
                        <Play className="h-6 w-6 fill-current ml-0.5" />
                      </button>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted-foreground/20">
                      <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="absolute bottom-2 right-2 text-xs text-white/80">0:00 / 0:24</div>
                  </div>

                  {/* O que você irá aprender? */}
                  <section className="mb-8">
                    <h2 className="text-foreground font-bold text-base mb-4">O que você irá aprender?</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {content.learningOutcomes.map((item) => (
                        <div key={item} className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-muted-foreground text-sm leading-relaxed">{item}</span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Descrição do conteúdo */}
                  <section className="mb-8">
                    <h2 className="text-foreground font-bold text-base mb-2">Descrição do conteúdo</h2>
                    <p className={cn("text-muted-foreground text-sm leading-relaxed", !descriptionExpanded && "line-clamp-3")}>{content.description}</p>
                    <button type="button" onClick={() => setDescriptionExpanded(!descriptionExpanded)} className="flex items-center gap-1 text-primary text-sm font-medium mt-2 hover:underline">
                      {descriptionExpanded ? "Ver menos" : "Ver mais"}
                      <ChevronDown className={cn("h-4 w-4", descriptionExpanded && "rotate-180")} />
                    </button>
                  </section>

                  {/* Competências */}
                  <section className="mb-8">
                    <h2 className="text-foreground font-bold text-base mb-2">Competências que você irá desenvolver</h2>
                    <p className={cn("text-muted-foreground text-sm", !competenciesExpanded && "line-clamp-1")}>
                      {[...(content.genres ?? []), ...tags].join(", ")}
                    </p>
                    <button type="button" onClick={() => setCompetenciesExpanded(!competenciesExpanded)} className="flex items-center gap-1 text-primary text-sm font-medium mt-2 hover:underline">
                      {competenciesExpanded ? "Ver menos" : "Ver mais"}
                      <ChevronDown className={cn("h-4 w-4", competenciesExpanded && "rotate-180")} />
                    </button>
                  </section>

                  {/* Quem vai facilitar o conteúdo? */}
                  <section className="mb-8">
                    <h2 className="text-foreground font-bold text-base mb-4">Quem vai facilitar o conteúdo?</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {content.cast.slice(0, 2).map((name, i) => (
                        <div key={name} className="rounded-lg border border-border bg-card p-4 flex items-start gap-4">
                          <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <User className="h-6 w-6 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-foreground font-semibold text-sm">{name}</p>
                            <p className="text-muted-foreground text-xs mt-0.5">Mentor</p>
                            <div className="flex gap-2 mt-2 text-muted-foreground">
                              <Mail className="h-3.5 w-3.5" />
                              <Phone className="h-3.5 w-3.5" />
                              <Globe className="h-3.5 w-3.5" />
                            </div>
                            <button type="button" className="text-primary text-xs font-medium mt-2 hover:underline">
                              Saiba mais →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Últimos comentários */}
                  <section className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-foreground font-bold text-base">Últimos comentários</h2>
                      <button type="button" className="text-muted-foreground text-sm hover:text-foreground transition-colors">
                        Moderar comentários
                      </button>
                    </div>
                    <div className="space-y-4 mb-4">
                      {comments.map((c) => (
                        <div key={c.id} className="flex gap-3">
                          <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center shrink-0">
                            <User className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-foreground font-medium text-sm">{c.author}</span>
                              <span className="text-muted-foreground text-xs">{c.date}</span>
                            </div>
                            <p className="text-muted-foreground text-sm mt-1 leading-relaxed">{c.text}</p>
                            <button type="button" onClick={() => handleLikeComment(c.id)} className="flex items-center gap-1.5 mt-2 text-muted-foreground hover:text-foreground text-xs">
                              <Heart className={cn("h-3.5 w-3.5", c.liked && "fill-current text-primary")} />
                              Curtir {c.likes > 0 && `(${c.likes})`}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg border border-border bg-card p-3">
                      <textarea
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Escreva ou compartilhe algo que ajude os outros colaboradores"
                        className="w-full min-h-[80px] bg-transparent text-foreground text-sm placeholder:text-muted-foreground resize-none outline-none border-0"
                        rows={3}
                      />
                      <div className="flex justify-end mt-2">
                        <button type="button" onClick={handleSendComment} className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
                          Enviar comentário
                        </button>
                      </div>
                    </div>
                  </section>
                </TabsContent>

                <TabsContent value="certificado" className="mt-6 focus-visible:outline-none">
                  <div className="space-y-6">
                    <h2 className="text-foreground font-bold text-lg">Certificado</h2>
                    <p className="text-muted-foreground text-sm">
                      Seu certificado está disponível para download e compartilhamento.
                    </p>

                    {/* Certificate preview — mesma largura que a linha das tabs */}
                    <div
                      ref={certificateRef}
                      className="relative w-full rounded-sm overflow-hidden font-serif"
                      style={{
                        background: "linear-gradient(165deg, #fdfbf7 0%, #f6f2ea 50%, #f0ebe0 100%)",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 0 0 4px #1a1a1a, 0 0 0 5px #b8860b, inset 0 0 0 1px rgba(184,134,11,0.15)",
                      }}
                    >
                      {/* Borda dupla decorativa */}
                      <div className="absolute inset-3 pointer-events-none rounded-sm border border-amber-700/30 dark:border-amber-500/25" aria-hidden />
                      <div className="absolute inset-5 pointer-events-none rounded border border-amber-600/15 dark:border-amber-500/15" aria-hidden />

                      <div className="relative p-8 sm:p-12 text-[#1a1a1a] dark:text-[#e8e4dc]">
                        {/* Linha ornamental superior */}
                        <div className="flex items-center justify-center gap-4 mb-6">
                          <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
                          <span className="text-amber-800/60 dark:text-amber-400/50 text-lg">✦</span>
                          <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
                        </div>

                        <p className="text-[11px] sm:text-xs uppercase tracking-[0.38em] text-center font-medium text-[#444] dark:text-[#b8b4a8] mb-2">
                          Certificate of Achievement
                        </p>
                        <div className="h-px w-24 mx-auto mb-6 bg-amber-700/30 dark:bg-amber-500/25" />
                        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-4">
                          This acknowledges that
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-center underline decoration-2 decoration-amber-700/50 dark:decoration-amber-500/40 underline-offset-3 mb-3">
                          {certificateRecipientName}
                        </p>
                        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-2">
                          has successfully completed the
                        </p>
                        <p className="text-base sm:text-lg font-semibold text-center underline decoration-2 decoration-amber-700/40 dark:decoration-amber-500/30 underline-offset-2 mb-8">
                          {certificateProgramName}
                        </p>

                        {/* Linha ornamental inferior do corpo */}
                        <div className="flex items-center justify-center gap-6 mb-8">
                          <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
                          <span className="text-amber-800/50 dark:text-amber-400/40 text-sm">◆</span>
                          <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
                        </div>

                        {/* Rodapé: selo | assinatura | logo */}
                        <div className="flex flex-wrap items-end justify-between gap-6">
                          <div
                            className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-center border-2 border-amber-700/50 dark:border-amber-500/40"
                            style={{
                              background: "linear-gradient(145deg, #fef9e8 0%, #f0e6c8 50%, #e8dbb8 100%)",
                              boxShadow: "inset 0 1px 2px rgba(255,255,255,0.6), 0 2px 6px rgba(0,0,0,0.08)",
                            }}
                          >
                            <span className="text-[8px] sm:text-[9px] uppercase font-medium px-2 leading-tight text-[#333] dark:text-[#c4bca8]">
                              {certificateDate}
                            </span>
                          </div>
                          <div className="flex-1 min-w-[140px] text-center">
                            <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#555] dark:text-[#a09a8c]">
                              Signed, {certificateSignatory}
                            </p>
                          </div>
                          <div
                            className="flex-shrink-0 w-20 h-14 sm:w-24 sm:h-16 rounded flex items-center justify-center border border-dashed border-amber-700/35 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-900/20"
                          >
                            <span className="text-[8px] sm:text-[9px] text-amber-800/60 dark:text-amber-400/50 uppercase">
                              Seu logo
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Download e compartilhar — sempre disponíveis nesta versão */}
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        size="sm"
                        className="bg-primary text-primary-foreground"
                        onClick={handleDownloadCertificate}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Baixar certificado
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-border text-foreground"
                          >
                            <Share2 className="h-4 w-4 mr-2" />
                            Compartilhar certificado
                            <ChevronDown className="h-4 w-4 ml-2" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="min-w-[200px] z-[200]">
                          <DropdownMenuItem onClick={() => setRecommendOpen(true)}>
                            <Send className="h-4 w-4 mr-2" />
                            Recomendar para colaborador
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleCopyLink}>
                            <Copy className="h-4 w-4 mr-2" />
                            Copiar link
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleShareEmail}>
                            <Mail className="h-4 w-4 mr-2" />
                            E-mail
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleShareWhatsApp}>
                            <IconWhatsApp className="mr-2" />
                            WhatsApp
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={handleShareTelegram}>
                            <IconTelegram className="mr-2" />
                            Telegram
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="forum" className="mt-6 focus-visible:outline-none">
                  <div className="space-y-6">
                    {MOCK_FORUM_TOPICS.map((topic) => (
                      <article
                        key={topic.id}
                        className="rounded-xl border border-border bg-card p-5 shadow-sm"
                      >
                        {/* Header: title + more options */}
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <h2 className="text-foreground font-bold text-base leading-tight flex-1">
                            {topic.title}
                          </h2>
                          <button
                            type="button"
                            className="flex-shrink-0 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                            aria-label="Mais opções"
                          >
                            <MoreVertical className="h-5 w-5" />
                          </button>
                        </div>

                        {/* Author: avatar, name, turma, time */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-foreground font-semibold text-sm">{topic.authorName}</p>
                            <p className="text-muted-foreground text-xs">
                              {topic.turma}
                              <span className="mx-1.5">·</span>
                              {topic.timeAgo}
                            </p>
                          </div>
                        </div>

                        {/* New comments notification (dynamic) */}
                        {topic.newCommentsCount != null && topic.newCommentsCount > 0 && (
                          <button
                            type="button"
                            className="flex items-center gap-2 w-full sm:w-auto mb-4 py-2 px-3 rounded-lg border-2 border-destructive/60 bg-destructive/5 text-destructive hover:bg-destructive/10 transition-colors text-sm font-medium"
                          >
                            <Bell className="h-4 w-4 shrink-0" />
                            Confira {topic.newCommentsCount} novos comentários
                            <span className="h-2 w-2 rounded-full bg-destructive shrink-0" aria-hidden />
                          </button>
                        )}

                        {/* Message body */}
                        <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                          {topic.body}
                        </p>

                        {/* Footer: Adicionar resposta, curtidas, comentários */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-border text-foreground hover:bg-accent"
                          >
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Adicionar resposta
                          </Button>
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
                              <ThumbsUp className="h-4 w-4" />
                              {topic.likes} curtidas
                            </span>
                            <span className="flex items-center gap-2 text-muted-foreground text-sm">
                              <span className="flex -space-x-2">
                                {topic.commentCount > 0 &&
                                  Array.from({ length: Math.min(3, topic.commentCount) }).map((_, i) => (
                                    <div
                                      key={i}
                                      className="h-6 w-6 rounded-full border-2 border-card bg-primary/20 flex items-center justify-center"
                                      title="Comentário"
                                    >
                                      <User className="h-3 w-3 text-primary" />
                                    </div>
                                  ))}
                              </span>
                              {topic.commentCount > 0 ? `+${topic.commentCount} comentários` : "0 comentários"}
                            </span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="versoes" className="mt-6 focus-visible:outline-none">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
                      <span className="text-sm font-medium text-muted-foreground mr-2">Visualização:</span>
                      <button
                        type="button"
                        onClick={() => setVersoesView("usuario")}
                        className={cn(
                          "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                          versoesView === "usuario" ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        Usuário
                      </button>
                      <button
                        type="button"
                        onClick={() => setVersoesView("admin")}
                        className={cn(
                          "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                          versoesView === "admin" ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        Admin
                      </button>
                    </div>
                    {versoesView === "usuario" ? (
                      <VersoesUsuario
                        contentTitle={content?.title ?? "Conteúdo"}
                        onDownloadCertificate={handleDownloadCertificateForVersion}
                        onViewCertificate={handleViewCertificateForVersion}
                      />
                    ) : (
                      <VersoesTimeline
                        logs={VERSION_LOGS}
                        showAllActivity={showAllActivity}
                        onShowAllActivityChange={setShowAllActivity}
                      />
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Right sidebar: Progress, Events, Content */}
            <aside className={cn("flex-shrink-0", isMobile ? "w-full order-first" : "w-72")}>
              <div className="space-y-4 sticky top-4">
                {/* Progress card */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <h3 className="text-foreground font-semibold text-sm mb-1">Progresso atual</h3>
                  <p className="text-muted-foreground text-xs mb-3 line-clamp-2">{content.title}</p>
                  <div className="flex items-center gap-2 mb-3">
                    <Progress value={progress} className="flex-1 h-2" />
                    <span className="text-foreground text-sm font-semibold">{progress}%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => episodes[0] && onPlayEpisode?.(episodes[0], content)}
                    className="w-full rounded-lg bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors"
                  >
                    Continuar de onde parou
                  </button>
                </div>

                {/* Events card (accordion) */}
                <Collapsible open={eventsOpen} onOpenChange={setEventsOpen}>
                  <div className="rounded-xl border border-border bg-card overflow-hidden">
                    <CollapsibleTrigger asChild>
                      <button type="button" className="w-full flex items-center justify-between p-4 text-left hover:bg-accent/50 transition-colors">
                        <div className="flex items-center gap-2">
                          <span className="text-foreground font-semibold text-sm">Eventos</span>
                          <span className="text-muted-foreground text-xs">3 eventos</span>
                          <span className="h-2 w-2 rounded-full bg-primary" />
                        </div>
                        {eventsOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="px-4 pb-4 space-y-2">
                        {MOCK_EVENTS.map((ev) => (
                          <div key={ev.id} className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-muted-foreground">{ev.title}</span>
                            <span className="text-muted-foreground text-xs ml-auto">{ev.date}</span>
                          </div>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>

                {/* Content / Modules (accordion) */}
                <div className="rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <span className="text-foreground font-semibold text-sm">Conteúdo</span>
                  </div>
                  <div className="divide-y divide-border">
                    {modules.map((mod, idx) => {
                      const id = `module-${idx + 1}`
                      const isOpen = openModules.includes(id)
                      return (
                        <Collapsible key={id} open={isOpen} onOpenChange={() => toggleModule(id)}>
                          <CollapsibleTrigger asChild>
                            <button type="button" className="w-full flex items-center justify-between p-3 text-left hover:bg-accent/50 transition-colors">
                              <span className="text-foreground text-sm font-medium">{mod.title}</span>
                              {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                            </button>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="px-3 pb-3 space-y-2">
                              {mod.items.map((item, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => item.type === "video" && item.episodeIndex != null && episodes[item.episodeIndex] && onPlayEpisode?.(episodes[item.episodeIndex], content)}
                                  className="w-full flex items-center gap-2 py-2 text-left text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  {item.type === "video" && <FileText className="h-4 w-4 shrink-0" />}
                                  {item.type === "doc" && <FileText className="h-4 w-4 shrink-0" />}
                                  {item.type === "quiz" && <HelpCircle className="h-4 w-4 shrink-0" />}
                                  <span className="flex-1 truncate">{item.title}</span>
                                  {item.completed && <span className="text-xs text-primary">Concluído</span>}
                                  {item.duration && <span className="text-xs text-muted-foreground">{item.duration}</span>}
                                </button>
                              ))}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )
                    })}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* Diálogo de visualização do certificado (versões retroativas) */}
      <Dialog open={!!certificateViewVersion} onOpenChange={(open) => !open && setCertificateViewVersion(null)}>
        <DialogContent className="max-w-[min(640px,95vw)] max-h-[90vh] overflow-y-auto p-4 sm:p-6" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Visualizar certificado</DialogTitle>
          </DialogHeader>
          {certificateViewVersion && (() => {
            const programName = `${content.title} (Versão #${String(certificateViewVersion.versionNumber).padStart(2, "0")})`
            const dateStr = formatVersionDateForCertificate(certificateViewVersion.endDate || certificateViewVersion.date)
            return (
              <>
                <div
                  className="relative w-full rounded-sm overflow-hidden font-serif"
                  style={{
                    background: "linear-gradient(165deg, #fdfbf7 0%, #f6f2ea 50%, #f0ebe0 100%)",
                    boxShadow: "0 4px 24px rgba(0,0,0,0.08), 0 0 0 4px #1a1a1a, 0 0 0 5px #b8860b, inset 0 0 0 1px rgba(184,134,11,0.15)",
                  }}
                >
                  <div className="absolute inset-3 pointer-events-none rounded-sm border border-amber-700/30 dark:border-amber-500/25" aria-hidden />
                  <div className="absolute inset-5 pointer-events-none rounded border border-amber-600/15 dark:border-amber-500/15" aria-hidden />
                  <div className="relative p-8 sm:p-12 text-[#1a1a1a] dark:text-[#e8e4dc]">
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
                      <span className="text-amber-800/60 dark:text-amber-400/50 text-lg">✦</span>
                      <span className="h-px flex-1 max-w-[80px] bg-amber-700/40 dark:bg-amber-500/30" />
                    </div>
                    <p className="text-[11px] sm:text-xs uppercase tracking-[0.38em] text-center font-medium text-[#444] dark:text-[#b8b4a8] mb-2">
                      Certificate of Achievement
                    </p>
                    <div className="h-px w-24 mx-auto mb-6 bg-amber-700/30 dark:bg-amber-500/25" />
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-4">
                      This acknowledges that
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-center underline decoration-2 decoration-amber-700/50 dark:decoration-amber-500/40 underline-offset-3 mb-3">
                      {certificateRecipientName}
                    </p>
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-center text-[#555] dark:text-[#a09a8c] mb-2">
                      has successfully completed the
                    </p>
                    <p className="text-base sm:text-lg font-semibold text-center underline decoration-2 decoration-amber-700/40 dark:decoration-amber-500/30 underline-offset-2 mb-8">
                      {programName}
                    </p>
                    <div className="flex items-center justify-center gap-6 mb-8">
                      <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
                      <span className="text-amber-800/50 dark:text-amber-400/40 text-sm">◆</span>
                      <span className="h-px flex-1 max-w-[60px] bg-amber-700/30 dark:bg-amber-500/25" />
                    </div>
                    <div className="flex flex-wrap items-end justify-between gap-6">
                      <div
                        className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-center border-2 border-amber-700/50 dark:border-amber-500/40"
                        style={{
                          background: "linear-gradient(145deg, #fef9e8 0%, #f0e6c8 50%, #e8dbb8 100%)",
                          boxShadow: "inset 0 1px 2px rgba(255,255,255,0.6), 0 2px 6px rgba(0,0,0,0.08)",
                        }}
                      >
                        <span className="text-[8px] sm:text-[9px] uppercase font-medium px-2 leading-tight text-[#333] dark:text-[#c4bca8]">
                          {dateStr}
                        </span>
                      </div>
                      <div className="flex-1 min-w-[140px] text-center">
                        <p className="text-[9px] sm:text-[10px] uppercase tracking-wider text-[#555] dark:text-[#a09a8c]">
                          Signed, {certificateSignatory}
                        </p>
                      </div>
                      <div className="flex-shrink-0 w-20 h-14 sm:w-24 sm:h-16 rounded flex items-center justify-center border border-dashed border-amber-700/35 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-900/20">
                        <span className="text-[8px] sm:text-[9px] text-amber-800/60 dark:text-amber-400/50 uppercase">
                          Seu logo
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    size="sm"
                    className="h-6 px-2 text-xs bg-primary text-primary-foreground"
                    onClick={() => {
                      openCertificateWindow(programName, dateStr, true)
                      setCertificateViewVersion(null)
                    }}
                  >
                    <Download className="h-3.5 w-3.5 mr-1" />
                    Baixar certificado
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 px-2 text-xs border-border text-foreground"
                    onClick={() => setCertificateViewVersion(null)}
                  >
                    Fechar
                  </Button>
                </DialogFooter>
              </>
            )
          })()}
        </DialogContent>
      </Dialog>
      <RecommendModal
        open={recommendOpen}
        onClose={() => setRecommendOpen(false)}
        contentTitle={content?.title ?? ""}
      />
    </div>
  )
}
