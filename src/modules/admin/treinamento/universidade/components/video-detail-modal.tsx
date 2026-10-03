
import { useEffect, useState } from "react"
import { Calendar, Copy, Mail, Download } from "lucide-react"
import type { VideoContent, Episode } from "@/lib/content-data"
import { useFavorites } from "@/components/favorites-context"
import { usePreviewActivity } from '@/hooks/use-preview-activity'
import { RecommendModal } from "@/components/recommend-modal"
import { getRecommendationsForContent } from "@/lib/recommendations-data"
import { cn } from "@/lib/utils"
import {
  Modal,
  Button,
  AcademyContentDetailShell,
  ContentDetailHeader,
  RecommendationBanner,
  UnderlineTabs,
  AcademyMediaPreview,
  LearningOutcomesList,
  ExpandableTextBlock,
  FacilitatorGrid,
  CommentsSection,
  ContentProgressCard,
  SidebarAccordionPanel,
  ContentModulesAccordion,
  CertificatePreview,
  CertificateActionsBar,
  ForumTopicCard,
  SegmentedControl,
  ContentVersionTimeline,
  ContentActivityTimeline,
} from "@smartleader/ui"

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
    const moduleComplete = chunk.every((_, j) => progressPct >= ((i + j + 1) / episodes.length) * 100)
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

export function VideoDetailModal({ content, onClose, initialTab = "sobre", onPlayEpisode }: VideoDetailModalProps) {
  const previewActivity = usePreviewActivity()
  const [activeTab, setActiveTab] = useState<"sobre" | "certificado" | "forum" | "versoes">(
    initialTab === "episodes" || initialTab === "learning" ? "sobre" : (initialTab ?? "sobre")
  )
  const [eventsOpen, setEventsOpen] = useState(true)
  const [recommendOpen, setRecommendOpen] = useState(false)
  const [openModules, setOpenModules] = useState<string[]>(["module-1"])
  const [descriptionExpanded, setDescriptionExpanded] = useState(false)
  const [competenciesExpanded, setCompetenciesExpanded] = useState(false)
  const [bannerExpanded, setBannerExpanded] = useState(false)
  const [bannerThanked, setBannerThanked] = useState(false)
  const [commentText, setCommentText] = useState("")
  const { isFavorite, toggleFavorite } = useFavorites()
  const [comments, setComments] = useState<CommentItem[]>([
    { id: "c1", author: "Cameron Williamson", date: "15/04/2023", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.", likes: 2, liked: false },
    { id: "c2", author: "Ralph Edwards", date: "14/04/2023", text: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.", likes: 2, liked: false },
  ])
  const [showAllActivity, setShowAllActivity] = useState(true)
  const [versoesView, setVersoesView] = useState<"usuario" | "admin">("usuario")
  const [certificateViewVersion, setCertificateViewVersion] = useState<ContentVersionBlock | null>(null)

  useEffect(() => {
    if (content) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza a aba ativa quando o conteudo/aba inicial muda (props externas); mover pra render mudaria o comportamento
      setActiveTab(initialTab === "episodes" || initialTab === "learning" ? "sobre" : (initialTab ?? "sobre"))
    }
  }, [content, initialTab])

  if (!content) return null

  const episodes = content.episodes ?? []
  const tags = content.tags ?? []
  const progress = previewActivity?.progressFor(content.id) ?? content.progress ?? 70
  const durationHours = Math.round((episodes.length * 18) / 60) || 15
  const rating = 4.5
  const creator = content.cast?.[0] ?? "David Wallace"
  const modules = buildModules(episodes, progress)

  // Mapeia os módulos locais para o shape do ContentModulesAccordion da DS e
  // mantém o vínculo aula → índice de episódio para o play handler.
  const episodeIndexByLesson: Record<string, number | undefined> = {}
  const dsModules = modules.map((mod, idx) => {
    const moduleId = `module-${idx + 1}`
    return {
      id: moduleId,
      title: mod.title,
      lessons: mod.items.map((item, i) => {
        const lessonId = `${moduleId}-lesson-${i}`
        episodeIndexByLesson[lessonId] = item.episodeIndex
        return {
          id: lessonId,
          title: item.title,
          duration: item.duration,
          completed: item.completed,
          type: item.type,
        }
      }),
    }
  })

  const playFirstEpisode = () => {
    if (episodes[0]) onPlayEpisode?.(episodes[0], content)
  }

  const handleLessonClick = (_moduleId: string, lessonId: string) => {
    const epIdx = episodeIndexByLesson[lessonId]
    if (epIdx != null && episodes[epIdx]) onPlayEpisode?.(episodes[epIdx], content)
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
  const certificateRecipientName = previewActivity?.personName ?? "Nome do colaborador"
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

  // Ações de compartilhar reutilizadas pelo header e pela barra do certificado.
  const shareActions = [
    { id: "copy", label: "Copiar link", icon: <Copy size={16} aria-hidden />, onSelect: handleCopyLink },
    { id: "email", label: "E-mail", icon: <Mail size={16} aria-hidden />, onSelect: handleShareEmail },
    { id: "whatsapp", label: "WhatsApp", icon: <IconWhatsApp />, onSelect: handleShareWhatsApp },
    { id: "telegram", label: "Telegram", icon: <IconTelegram />, onSelect: handleShareTelegram },
  ]

  // Banner de recomendação · recomendantes únicos vindos das recomendações do conteúdo.
  const recs = getRecommendationsForContent(content.id)
  const uniqueRecommenders = recs
    .flatMap((r) => r.recommenders)
    .filter((r, i, a) => a.findIndex((x) => x.id === r.id) === i)
    .map((r) => ({ id: r.id, name: r.name, role: r.role, initials: r.avatar }))

  const sidebar = (
    <div className="space-y-4">
      <ContentProgressCard
        contentTitle={content.title}
        progress={progress}
        continueLabel={progress === 0 ? 'Iniciar conteúdo' : progress >= 100 ? 'Rever conteúdo' : 'Continuar de onde parou'}
        onContinue={() => {
          const next = progress >= 100 ? 0 : Math.min(episodes.length - 1, Math.floor(episodes.length * progress / 100))
          if (episodes[next]) onPlayEpisode?.(episodes[next], content)
        }}
      />

      <SidebarAccordionPanel
        title="Eventos"
        countLabel="3 eventos"
        showStatusDot
        open={eventsOpen}
        onOpenChange={setEventsOpen}
      >
        <div className="space-y-2">
          {MOCK_EVENTS.map((ev) => (
            <div key={ev.id} className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-muted-foreground">{ev.title}</span>
              <span className="text-muted-foreground text-xs ml-auto">{ev.date}</span>
            </div>
          ))}
        </div>
      </SidebarAccordionPanel>

      <div>
        <h3 className="text-foreground font-semibold text-sm mb-2">Conteúdo</h3>
        <ContentModulesAccordion
          modules={dsModules}
          openModuleIds={openModules}
          onOpenModuleIdsChange={setOpenModules}
          onLessonClick={handleLessonClick}
        />
      </div>
    </div>
  )

  return (
    <>
      <AcademyContentDetailShell
        open
        onClose={onClose}
        ariaLabel={content.title}
        sidebarPosition="top-first-mobile"
        sidebar={sidebar}
      >
        <div className="mb-6">
          <ContentDetailHeader
            title={content.title}
            subtitle={content.subtitle}
            creator={creator}
            durationLabel={`${durationHours}h de duração`}
            rating={rating}
            tags={tags}
            isFavorite={isFavorite(content.id)}
            onFavoriteToggle={() => toggleFavorite(content.id)}
            shareActions={shareActions}
            onRecommend={previewActivity ? undefined : () => setRecommendOpen(true)}
          />
        </div>

        {!previewActivity && recs.length > 0 && (
          <div className="mb-4">
            <RecommendationBanner
              recommenders={uniqueRecommenders}
              message={recs[0].message}
              expanded={bannerExpanded}
              onToggleMessage={() => setBannerExpanded((v) => !v)}
              thanked={bannerThanked}
              onThank={() => setBannerThanked(true)}
            />
          </div>
        )}

        <UnderlineTabs
          tabs={[
            { id: "sobre", label: "Sobre o Conteúdo" },
            { id: "certificado", label: "Certificado" },
            { id: "forum", label: "Fórum" },
            { id: "versoes", label: "Versões" },
          ]}
          value={activeTab}
          onChange={(id) => setActiveTab(id as typeof activeTab)}
          ariaLabel="Seções do conteúdo"
        />

        <div className="mt-6">
          {activeTab === "sobre" && (
            <div>
              <AcademyMediaPreview
                posterSrc={content.heroImage || content.thumbnail || "/placeholder.svg"}
                posterAlt={content.title}
                progress={progress}
                currentTime="0:00"
                totalTime="0:24"
                onPlay={playFirstEpisode}
                className="mb-6"
              />

              <LearningOutcomesList items={content.learningOutcomes} className="mb-8" />

              <ExpandableTextBlock
                title="Descrição do conteúdo"
                text={content.description}
                expanded={descriptionExpanded}
                onExpandedChange={setDescriptionExpanded}
                clampLines={3}
                className="mb-8"
              />

              <ExpandableTextBlock
                title="Competências que você irá desenvolver"
                text={[...(content.genres ?? []), ...tags].join(", ")}
                expanded={competenciesExpanded}
                onExpandedChange={setCompetenciesExpanded}
                clampLines={1}
                className="mb-8"
              />

              <section className="mb-8">
                <h2 className="text-foreground font-bold text-base mb-4">Quem vai facilitar o conteúdo?</h2>
                <FacilitatorGrid
                  columns={2}
                  facilitators={content.cast.slice(0, 2).map((name) => ({
                    id: name,
                    name,
                    role: "Mentor",
                    contactLinks: [{ type: "mail" }, { type: "phone" }, { type: "web" }],
                    onLearnMore: () => {},
                  }))}
                />
              </section>

              <CommentsSection
                comments={comments}
                commentText={commentText}
                onCommentTextChange={setCommentText}
                onSend={handleSendComment}
                onLike={handleLikeComment}
                onModerate={previewActivity ? undefined : () => {}}
                className="mb-8"
              />
            </div>
          )}

          {activeTab === "certificado" && (
            <div className="space-y-6">
              <h2 className="text-foreground font-bold text-lg">Certificado</h2>
              {previewActivity && progress < 100 ? <p>Conclua o conteúdo para liberar seu certificado. Nesta jornada demonstrativa, seu progresso é de {progress}%.</p> : <>
              <p className="text-muted-foreground text-sm">
                Seu certificado está disponível para download e compartilhamento.
              </p>
              <CertificatePreview
                recipientName={certificateRecipientName}
                programName={certificateProgramName}
                dateLabel={certificateDate}
                signatory={certificateSignatory}
              />
              <CertificateActionsBar
                onDownload={handleDownloadCertificate}
                shareActions={shareActions}
                onRecommend={previewActivity ? undefined : () => setRecommendOpen(true)}
              />
              </>}
            </div>
          )}

          {activeTab === "forum" && (
            <div className="space-y-6">
              {MOCK_FORUM_TOPICS.map((topic) => (
                <ForumTopicCard key={topic.id} topic={topic} />
              ))}
            </div>
          )}

          {activeTab === "versoes" && (
            <div className="space-y-6">
              {!previewActivity && <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
                <span className="text-sm font-medium text-muted-foreground mr-2">Visualização:</span>
                <SegmentedControl
                  options={[
                    { value: "usuario", label: "Usuário" },
                    { value: "admin", label: "Admin" },
                  ]}
                  value={versoesView}
                  onChange={setVersoesView}
                  ariaLabel="Visualização das versões"
                />
              </div>}
              {versoesView === "usuario" ? (
                <ContentVersionTimeline
                  versions={previewActivity ? [{ ...CONTENT_VERSIONS_ALUNO[0], contentTitle: content.title, progress, certificadoDisponivel: progress === 100 }] : CONTENT_VERSIONS_ALUNO.map((v) => ({ ...v, contentTitle: content.title || "Conteúdo" }))}
                  onDownloadCertificate={handleDownloadCertificateForVersion}
                  onViewCertificate={handleViewCertificateForVersion}
                />
              ) : (
                <ContentActivityTimeline
                  logs={VERSION_LOGS}
                  showAll={showAllActivity}
                  onShowAllChange={setShowAllActivity}
                  onFilter={() => {}}
                  onMoreOptions={() => {}}
                  title="Versões"
                />
              )}
            </div>
          )}
        </div>
      </AcademyContentDetailShell>

      {/* Diálogo de visualização do certificado (versões retroativas) */}
      {(() => {
        const cert = certificateViewVersion
          ? {
              programName: `${content.title} (Versão #${String(certificateViewVersion.versionNumber).padStart(2, "0")})`,
              dateStr: formatVersionDateForCertificate(certificateViewVersion.endDate || certificateViewVersion.date),
            }
          : null
        return (
          <Modal
            open={!!certificateViewVersion}
            onClose={() => setCertificateViewVersion(null)}
            title="Visualizar certificado"
            size="lg"
            maxWidth="min(640px, 95vw)"
            maxHeight="90vh"
            actions={
              cert && (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    iconLeading={<Download className="h-3.5 w-3.5" />}
                    onClick={() => {
                      openCertificateWindow(cert.programName, cert.dateStr, true)
                      setCertificateViewVersion(null)
                    }}
                  >
                    Baixar certificado
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setCertificateViewVersion(null)}>
                    Fechar
                  </Button>
                </>
              )
            }
          >
            {cert && (
              <CertificatePreview
                recipientName={certificateRecipientName}
                programName={cert.programName}
                dateLabel={cert.dateStr}
                signatory={certificateSignatory}
              />
            )}
          </Modal>
        )
      })()}
      <RecommendModal
        open={recommendOpen}
        onClose={() => setRecommendOpen(false)}
        contentTitle={content?.title ?? ""}
      />
    </>
  )
}
