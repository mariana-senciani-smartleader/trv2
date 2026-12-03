
import { useMemo, useState } from "react"
import { Copy, Mail } from "lucide-react"
import type { VideoContent, Episode } from "@/lib/content-data"
import { useFavorites } from "@/components/favorites-context"
import { usePreviewActivity } from '@/hooks/use-preview-activity'
import { RecommendModal } from "@/components/recommend-modal"
import { getRecommendationsForContent } from "@/lib/recommendations-data"
import { cn } from "@/lib/utils"
import { getProgress } from "@/lib/course-progress"
import { Heart, Lock, Sparkles } from "lucide-react"
import { getContents } from "@/lib/studio/catalog-persistence"
import { courseFromCatalog, progressFromPercent } from "../../course/data/catalogCourses"
import { portugueseName } from "../../course/data/people"
import { confettiBurst } from "../../course/learner/confettiBurst"
import { getCourse } from "../../course/data/courseStore"
import { CourseLearner } from "../../course/learner/CourseLearner"
import { usePrototypeState } from "../../course/data/prototypeState"
import { Avatar, Button, CommentsSection, CertificatePreview, CertificateActionsBar, ForumTopicCard } from "@smartleader/ui"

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
    authorName: "Ana Jordão",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu. Gostaria de ouvir suas experiências e saber como foi aplicar esses novos conhecimentos no dia a dia profissional. Compartilhem suas histórias e dicas, isso pode ser muito útil para todos nós!",
    likes: 127,
    commentCount: 11,
    newCommentsCount: null,
  },
  {
    id: "ft2",
    title: "Alguém já conseguiu colocar em prática os conhecimentos obtidos neste conteúdo?",
    authorName: "Caio Nogueira",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu. Gostaria de ouvir suas experiências e saber como foi aplicar esses novos conhecimentos no dia a dia profissional. Compartilhem suas histórias e dicas, isso pode ser muito útil para todos nós!",
    likes: 127,
    commentCount: 11,
    newCommentsCount: null,
  },
  {
    id: "ft3",
    title: "Alguém já conseguiu colocar em prática os conhecimentos obtidos neste conteúdo?",
    authorName: "Fernanda Barros",
    turma: "Turma de Gestão de produtos 1",
    timeAgo: "3h atrás",
    body: "Olá, comunidade! Estou acessando um conteúdo e aprendendo muito, mas fico me perguntando se alguém aqui já teve a oportunidade de colocar em prática o que aprendeu.",
    likes: 0,
    commentCount: 0,
    newCommentsCount: null,
  },
]

/**
 * Conteúdo que é um curso montado no editor de curso abre a página do curso
 * com o player de atividades; o resto do catálogo segue no detalhe de sempre.
 */
export function VideoDetailModal(props: VideoDetailModalProps) {
  const previewActivity = usePreviewActivity()
  const { isFavorite, toggleFavorite } = useFavorites()
  /* O botão de estado do protótipo troca o progresso · remonta o player. */
  const { revision } = usePrototypeState()
  const course = props.content ? getCourse(props.content.id) : null
  if (course && props.content) {
    const id = props.content.id
    return (
      <CourseLearner
        key={`${id}:${revision}`}
        course={course}
        mode={previewActivity ? "preview" : "learner"}
        onClose={props.onClose}
        favorite={{ isFavorite: isFavorite(id), onToggle: () => toggleFavorite(id) }}
      />
    )
  }
  return <CatalogContentDetail {...props} />
}

/**
 * Conteúdo do catálogo que não nasceu no editor · ganha um curso de exemplo
 * (`courseFromCatalog`) e abre no mesmo player do curso autorado. O que só o
 * catálogo tem (indicação, comentários, certificado e fórum) entra pelos
 * `extras` do `CourseLearner`.
 */
function CatalogContentDetail({ content, onClose }: VideoDetailModalProps) {
  const previewActivity = usePreviewActivity()
  const { isFavorite, toggleFavorite } = useFavorites()
  const [recommendOpen, setRecommendOpen] = useState(false)
  const [bannerThanked, setBannerThanked] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [comments, setComments] = useState<CommentItem[]>([
    { id: "c1", author: "Camila Ferraz", date: "15/04/2026", text: "Apliquei a dinâmica do módulo 1 na reunião do meu time e a conversa rendeu muito mais do que eu esperava. Recomendo fazer o exercício antes de seguir para o quiz.", likes: 2, liked: false },
    { id: "c2", author: "Rodrigo Antunes", date: "14/04/2026", text: "O material de apoio em PDF é ótimo para consultar depois. Já deixei salvo para usar no planejamento do trimestre.", likes: 2, liked: false },
  ])

  /* O catálogo (`Content`) carrega as categorias que o card mostra · o
     `VideoContent` que chega por prop não tem. */
  const contentId = content?.id
  const course = useMemo(() => {
    if (!content) return null
    const categoryIds = getContents().find((item) => item.id === content.id)?.categoryIds ?? []
    return courseFromCatalog({ ...content, categoryIds })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- o curso de exemplo só depende de qual conteúdo está aberto; `content` muda de referência a cada render do catálogo
  }, [contentId])

  if (!content || !course) return null

  const seedProgress = previewActivity?.progressFor(content.id) ?? getProgress(content.id)
  const recipientName = previewActivity?.personName ?? "Nome do colaborador"
  const certificateDate = new Date().toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })
  const signatory = course.facilitators[0] ? `${course.facilitators[0].name}, ${course.facilitators[0].role}` : "Equipe de Treinamento"

  const handleSendComment = () => {
    if (!commentText.trim()) return
    setComments((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, author: "Você", date: new Date().toLocaleDateString("pt-BR"), text: commentText.trim(), likes: 0, liked: false },
    ])
    setCommentText("")
  }

  const handleLikeComment = (id: string) => {
    if (!comments.find((comment) => comment.id === id)?.liked) confettiBurst()
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 } : c))
    )
  }

  const shareText = `Concluí o curso "${content.title}" na Smartleader.`
  const shareUrl = typeof window !== "undefined" ? window.location.href : ""
  const openShare = (url: string) => window.open(url, "_blank", "noopener,noreferrer")
  const shareActions = [
    { id: "copy", label: "Copiar link", icon: <Copy size={16} aria-hidden />, onSelect: () => void navigator.clipboard?.writeText(`${shareText}\n${shareUrl}`) },
    { id: "email", label: "E-mail", icon: <Mail size={16} aria-hidden />, onSelect: () => openShare(`mailto:?subject=${encodeURIComponent("Meu certificado - Smartleader")}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`) },
    { id: "whatsapp", label: "WhatsApp", icon: <IconWhatsApp />, onSelect: () => openShare(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`) },
    { id: "telegram", label: "Telegram", icon: <IconTelegram />, onSelect: () => openShare(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`) },
  ]

  const recs = previewActivity ? [] : getRecommendationsForContent(content.id)
  const recommenders = recs
    .flatMap((r) => r.recommenders)
    .filter((r, i, a) => a.findIndex((x) => x.id === r.id) === i)
    .map((r) => ({ id: r.id, name: portugueseName(r.name), role: r.role, initials: r.avatar }))

  const skills = [...new Set([...(content.genres ?? []), ...(content.tags ?? [])])]
  const competencies = `${skills.join(", ")}.\n\nCada competência é trabalhada em mais de um módulo: primeiro você entende o conceito na lição interativa, depois vê um exemplo na aula em vídeo e por fim testa o que aprendeu no quiz. Ao concluir o curso, essas competências passam a contar no seu histórico de desenvolvimento.`

  return (
    <>
      <CourseLearner
        key={content.id}
        course={course}
        mode="learner"
        onClose={onClose}
        favorite={{ isFavorite: isFavorite(content.id), onToggle: () => toggleFavorite(content.id) }}
        initialProgress={progressFromPercent(course, seedProgress)}
        extras={{
          rating: 4.5,
          /* Faixa própria · a do DS sempre desenha o "Ver mensagem", que saiu (01/12/2026). */
          banner: recs.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-secondary px-4 py-3">
              <div className="flex -space-x-2">
                {recommenders.slice(0, 3).map((person) => (
                  <Avatar key={person.id} size="sm" initials={person.initials} alt={person.name} ring />
                ))}
              </div>
              <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold text-foreground">
                <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                Indicado por {recommenders.slice(0, 2).map((person) => person.name.split(" ")[0]).join(", ")}
                {recommenders.length > 2 ? ` +${recommenders.length - 2}` : ""}
              </p>
              <Button
                variant={bannerThanked ? "secondary" : "primary"}
                size="sm"
                iconLeading={<Heart className="h-4 w-4" fill={bannerThanked ? "currentColor" : "none"} aria-hidden />}
                disabled={bannerThanked}
                onClick={() => {
                  confettiBurst()
                  setBannerThanked(true)
                }}
              >
                {bannerThanked ? "Agradecido!" : "Agradecer"}
              </Button>
            </div>
          ) : undefined,
          competencies: skills.length > 0 ? competencies : undefined,
          comments: (
            <CommentsSection
              comments={comments}
              commentText={commentText}
              onCommentTextChange={setCommentText}
              onSend={handleSendComment}
              onLike={handleLikeComment}
            />
          ),
          /* Curso em andamento mostra o certificado só como visualização · as
             ações entram quando o progresso fecha em 100%. */
          certificate: (completed: boolean) => (
            <div>
              <h2 className="text-foreground font-bold text-lg">Certificado</h2>
              {/* 8px do título ao subtítulo e 16px do subtítulo à imagem · pedido da Mariana (01/12/2026). */}
              <p className="text-muted-foreground text-sm mt-2">
                {completed
                  ? "Seu certificado está disponível para download e compartilhamento."
                  : "Este é o certificado que você recebe ao concluir o curso."}
              </p>
              <div className="mt-4">
                <CertificatePreview recipientName={recipientName} programName={content.title} dateLabel={certificateDate} signatory={signatory} />
              </div>
              <div className="mt-6">
                {completed ? (
                  <CertificateActionsBar onDownload={() => window.print()} shareActions={shareActions} onRecommend={previewActivity ? undefined : () => setRecommendOpen(true)} />
                ) : (
                  <p className="flex items-center gap-2 rounded-xl border border-border bg-secondary px-4 py-3 text-sm text-muted-foreground" role="status">
                    <Lock className="size-4 shrink-0" aria-hidden />
                    Quando você completar o curso, poderá baixar seu certificado aqui ou na aba "Meus certificados" no catálogo de cursos.
                  </p>
                )}
              </div>
            </div>
          ),
          forum: (
            <div className="space-y-6">
              {MOCK_FORUM_TOPICS.map((topic) => (
                <ForumTopicCard key={topic.id} topic={topic} />
              ))}
            </div>
          ),
        }}
      />
      <RecommendModal open={recommendOpen} onClose={() => setRecommendOpen(false)} contentTitle={content.title} />
    </>
  )
}
