
import React, { useState, useCallback, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import {
  Pencil,
  BookOpen,
  Users,
  ChevronLeft,
  ChevronRight,
  Camera,
  Search,
  Sparkles,
  Play,
  Clock,
  Map as MapIcon,
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  GripVertical,
  Sun,
  X,
  Trash2,
  Trophy,
  Shield,
  ImagePlus,
  Plus,
} from "lucide-react"
import { AcademyShowcase, PromoSection, TrailCard } from "@smartleader/ui"
import type { AcademyShowcaseItem } from "@smartleader/ui"
import { dispatchOpenSearchModal, OPEN_VIDEO_CONTENT_EVENT } from "@/lib/search-modal-events"
import {
  academies,
  academyCategories,
  getAcademiesByCategory,
  alifeCategories,
  getAlifeAcademiesByCategory,
  amCategories,
  getAmAcademiesByCategory,
  milkymooCategories,
  getMilkymooAcademiesByCategory,
  thyssenCategories,
  getThyssenAcademiesByCategory,
  applyCompanyThumbnailsToMap,
} from "@/lib/academy-data"
import type { Academy, Company } from "@/lib/academy-data"
import { RecommendationsRow } from "@/components/recommendations-row"
import { recommendations } from "@/lib/recommendations-data"
import { TrailDetailView } from "@/components/trail-detail-view"
import { VideoDetailModal } from "@/components/video-detail-modal"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { UniversityHeroSection } from "@/components/university-hero-section"
import { EditableText, EditableTextProvider, useEditableText } from "@/components/editable-text-context"
import { EditableImageProvider, useEditableImage } from "@/components/editable-image-context"
import { IconPicker, renderLucideIcon } from "@/components/studio/icon-picker"
import {
  EditableSection,
  EditableSectionProvider,
} from "@/components/editable-section-context"
import { getAllProgress } from "@/lib/course-progress"
import { learningTrails, videoContents, trendingContents, extraContents } from "@/lib/content-data"
import type { LearningTrail, VideoContent } from "@/lib/content-data"
import { AlertCenter } from "@/components/alert-center"
import { LANDING_SECTIONS } from "@/lib/studio/landing-sections"

// ─── Customizer constants ─────────────────────────────────────────────────────
const PALETTE_COLORS = [
  // warm
  "0 80% 60%",   "14 88% 55%",  "24 90% 55%",  "38 92% 50%",  "84 72% 42%",
  // greens
  "142 70% 42%", "158 80% 38%", "172 68% 38%", "192 78% 42%", "202 85% 48%",
  // blues/purples
  "217 88% 58%", "231 80% 60%", "250 84% 64%", "265 78% 58%", "288 78% 58%",
  // pinks/grays
  "315 74% 57%", "340 76% 50%", "210 18% 38%", "220 9% 50%",  "240 4% 30%",
  // neutrals
  "20 8% 35%",   "210 6% 42%",  "200 8% 50%",  "195 10% 60%", "185 10% 22%",
]
const FONT_OPTIONS = [
  { label: "Inter",             value: "Inter" },
  { label: "Geist",             value: "Geist" },
  { label: "Roboto",            value: "Roboto" },
  { label: "Open Sans",         value: "Open Sans" },
  { label: "Lato",              value: "Lato" },
  { label: "Montserrat",        value: "Montserrat" },
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans" },
  { label: "DM Sans",           value: "DM Sans" },
]

// ─── Featured content for top hero carousel ───────────────────────────────────
// `academySlug` liga o card à academia interna (mesmo comportamento do "Feita para você")
const FEATURED_CONTENT = [
  { id: "fc1", category: "LIDERANÇA",   duration: "45 MIN",   title: "Liderando Times de Alta Performance", author: "Carlos Mendes",   image: "/images/academy-lideranca.jpg",         badge: "Novo",    video: "/videos/lideranca.mp4",   academySlug: "lideranca"       },
  { id: "fc2", category: "VENDAS",      duration: "30 MIN",   title: "Negociação Consultiva na Prática",    author: "Ana Paula Costa", image: "/images/academy-vendas.jpg",            badge: "Em alta", video: "/videos/vendas.mp4",      academySlug: "vendedores"      },
  { id: "fc3", category: "TECNOLOGIA",  duration: "1H 20MIN", title: "IA Aplicada aos Negócios",            author: "Pedro Alves",     image: "/images/academy-tech.jpg",              badge: null,      video: "/videos/tecnologia.mp4",  academySlug: "tecnologia"      },
  { id: "fc4", category: "PESSOAS",     duration: "25 MIN",   title: "Diversidade que Transforma Equipes",  author: "Mariana Silva",   image: "/images/academy-diversidade.jpg",       badge: null,      video: "/videos/pessoas.mp4",     academySlug: "recursos-humanos"},
  { id: "fc5", category: "FINANÇAS",    duration: "55 MIN",   title: "Gestão Financeira para Líderes",      author: "Roberto Lima",    image: "/images/academy-gestao-financeira.jpg", badge: null,      video: "/videos/financas.mp4",    academySlug: "financas"        },
  { id: "fc6", category: "BEM-ESTAR",   duration: "20 MIN",   title: "Mindfulness no Ambiente de Trabalho", author: "Julia Ferreira",  image: "/images/course-mindfulness.jpg",        badge: null,      video: "/videos/bemestar.mp4",    academySlug: "saude-bem-estar" },
  { id: "fc7", category: "COMUNICAÇÃO", duration: "35 MIN",   title: "Comunicação que Engaja e Inspira",    author: "Fernanda Rocha",  image: "/images/academy-comunicacao.jpg",       badge: null,      video: "/videos/comunicacao.mp4", academySlug: "comunicacao"     },
]

// ─── Map trail id → video file ────────────────────────────────────────────────
const TRAIL_VIDEOS: Record<string, string> = {
  tr1: "/videos/lideranca.mp4",
  tr2: "/videos/tecnologia.mp4",
  tr3: "/videos/pessoas.mp4",
  tr4: "/videos/comunicacao.mp4",
  tr5: "/videos/bemestar.mp4",
}

// ─── Featured trail carousel (5 trails, auto-play, dot indicators) ───────────
export function FeaturedTrailCard({
  trail,
  onSelect,
  studioEditMode = false,
  controlledTrailIds,
  onTrailIdsChange,
}: {
  trail: LearningTrail
  onSelect: (t: LearningTrail) => void
  /** Quando true, ativa a UI de edição: editar slides + adicionar/remover. */
  studioEditMode?: boolean
  /** Lista de IDs de trilhas a exibir como slides. Default: 5 primeiras de `learningTrails`. */
  controlledTrailIds?: string[]
  /** Handler chamado ao adicionar/remover slides do carrossel. */
  onTrailIdsChange?: (next: string[]) => void
}) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [fading, setFading] = useState(false)
  const [autoKey, setAutoKey] = useState(0)
  const [pickerOpen, setPickerOpen] = useState(false)

  // Resolve trails a partir dos IDs controlados, ou usa as 5 primeiras
  const trails = useMemo(() => {
    const trailById = new Map(learningTrails.map((t) => [t.id, t]))
    if (controlledTrailIds && controlledTrailIds.length > 0) {
      const list = controlledTrailIds
        .map((id) => trailById.get(id))
        .filter((t): t is LearningTrail => Boolean(t))
      // Garante pelo menos 1 slide, evitando estado vazio sem affordance
      if (list.length > 0) return list
    }
    return learningTrails.slice(0, 5)
  }, [controlledTrailIds])

  // Pool de trilhas disponíveis para adicionar (não exibidas no momento)
  const availableTrails = useMemo(() => {
    const visible = new Set(trails.map((t) => t.id))
    return learningTrails.filter((t) => !visible.has(t.id))
  }, [trails])

  // Mantém activeIdx dentro dos bounds quando trails mudar (ex.: após remover)
  useEffect(() => {
    if (activeIdx >= trails.length) setActiveIdx(Math.max(0, trails.length - 1))
  }, [activeIdx, trails.length])

  const current = trails[Math.min(activeIdx, trails.length - 1)] ?? trail

  const goTo = useCallback((idx: number) => {
    setFading(true)
    setAutoKey((k) => k + 1)
    setTimeout(() => {
      setActiveIdx(idx)
      setFading(false)
    }, 200)
  }, [])

  // Auto-rotate: pausa em studio edit mode pra não atrapalhar a edição
  useEffect(() => {
    if (studioEditMode || trails.length <= 1) return
    const t = setInterval(() => {
      setFading(true)
      setTimeout(() => {
        setActiveIdx((i) => (i + 1) % trails.length)
        setFading(false)
      }, 200)
    }, 5000)
    return () => clearInterval(t)
  }, [autoKey, trails.length, studioEditMode])

  function removeCurrent() {
    if (!onTrailIdsChange) return
    const currentIds = trails.map((t) => t.id)
    const next = currentIds.filter((id) => id !== current.id)
    if (next.length === 0) return // nunca deixa vazio
    onTrailIdsChange(next)
  }

  function addTrail(id: string) {
    if (!onTrailIdsChange) return
    const currentIds = trails.map((t) => t.id)
    onTrailIdsChange([...currentIds, id])
    setPickerOpen(false)
    // Foca no slide recém-adicionado
    setTimeout(() => goTo(currentIds.length), 50)
  }

  // Image override por trilha (persiste em controlledContentImageOverrides)
  const imageKey = `featured-trail.${current.id}.thumbnail`
  const { url: thumbUrl } = useEditableImage(imageKey, current.thumbnail)
  const isThumbDataUrl = typeof thumbUrl === "string" && thumbUrl.startsWith("data:")

  return (
    <div
      onClick={() => !studioEditMode && onSelect(current)}
      className={`group relative rounded-2xl overflow-hidden mb-6 ${
        studioEditMode ? "cursor-default" : "cursor-pointer"
      }`}
    >
      <div className="relative aspect-[16/9] md:aspect-[21/9]">
        <Image
          key={thumbUrl}
          src={thumbUrl}
          alt={current.title}
          fill
          unoptimized={isThumbDataUrl}
          priority
          className={`object-cover scale-105 group-hover:scale-[1.02] transition-all duration-500 ${fading ? "opacity-0" : "opacity-100"}`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />

        {/* Botão remover slide (top-right) */}
        {studioEditMode && onTrailIdsChange && trails.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              removeCurrent()
            }}
            className="absolute top-4 right-4 z-30 inline-flex items-center justify-center h-9 w-9 rounded-xl bg-black/70 text-white border border-white/20 hover:bg-red-600 hover:border-red-400 backdrop-blur-md shadow-xl transition-colors"
            title={`Remover slide "${current.title}"`}
            aria-label={`Remover slide "${current.title}"`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        <div className="absolute top-4 left-4 flex items-center gap-2">
          <EditableText
            textKey="featured-trail.badge"
            defaultValue="Destaque"
            className="text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-2.5 py-1 rounded-full"
          />
          <EditableText
            textKey={`featured-trail.${current.id}.level`}
            defaultValue={current.level}
            className="text-[10px] font-medium uppercase tracking-wider bg-white/15 backdrop-blur-sm text-white px-2.5 py-1 rounded-full"
          />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {current.tags.map((tag, i) => (
              <EditableText
                key={`${current.id}-tag-${i}`}
                textKey={`featured-trail.${current.id}.tag.${i}`}
                defaultValue={tag}
                className="text-[10px] font-medium text-white/70 bg-white/10 backdrop-blur-sm rounded-full px-2.5 py-0.5"
              />
            ))}
          </div>
          <EditableText
            textKey={`featured-trail.${current.id}.title`}
            defaultValue={current.title}
            as="h2"
            className={`block w-full max-w-2xl text-white font-extrabold text-2xl md:text-3xl mb-2 text-balance transition-opacity duration-200 ${fading ? "opacity-0" : "opacity-100"}`}
          />
          <EditableText
            textKey={`featured-trail.${current.id}.description`}
            defaultValue={current.description}
            as="p"
            multiline
            className="block w-full max-w-xl text-white/70 text-sm md:text-base mb-4 leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-4 text-xs text-white/60">
              <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" />{current.courses} conteúdos</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{current.duration}</span>
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{current.enrolled.toLocaleString("pt-BR")} inscritos</span>
            </div>
            <button type="button"
              onClick={(e) => { e.stopPropagation(); if (!studioEditMode) onSelect(current) }}
              className="flex items-center gap-2 text-sm font-semibold bg-primary text-primary-foreground rounded-full px-5 py-2 hover:bg-primary/90 transition-colors">
              <Play className="h-4 w-4 fill-current" />
              <EditableText
                textKey={`featured-trail.${current.id}.cta`}
                defaultValue={(current.progress ?? 0) > 0 ? "Continuar trilha" : "Iniciar trilha"}
              />
            </button>
          </div>
          {(current.progress ?? 0) > 0 && (
            <div className="mt-4 max-w-xs">
              <div className="flex items-center justify-between text-[10px] text-white/50 mb-1">
                <span>{current.progress}% concluído</span>
                <span>{current.courses} conteúdos</span>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${current.progress}%` }} />
              </div>
            </div>
          )}

          {/* Dot indicators + botão adicionar */}
          <div className="relative z-20 flex items-center gap-2 mt-5" onClick={(e) => e.stopPropagation()}>
            {trails.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir para slide ${i + 1}`}
                aria-current={i === activeIdx ? "true" : undefined}
                title={`Slide ${i + 1}`}
                className={
                  studioEditMode
                    ? `inline-flex items-center justify-center rounded-full text-[10px] font-semibold transition-all duration-300 border ${
                        i === activeIdx
                          ? "h-6 w-6 bg-primary text-primary-foreground border-primary"
                          : "h-6 w-6 bg-black/50 text-white/80 border-white/30 hover:bg-black/70 hover:border-white/60"
                      }`
                    : `rounded-full transition-all duration-300 ${
                        i === activeIdx
                          ? "w-6 h-2 bg-primary"
                          : "w-2 h-2 bg-white/30 hover:bg-white/60"
                      }`
                }
              >
                {studioEditMode ? i + 1 : null}
              </button>
            ))}
            {studioEditMode && onTrailIdsChange && availableTrails.length > 0 && (
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                className="ml-2 inline-flex items-center justify-center h-7 w-7 rounded-full bg-violet-500/80 hover:bg-violet-500 text-white border border-white/20 backdrop-blur-md shadow-xl transition-colors"
                title="Adicionar slide"
                aria-label="Adicionar slide"
                aria-haspopup="menu"
                aria-expanded={pickerOpen}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}

            {pickerOpen && (
              <div
                role="menu"
                className="absolute bottom-10 left-0 z-40 w-72 rounded-xl border border-white/15 bg-[#161620] shadow-2xl overflow-hidden"
              >
                <div className="px-3 py-2 border-b border-white/10">
                  <p className="text-xs font-semibold text-white">Adicionar slide</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    {availableTrails.length} trilha
                    {availableTrails.length === 1 ? "" : "s"} disponíve
                    {availableTrails.length === 1 ? "l" : "is"}
                  </p>
                </div>
                <ul className="max-h-[60vh] overflow-y-auto py-1">
                  {availableTrails.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => addTrail(t.id)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-white/5 transition-colors"
                      >
                        <div className="relative h-8 w-12 rounded-md overflow-hidden border border-white/10 shrink-0 bg-muted">
                          <Image
                            src={t.thumbnail}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate">{t.title}</p>
                          <p className="text-[10px] text-gray-400 truncate">{t.level} · {t.duration}</p>
                        </div>
                        <Plus className="h-3.5 w-3.5 text-violet-300 shrink-0" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Tall academy card — portrait, full-cover (padrão desta página) ───────────
/**
 * Tags do card: persistidas como JSON string em
 * `controlledTextOverrides[\`academy.${id}.tags\`]`. Faz parse/stringify
 * para evitar adicionar um novo tipo de override no studio. Em caso de
 * JSON inválido, cai pra `academy.tags` original.
 */
function parseTagsOverride(raw: string, fallback: string[]): string[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.every((t) => typeof t === "string")) {
      return parsed
    }
  } catch {
    // ignore
  }
  return fallback
}

function TallAcademyCard({
  academy, index, isEditMode, isDragging,
  onDragStart, onDragOver, onDragEnd, onClick, priorityImage, progress = 0,
  isMandatory: isMandatoryProp, onRemove,
}: {
  academy: Academy; index: number; isEditMode: boolean; isDragging: boolean
  onDragStart: (i: number) => void
  onDragOver: (e: React.DragEvent, i: number) => void
  onDragEnd: () => void
  onClick: (a: Academy) => void
  priorityImage?: boolean; progress?: number
  /** Quando definido, sobrescreve `academy.isMandatory`. */
  isMandatory?: boolean
  /** Em edit mode, callback para remover o card da linha. */
  onRemove?: (a: Academy) => void
}) {
  const isCompleted = progress >= 100
  const showMandatory = isMandatoryProp ?? academy.isMandatory ?? false

  // Map academy.category id to a readable short label
  const categoryLabel = (academy.category ?? "").replace("lideranca-gestao", "Liderança")
    .replace("comercial", "Comercial").replace("tech-inovacao", "Tecnologia")
    .replace("pessoas-cultura", "Pessoas").replace("operacoes", "Operações")
    .replace("recomendada", "Para você").replace("continue", "Em andamento")
    .replace("obrigatorio-home", "Obrigatório")
    .replace(/-/g, " ").toUpperCase()

  // Foto editável: usa o override de imagens já existente
  // (`controlledContentImageOverrides`) com chave dedicada por academia.
  const thumbKey = `academy.${academy.id}.thumbnail`
  const defaultThumb = academy.thumbnail || "/placeholder.svg"
  const { url: thumbUrl, setUrl: setThumbUrl } = useEditableImage(thumbKey, defaultThumb)
  const isThumbDataUrl = typeof thumbUrl === "string" && thumbUrl.startsWith("data:")
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleThumbUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) {
      e.target.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = () => setThumbUrl(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  // Tags editáveis: persistidas como JSON em controlledTextOverrides para
  // evitar criar um novo tipo de override (mais simples). Em modo
  // read-only sem overrides, usa `academy.tags` direto.
  const tagsKey = `academy.${academy.id}.tags`
  const defaultTagsJson = JSON.stringify(academy.tags ?? [])
  const { value: tagsRaw, setValue: setTagsRaw } = useEditableText(tagsKey, defaultTagsJson)
  const tags = useMemo(() => parseTagsOverride(tagsRaw, academy.tags ?? []), [tagsRaw, academy.tags])

  const updateTag = (i: number, next: string) => {
    const arr = [...tags]
    arr[i] = next
    setTagsRaw(JSON.stringify(arr))
  }
  const removeTag = (i: number) => {
    const arr = tags.filter((_, idx) => idx !== i)
    setTagsRaw(JSON.stringify(arr))
  }
  const addTag = () => {
    setTagsRaw(JSON.stringify([...tags, "nova tag"]))
  }

  const handleCardClick = () => {
    if (!isEditMode) onClick(academy)
  }

  return (
    <div
      draggable={isEditMode}
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer snap-start transition-all duration-300 hover:scale-[1.03] hover:z-10
        ${isDragging ? "opacity-40 scale-95" : ""}
        ${isEditMode ? "ring-2 ring-dashed ring-primary/40 hover:ring-primary" : ""}`}
      style={{ aspectRatio: "2/3.9" }}
    >
      {/* Botão de remover (apenas em edit mode) */}
      {isEditMode && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove(academy)
          }}
          className="absolute top-2 right-2 z-30 inline-flex items-center justify-center h-8 w-8 rounded-xl bg-black/70 text-white border border-white/20 hover:bg-red-600 hover:border-red-400 backdrop-blur-md shadow-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
          title={`Remover ${academy.name} desta linha`}
          aria-label={`Remover ${academy.name} desta linha`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
      <div
        role={isEditMode ? undefined : "button"}
        tabIndex={isEditMode ? -1 : 0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (isEditMode) return
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onClick(academy)
          }
        }}
        className={`flex flex-col flex-1 min-h-0 w-full h-full text-left ${isEditMode ? "cursor-default" : "cursor-pointer"}`}
      >
        {/* Hero — imagem + título/subtítulo */}
        <div className="relative flex-1 min-h-[52%] w-full overflow-hidden">
          <Image
            key={thumbUrl}
            src={thumbUrl || "/placeholder.svg"}
            alt={academy.name}
            fill
            sizes="(max-width: 640px) 68vw, 314px"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            priority={priorityImage}
            loading={priorityImage ? "eager" : "lazy"}
            unoptimized={isThumbDataUrl}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/10 pointer-events-none" />

          {/* Badges: obrigatório à esquerda (evita área central da capa); concluído à direita — contraste AA */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10 pointer-events-none">
            <div className="min-w-0 max-w-[55%] flex items-start">
              {showMandatory && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/95 bg-zinc-950/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-300 shadow-md ring-1 ring-amber-400/40"
                  aria-label="Conteúdo obrigatório"
                >
                  <Shield className="h-3 w-3 shrink-0 text-amber-400" aria-hidden />
                  Obrigatório
                </span>
              )}
            </div>
            <div className="flex flex-shrink-0 items-start">
              {isCompleted && (
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold leading-none text-white shadow-md ring-1 ring-emerald-400/50">
                  <CheckCircle className="h-3 w-3 shrink-0" aria-hidden />
                  Concluído
                </span>
              )}
            </div>
          </div>

          {isEditMode && (
            <div
              className="absolute top-2 left-2 z-20 flex items-center justify-center h-8 w-8 rounded-xl bg-black/60 backdrop-blur-sm border border-white/20 cursor-grab active:cursor-grabbing"
              title="Arraste para reordenar"
              aria-label="Arraste para reordenar"
            >
              <GripVertical className="h-4 w-4 text-white" />
            </div>
          )}

          {/* Overlay clicável "Trocar foto" — só em modo edit. Cobre só a
              metade superior pra não conflitar com os inputs de
              título/descrição/tags abaixo. */}
          {isEditMode && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                fileInputRef.current?.click()
              }}
              className="group/img absolute inset-x-0 top-0 z-20 h-[45%] w-full cursor-pointer focus:outline-none"
              aria-label="Trocar foto da academia"
              title="Clique para trocar a foto"
            >
              <span className="absolute inset-0 bg-violet-500/0 group-hover/img:bg-violet-500/15 transition-colors pointer-events-none" />
              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/img:opacity-100 transition-opacity pointer-events-none">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md text-white text-xs font-medium border border-white/30 shadow-2xl">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Trocar foto
                </span>
              </span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleThumbUpload}
            className="hidden"
          />

          <div className="absolute bottom-0 left-0 right-0 p-3.5 z-10">
            {/* `!border-white/40` força a borda tracejada do EditableText a
                sobrescrever o default `border-foreground/20` (que pode ser
                invisível sobre o gradiente escuro do card em light-mode). */}
            <EditableText
              textKey={`academy.${academy.id}.name`}
              defaultValue={academy.name}
              as="h3"
              className="text-white font-bold text-base leading-snug mb-1 line-clamp-2 w-full !border-white/40 hover:!border-white/70 focus:!border-white"
            />
            <EditableText
              textKey={`academy.${academy.id}.shortDescription`}
              defaultValue={academy.shortDescription}
              as="p"
              multiline
              className="text-white/70 text-sm leading-relaxed mb-2 line-clamp-2 w-full !border-white/40 hover:!border-white/70 focus:!border-white"
            />
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-xs font-bold tracking-widest text-white/90 bg-black/50 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 leading-none">
                {categoryLabel}
              </span>
              <span className="text-xs font-semibold text-white bg-white/25 backdrop-blur-sm border border-white/40 rounded-full px-3 py-1 leading-none">
                Academia
              </span>
            </div>
            {/* Tags editáveis */}
            {(tags.length > 0 || isEditMode) && (
              <div className="flex items-center gap-1.5 flex-wrap mb-2">
                {tags.map((tag, i) => (
                  <span
                    key={i}
                    className={`group/tag relative inline-flex items-center gap-1 text-[11px] font-medium text-white/95 bg-violet-500/30 backdrop-blur-sm border border-violet-300/40 rounded-full px-2.5 py-0.5 leading-none ${isEditMode ? "pr-1.5" : ""}`}
                  >
                    {isEditMode ? (
                      <input
                        type="text"
                        value={tag}
                        onChange={(e) => updateTag(i, e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-transparent outline-none border-b border-dashed border-white/30 focus:border-white min-w-[40px] w-auto text-[11px] font-medium text-white"
                        style={{ width: `${Math.max(tag.length, 4)}ch` }}
                        aria-label={`Editar tag ${i + 1}`}
                      />
                    ) : (
                      tag
                    )}
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeTag(i)
                        }}
                        className="opacity-0 group-hover/tag:opacity-100 transition-opacity inline-flex items-center justify-center h-3.5 w-3.5 rounded-full bg-black/50 hover:bg-black/80 text-white"
                        aria-label={`Remover tag ${tag}`}
                        title="Remover tag"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </span>
                ))}
                {isEditMode && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      addTag()
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/20 border border-dashed border-white/40 hover:border-white/70 rounded-full px-2 py-0.5 leading-none transition-colors"
                    aria-label="Adicionar tag"
                    title="Adicionar tag"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    tag
                  </button>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 overflow-hidden h-8">
              <div className="flex items-center gap-2 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out">
                <span className="text-white text-[12px] font-semibold whitespace-nowrap">Entrar nessa academia</span>
                <ArrowRight className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* Anexo inferior — cursos / horas / pessoas */}
        <div className="relative z-10 shrink-0 px-3 py-2.5 bg-card/95 border-t border-border/50 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-muted-foreground text-xs">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 shrink-0 opacity-80" />
              {academy.courseCount} cursos
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 shrink-0 opacity-80" />
              {academy.totalHours}h
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 shrink-0 opacity-80" />
              {academy.enrolledCount.toLocaleString("pt-BR")}
            </span>
          </div>
        </div>
      </div>

    </div>
  )
}

// ─── Scroll row hook ───────────────────────────────────────────────────────────
function useScrollRow() {
  const ref = useRef<HTMLDivElement>(null)
  const [canLeft,  setCanLeft]  = useState(false)
  const [canRight, setCanRight] = useState(false)

  const check = useCallback(() => {
    const el = ref.current
    if (!el) return
    setCanLeft(el.scrollLeft > 4)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4)
  }, [])

  useEffect(() => {
    check()
    const el = ref.current
    if (!el) return
    el.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => { el.removeEventListener("scroll", check); window.removeEventListener("resize", check) }
  }, [check])

  const scroll = (dir: "left" | "right") =>
    ref.current?.scrollBy({ left: dir === "left" ? -360 : 360, behavior: "smooth" })

  return { ref, canLeft, canRight, scroll }
}

// ─── CategoryRow ──────────────────────────────────────────────────────────────
export function CategoryRow({
  categoryId, title, description, onSelect, isEditMode, dragState,
  onDragStart, onDragOver, onDragEnd, orderedMap, setOrderedMap,
  onTitleChange, onDescriptionChange, isFirstRow = false, progressMap,
  availablePool,
}: {
  categoryId: string; title: string; description: string
  onSelect: (a: Academy) => void; isEditMode: boolean
  dragState: { index: number; catId: string } | null
  onDragStart: (index: number, catId: string) => void
  onDragOver: (e: React.DragEvent, index: number, catId: string) => void
  onDragEnd: () => void
  orderedMap: Record<string, Academy[]>
  setOrderedMap: React.Dispatch<React.SetStateAction<Record<string, Academy[]>>>
  onTitleChange: (catId: string, value: string) => void
  onDescriptionChange: (catId: string, value: string) => void
  isFirstRow?: boolean; progressMap?: Record<string, number>
  /**
   * Pool completo de academias candidatas a serem adicionadas na linha.
   * Quando ausente, deduz a partir das academias da mesma `category` que
   * ainda não estão na linha.
   */
  availablePool?: Academy[]
}) {
  const { ref: scrollRef, canLeft, canRight, scroll } = useScrollRow()
  const items = orderedMap[categoryId] ?? []

  // Pool de academias adicionáveis: todas que ainda não estão na linha
  const available = useMemo(() => {
    const pool = availablePool ?? academies
    const inRow = new Set(items.map((a) => a.id))
    return pool.filter((a) => !inRow.has(a.id))
  }, [availablePool, items])

  function removeAcademy(toRemove: Academy) {
    setOrderedMap((prev) => ({
      ...prev,
      [categoryId]: (prev[categoryId] ?? []).filter((a) => a.id !== toRemove.id),
    }))
  }

  function addAcademy(toAdd: Academy) {
    setOrderedMap((prev) => ({
      ...prev,
      [categoryId]: [...(prev[categoryId] ?? []), toAdd],
    }))
  }

  // Em runtime (sem edit mode), linha vazia some. Em edit mode, mostramos
  // pelo menos a opção de adicionar para o admin reativar a linha.
  if (items.length === 0 && !isEditMode) return null

  return (
    <section className="mb-8">
      <div className="flex items-end justify-between mb-3">
        <div className="flex-1 min-w-0">
          {isEditMode ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <Pencil className="h-3 w-3 text-primary flex-shrink-0" />
                <input type="text" value={title} onChange={(e) => onTitleChange(categoryId, e.target.value)}
                  className="text-foreground text-lg font-bold bg-transparent border-b border-primary/50 focus:border-primary outline-none w-full py-0.5 transition-colors"
                  aria-label={`Editar titulo da categoria ${title}`} />
              </div>
              <div className="flex items-center gap-2 pl-5">
                <input type="text" value={description} onChange={(e) => onDescriptionChange(categoryId, e.target.value)}
                  className="text-muted-foreground text-xs bg-transparent border-b border-muted-foreground/30 focus:border-primary/50 outline-none w-full py-0.5 transition-colors"
                  aria-label={`Editar descricao da categoria ${title}`} />
              </div>
            </div>
          ) : (
            <>
              <h2 className="text-foreground text-lg font-bold">{title}</h2>
              <p className="text-muted-foreground text-xs">{description}</p>
            </>
          )}
        </div>
      </div>

      <div className="relative group/row">
        {canLeft && (
          <button type="button" onClick={() => scroll("left")}
            className="absolute -left-4 top-0 bottom-10 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to right, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}>
            <ChevronLeft className="h-6 w-6 text-foreground" />
          </button>
        )}
        <div ref={scrollRef}
          className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0">
          {items.map((academy, index) => (
            <div key={academy.id} className="flex-shrink-0 w-[68vw] sm:w-[290px] md:w-[314px] snap-start">
              <TallAcademyCard
                academy={academy} index={index} isEditMode={isEditMode}
                isDragging={dragState?.catId === categoryId && dragState?.index === index}
                onDragStart={(i) => onDragStart(i, categoryId)}
                onDragOver={(e, i) => onDragOver(e, i, categoryId)}
                onDragEnd={onDragEnd} onClick={onSelect}
                priorityImage={isFirstRow && index < 4}
                progress={progressMap?.[academy.id] ?? 0}
                onRemove={isEditMode ? removeAcademy : undefined} />
            </div>
          ))}
          {isEditMode && available.length > 0 && (
            <div className="flex-shrink-0 w-[68vw] sm:w-[290px] md:w-[314px] snap-start">
              <AddAcademyTile available={available} onAdd={addAcademy} />
            </div>
          )}
        </div>
        {canRight && (
          <button type="button" onClick={() => scroll("right")}
            className="absolute -right-4 top-0 bottom-10 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to left, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}>
            <ChevronRight className="h-6 w-6 text-foreground" />
          </button>
        )}
      </div>
    </section>
  )
}

// ─── AddAcademyTile — tile de "+ Adicionar" no fim de uma CategoryRow ─────────
function AddAcademyTile({
  available,
  onAdd,
}: {
  available: Academy[]
  onAdd: (a: Academy) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  // Fecha ao clicar fora
  useEffect(() => {
    if (!open) return
    function onDocClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [open])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return available
    return available.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.shortDescription.toLowerCase().includes(q),
    )
  }, [available, search])

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col flex-shrink-0 rounded-2xl overflow-visible cursor-pointer transition-all duration-300"
      style={{ aspectRatio: "2/3.9" }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col items-center justify-center w-full h-full rounded-2xl border-2 border-dashed border-violet-400/50 hover:border-violet-400 bg-violet-500/5 hover:bg-violet-500/10 text-violet-300 hover:text-violet-200 transition-colors gap-2"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-violet-500/15 border border-violet-400/40">
          <Plus className="h-6 w-6" />
        </div>
        <span className="text-sm font-semibold">Adicionar academia</span>
        <span className="text-[11px] text-violet-300/70">
          {available.length} disponíve{available.length === 1 ? "l" : "is"}
        </span>
      </button>

      {open && (
        <div
          className="absolute top-2 left-2 right-2 z-40 rounded-xl border border-border bg-card shadow-2xl overflow-hidden"
          role="menu"
        >
          <div className="p-2 border-b border-border">
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar academia..."
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-violet-400/60"
            />
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                Nenhuma academia encontrada.
              </p>
            ) : (
              <ul className="py-1">
                {filtered.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onAdd(a)
                        setOpen(false)
                        setSearch("")
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative h-8 w-8 rounded-md overflow-hidden border border-border shrink-0 bg-muted">
                        <Image
                          src={a.thumbnail || "/placeholder.svg"}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">
                          {a.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {a.shortDescription}
                        </p>
                      </div>
                      <Plus className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Tall featured card — com preview de vídeo no hover ───────────────────────
function TallFeaturedCard({
  item, priority = false, onClick, coverFlow = false,
}: {
  item: typeof FEATURED_CONTENT[number]
  priority?: boolean
  onClick?: () => void
  coverFlow?: boolean
}) {
  const [hovered, setHovered] = useState(false)
  const [videoReady, setVideoReady] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleMouseEnter = useCallback(() => {
    setHovered(true)
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {})
    }
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHovered(false)
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
    setVideoReady(false)
  }, [])

  return (
    <div
      className={`group relative flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer transition-transform duration-300 shadow-xl ${coverFlow ? "w-full h-full" : "w-[72vw] sm:w-[288px] md:w-[320px] h-full snap-start hover:scale-[1.03] hover:z-10"}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      {/* Static image — fades out when video is ready */}
      <Image
        src={item.image || "/placeholder.svg"}
        alt={item.title}
        fill
        sizes="(max-width: 640px) 72vw, 320px"
        className={`object-cover transition-opacity duration-500 ${hovered && videoReady ? "opacity-0" : "opacity-100"}`}
        priority={priority}
      />

      {/* Video preview — carrega lazy, só toca no hover */}
      {item.video && (
        <video
          ref={videoRef}
          src={item.video}
          loop
          muted
          playsInline
          preload="none"
          onCanPlay={() => setVideoReady(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${hovered && videoReady ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/10 pointer-events-none" />

      {/* Top badges */}
      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
        <span className="text-[10px] font-bold tracking-widest text-white/90 bg-black/40 backdrop-blur-sm border border-white/15 rounded-full px-2.5 py-1 leading-none">
          {item.category}
        </span>
        {item.badge && (
          <span className="text-[10px] font-bold text-white bg-primary rounded-full px-2.5 py-1 leading-none flex-shrink-0">
            {item.badge}
          </span>
        )}
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Clock className="h-3 w-3 text-white/60" />
          <span className="text-[11px] text-white/60 font-medium">{item.duration}</span>
        </div>
        <h3 className="text-white font-bold text-sm leading-snug mb-1 line-clamp-2">{item.title}</h3>
        <p className="text-white/50 text-[11px] mb-3 truncate">{item.author}</p>

        {/* Hover CTA — "Entrar na Academia" */}
        <div className="flex items-center gap-2 overflow-hidden h-8">
          <div className="flex items-center gap-2 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            <span className="text-white text-[12px] font-semibold whitespace-nowrap">Entrar na Academia</span>
            <ArrowRight className="h-3.5 w-3.5 text-primary flex-shrink-0" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Academy Showcase Section ────────────────────────────────────────────────
const SHOWCASE_ITEMS = [
  {
    id: "lideranca",
    sidebarLabel: "Liderança",
    academyLabel: "ACADEMIA DE LIDERANÇA",
    name: "Liderança Estratégica",
    role: "Gestão e Alta Performance",
    image: "/images/academy-lideranca.jpg",
    tasks: ["Tomada de decisão estratégica", "Gestão de equipes de alta performance", "Comunicação executiva e influência"],
    stats: [
      { value: "12",   label: "conteúdos" },
      { value: "48h",  label: "carga horária" },
      { value: "2.3K", label: "inscritos ativos" },
    ],
    slug: "lideranca",
  },
  {
    id: "vendas",
    sidebarLabel: "Vendas",
    academyLabel: "ACADEMIA DE VENDAS",
    name: "Vendas Consultivas",
    role: "Prospecção e Fechamento",
    image: "/images/academy-vendas.jpg",
    tasks: ["Negociação e venda consultiva", "Prospecção e qualificação de leads", "Fechamento e gestão de pós-venda"],
    stats: [
      { value: "15",   label: "conteúdos" },
      { value: "60h",  label: "carga horária" },
      { value: "5.1K", label: "inscritos ativos" },
    ],
    slug: "vendedores",
  },
  {
    id: "tecnologia",
    sidebarLabel: "Tecnologia",
    academyLabel: "ACADEMIA DE TECNOLOGIA",
    name: "Inovação Digital",
    role: "IA e Transformação Digital",
    image: "/images/academy-tech.jpg",
    tasks: ["IA aplicada aos negócios", "Design thinking e prototipagem", "Transformação e cultura digital"],
    stats: [
      { value: "9",    label: "conteúdos" },
      { value: "36h",  label: "carga horária" },
      { value: "2.1K", label: "inscritos ativos" },
    ],
    slug: "inovacao",
  },
  {
    id: "pessoas",
    sidebarLabel: "Pessoas",
    academyLabel: "ACADEMIA DE PESSOAS",
    name: "Gestão de Talentos",
    role: "RH e Cultura Organizacional",
    image: "/images/academy-rh.jpg",
    tasks: ["Recrutamento e seleção de talentos", "Onboarding e retenção eficaz", "Gestão de desempenho e feedback"],
    stats: [
      { value: "13",   label: "conteúdos" },
      { value: "52h",  label: "carga horária" },
      { value: "2.8K", label: "inscritos ativos" },
    ],
    slug: "recursos-humanos",
  },
  {
    id: "financas",
    sidebarLabel: "Finanças",
    academyLabel: "ACADEMIA DE FINANÇAS",
    name: "Gestão Financeira",
    role: "Controladoria e Investimentos",
    image: "/images/academy-financas.jpg",
    tasks: ["KPIs, OKRs e métricas financeiras", "Orçamento e planejamento empresarial", "Análise de investimentos e DRE"],
    stats: [
      { value: "11",   label: "conteúdos" },
      { value: "44h",  label: "carga horária" },
      { value: "1.8K", label: "inscritos ativos" },
    ],
    slug: "financas",
  },
  {
    id: "comunicacao",
    sidebarLabel: "Comunicação",
    academyLabel: "ACADEMIA DE COMUNICAÇÃO",
    name: "Comunicação Estratégica",
    role: "Oratória e Storytelling",
    image: "/images/academy-comunicacao.jpg",
    tasks: ["Oratória e apresentações de impacto", "Storytelling corporativo", "Comunicação assertiva e influência"],
    stats: [
      { value: "7",    label: "conteúdos" },
      { value: "28h",  label: "carga horária" },
      { value: "4.5K", label: "inscritos ativos" },
    ],
    slug: "comunicacao",
  },
  {
    id: "marketing",
    sidebarLabel: "Marketing",
    academyLabel: "ACADEMIA DE MARKETING",
    name: "Marketing Digital",
    role: "Growth e Branding",
    image: "/images/academy-marketing.jpg",
    tasks: ["Marketing digital e SEO", "Branding e identidade de marca", "Growth hacking e analytics"],
    stats: [
      { value: "10",   label: "conteúdos" },
      { value: "40h",  label: "carga horária" },
      { value: "3.2K", label: "inscritos ativos" },
    ],
    slug: "marketing",
  },
]

/**
 * Wrapper que combina o `AcademyShowcase` canonical de `@smartleader/ui` com
 * leitura de overrides do studio via `useEditableText`. Textos editados no
 * studio continuam refletindo aqui (eyebrow, labels, titulos, CTA) ·
 * click-to-edit inline foi removido nesta passada (mesmo padrao do
 * AcademyCard/PromoSection).
 *
 * Auto-play, navegacao manual, progress bar e fading transitions sao 100%
 * responsabilidade do DS component agora · este wrapper so injeta dados e
 * mapeia onSelect pro callback de academy do app.
 */
export function AcademyShowcaseSection({ onSelectAcademy }: { onSelectAcademy: (a: Academy) => void }) {
  /* Hooks em ordem fixa · todos os useEditableText precisam ser chamados no
     top-level (rules of hooks). Um por override de texto persistido no studio. */
  const { value: titleLine1 } = useEditableText(
    "showcase.title.line1",
    "A academia certa",
  )
  const { value: titleLine2 } = useEditableText(
    "showcase.title.line2",
    "para cada habilidade da sua carreira",
  )
  const { value: sidebarEyebrow } = useEditableText(
    "showcase.sidebar.eyebrow",
    "ACADEMIAS",
  )
  const { value: infoCardTitle } = useEditableText(
    "showcase.infoCard.title",
    "Conteúdos que esta\nacademia oferece",
  )
  const { value: ctaLabel } = useEditableText("showcase.cta", "Explorar academia")

  /* Sidebar labels · uma chave por item. Inline pq sao poucos itens fixos
     e nao podemos chamar hook dentro de map (rules of hooks). */
  const { value: lider } = useEditableText("showcase.sidebar.item.lideranca", "Liderança")
  const { value: vendas } = useEditableText("showcase.sidebar.item.vendas", "Vendas")
  const { value: tech } = useEditableText("showcase.sidebar.item.tecnologia", "Tecnologia")
  const { value: pessoas } = useEditableText("showcase.sidebar.item.pessoas", "Pessoas")
  const { value: financas } = useEditableText("showcase.sidebar.item.financas", "Finanças")
  const { value: comunicacao } = useEditableText("showcase.sidebar.item.comunicacao", "Comunicação")
  const { value: marketing } = useEditableText("showcase.sidebar.item.marketing", "Marketing")
  const sidebarOverrides: Record<string, string> = {
    lideranca: lider,
    vendas,
    tecnologia: tech,
    pessoas,
    financas,
    comunicacao,
    marketing,
  }

  /* Mapeia o shape do app (SHOWCASE_ITEMS) pro shape do DS (AcademyShowcaseItem).
     `slug` fica de fora pq e concern app-only · usado no onSelect pra
     resolver a `Academy` real. */
  const items: AcademyShowcaseItem[] = SHOWCASE_ITEMS.map((item) => ({
    id: item.id,
    sidebarLabel: sidebarOverrides[item.id] ?? item.sidebarLabel,
    eyebrow: item.academyLabel,
    name: item.name,
    role: item.role,
    image: item.image,
    tasks: item.tasks,
    stats: item.stats,
  }))

  const handleSelect = useCallback(
    (item: AcademyShowcaseItem) => {
      const source = SHOWCASE_ITEMS.find((s) => s.id === item.id)
      if (!source) return
      const academy = academies.find((a) => a.slug === source.slug)
      if (academy) onSelectAcademy(academy)
    },
    [onSelectAcademy],
  )

  return (
    <AcademyShowcase
      className="mt-4 mb-16"
      items={items}
      title={titleLine1}
      titleSecondary={titleLine2}
      sidebarEyebrow={sidebarEyebrow}
      infoCardTitle={infoCardTitle}
      ctaLabel={ctaLabel}
      onSelect={handleSelect}
    />
  )
}

// ─── UC Value Proposition Section ────────────────────────────────────────────
const UC_STATS = [
  { value: "12",    label: "Academias"  },
  { value: "155+",  label: "Conteúdos"  },
  { value: "42.5K", label: "Inscritos"  },
  { value: "93%",   label: "Satisfação" },
]

/**
 * Wrapper que combina o `PromoSection` canonical de `@smartleader/ui` com
 * leitura de overrides do studio via `useEditableText`. Textos editados no
 * studio continuam refletindo aqui · click-to-edit inline foi removido
 * nesta passada (mesmo padrao do AcademyCard) · pra reativar, basta envolver
 * cada string num <EditableText/> e passar como slot quando a DS expor um.
 *
 * O nome do icone de cada tile e persistido como override de texto na chave
 * `ucpromo.tile.${tileId}.icon` (reusa o EditableTextProvider). Em edit
 * mode, o IconPicker substitui o icone renderizado.
 */
export function UCPromoSection() {
  /* Hooks em ordem fixa · cada chamada de useEditableText e um hook React,
     entao precisamos declarar todos no top-level (rules of hooks) antes de
     montar o features array que passa pro PromoSection. */
  const { value: title } = useEditableText(
    "promo.h2",
    "A plataforma de aprendizado corporativo",
  )
  const { value: eyebrow } = useEditableText(
    "promo.eyebrow",
    "Universidade Corporativa",
  )
  const { value: headline } = useEditableText(
    "promo.h3",
    "Aprenda onde e\nquando quiser",
  )
  const { value: description } = useEditableText(
    "promo.description",
    "Conteúdos premium disponíveis em qualquer hora e dispositivo para toda a sua equipe.",
  )
  const { value: feature1Title } = useEditableText(
    "promo.feature1.title",
    "Trilhas e conteúdos integrados",
  )
  const { value: feature1Desc } = useEditableText(
    "promo.feature1.desc",
    "Combinamos cursos, vídeos e práticas em jornadas estruturadas do básico ao avançado para toda a organização.",
  )
  const { value: feature2Title } = useEditableText(
    "promo.feature2.title",
    "Segurança e privacidade",
  )
  const { value: feature2Desc } = useEditableText(
    "promo.feature2.desc",
    "Dados protegidos com criptografia de ponta e controles de acesso por consentimento explícito dos colaboradores.",
  )

  return (
    <PromoSection
      className="uc-animate uc-fade-up uc-delay-4"
      title={title}
      eyebrow={eyebrow}
      headline={headline}
      description={description}
      media={
        <video autoPlay loop muted playsInline>
          <source src="/videos/lideranca.mp4" type="video/mp4" />
        </video>
      }
      features={[
        {
          icon: <UCPromoFeatureIcon tileId="feature1" defaultIconName="Layers" />,
          title: feature1Title,
          description: feature1Desc,
        },
        {
          icon: <UCPromoFeatureIcon tileId="feature2" defaultIconName="Shield" />,
          title: feature2Title,
          description: feature2Desc,
        },
      ]}
    />
  )
}

/**
 * Slot de icone editavel dos feature tiles · em edit mode mostra o
 * IconPicker, fora dele renderiza o icone Lucide do nome persistido.
 * Tamanho 20px pra encaixar dentro do iconSquare 44px do PromoSection.
 */
function UCPromoFeatureIcon({
  tileId,
  defaultIconName,
}: {
  tileId: string
  defaultIconName: string
}) {
  const iconKey = `ucpromo.tile.${tileId}.icon`
  const { value: iconName, setValue: setIconName, isEditing } = useEditableText(
    iconKey,
    defaultIconName,
  )
  if (isEditing) {
    return (
      <IconPicker
        value={iconName}
        onChange={setIconName}
        size={20}
        triggerTitle="Trocar ícone"
        triggerClassName="w-9 h-9 text-primary"
      />
    )
  }
  return renderLucideIcon(iconName, { className: "h-5 w-5" })
}

// ─── Destaques conteúdo (cópia do da academia, estático, acima das Trilhas) ──
/**
 * Card individual de "Conteúdos em destaque". Extraído como sub-componente
 * para conseguir chamar `useEditableImage` por card sem violar as regras
 * dos hooks. Em modo edit, hover na imagem mostra o pill "Trocar foto" e
 * clique abre o seletor de arquivo (data URL persistido em
 * `landing.contentImageOverrides`).
 */
function AcademyDestaqueCard({
  content,
  priority,
  onSelectContent,
}: {
  content: VideoContent
  priority: boolean
  onSelectContent: (c: VideoContent) => void
}) {
  const defaultSrc = content.heroImage || content.thumbnail
  const imageKey = `destaque.${content.id}`
  const { url, setUrl, isEditing } = useEditableImage(imageKey, defaultSrc)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const isDataUrl = typeof url === "string" && url.startsWith("data:")
  // Next/Image só consegue otimizar paths estáticos. Data URLs (uploads
  // do usuário) precisam de `unoptimized` para renderizar.
  const shouldUnoptimize = isDataUrl

  function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) {
      e.target.value = ""
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setUrl(reader.result as string)
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  return (
    <div
      onClick={() => {
        if (!isEditing) onSelectContent(content)
      }}
      className={`group/card relative flex-shrink-0 w-[80vw] sm:w-[340px] md:w-[380px] rounded-2xl overflow-hidden snap-start transition-transform duration-300 hover:scale-[1.02] ${
        isEditing ? "cursor-default" : "cursor-pointer"
      }`}
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <Image
          key={url}
          src={url}
          alt={content.title}
          fill
          sizes="(max-width: 640px) 80vw, 380px"
          className="object-cover transition-transform duration-700 group-hover/card:scale-110"
          priority={priority}
          unoptimized={shouldUnoptimize}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute top-3 left-3 z-10">
          <EditableText
            textKey="destaques.badge"
            defaultValue="Destaque"
            as="span"
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-primary/90 text-primary-foreground text-[10px] font-semibold uppercase tracking-wider"
          />
        </div>

        {/* Overlay clicável de "trocar foto" — só aparece em modo edit.
            Cobre só a metade superior do card pra não conflitar com os
            inputs de título/subtítulo abaixo. */}
        {isEditing && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              fileInputRef.current?.click()
            }}
            className="group/img absolute inset-x-0 top-0 z-20 h-[55%] w-full cursor-pointer focus:outline-none"
            aria-label="Trocar foto do card"
            title="Clique para trocar a foto"
          >
            <span className="absolute inset-0 bg-violet-500/0 group-hover/img:bg-violet-500/15 transition-colors pointer-events-none" />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/img:opacity-100 transition-opacity pointer-events-none">
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md text-white text-xs font-medium border border-white/30 shadow-2xl">
                <ImagePlus className="h-3.5 w-3.5" />
                Trocar foto
              </span>
            </span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />

        <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
          {/* `!border-white/40` força a borda tracejada do EditableText a
              sobrescrever o default `border-foreground/20` (que pode ser
              invisível sobre o gradiente escuro do card em light-mode). */}
          <EditableText
            textKey={`destaque.${content.id}.title`}
            defaultValue={content.title}
            as="h3"
            className="text-white text-base font-bold leading-tight mb-1 line-clamp-2 w-full !border-white/40 hover:!border-white/70 focus:!border-white"
          />
          <EditableText
            textKey={`destaque.${content.id}.subtitle`}
            defaultValue={content.subtitle ?? ""}
            as="p"
            className="text-white/70 text-xs line-clamp-2 mb-2 w-full !border-white/40 hover:!border-white/70 focus:!border-white"
          />
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-white/60 text-[10px]">
              <BookOpen className="h-3 w-3 flex-shrink-0" />
              <EditableText
                textKey={`destaques.item.${content.id}.episodes`}
                defaultValue={`${content.episodes.length} episódios`}
                as="span"
                className="text-white/60 text-[10px] !border-white/40 hover:!border-white/70 focus:!border-white"
              />
            </span>
            <span className="flex items-center gap-1 text-white/60 text-[10px]">
              <Users className="h-3 w-3 flex-shrink-0" />
              <EditableText
                textKey={`destaques.item.${content.id}.followers`}
                defaultValue={`${(content.match * 24).toLocaleString("pt-BR")} mil seguidores`}
                as="span"
                className="text-white/60 text-[10px] !border-white/40 hover:!border-white/70 focus:!border-white"
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AcademyDestaquesRow({ onSelectContent }: { onSelectContent: (c: VideoContent) => void }) {
  const { ref, canLeft, canRight, scroll } = useScrollRow()

  return (
    <section className="mb-8 uc-animate uc-fade-up uc-delay-4">
      <EditableText
        textKey="academyDestaques.title"
        defaultValue="Conteúdos em Destaque"
        as="h2"
        className="text-foreground text-lg font-bold mb-1"
      />
      <EditableText
        textKey="academyDestaques.subtitle"
        defaultValue="Conteúdos em destaque selecionados para você"
        as="p"
        className="text-muted-foreground text-xs mb-4"
      />

      <div className="relative">
        {canLeft && (
          <button type="button" onClick={() => scroll("left")}
            className="absolute -left-4 top-0 bottom-0 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to right, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}>
            <ChevronLeft className="h-6 w-6 text-foreground" />
          </button>
        )}

        <div
          ref={ref}
          className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0"
        >
          {videoContents.slice(0, 10).map((content, idx) => (
            <AcademyDestaqueCard
              key={content.id}
              content={content}
              priority={idx < 3}
              onSelectContent={onSelectContent}
            />
          ))}
        </div>

        {canRight && (
          <button type="button" onClick={() => scroll("right")}
            className="absolute -right-4 top-0 bottom-0 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to left, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}>
            <ChevronRight className="h-6 w-6 text-foreground" />
          </button>
        )}
      </div>

    </section>
  )
}

// ─── Destaques row (static — no auto-scroll motion) ──────────────────────────
export function DestaquesRow({ onSelectAcademy }: { onSelectAcademy: (a: Academy) => void }) {
  const { ref, canLeft, canRight, scroll } = useScrollRow()

  return (
    <section className="mb-10 uc-animate uc-fade-up uc-delay-4">
      <EditableText
        textKey="destaques.title"
        defaultValue="Destaques"
        as="h2"
        className="text-foreground text-lg font-bold mb-1"
      />
      <EditableText
        textKey="destaques.subtitle"
        defaultValue="Conteúdos em destaque selecionados para você"
        as="p"
        className="text-muted-foreground text-xs mb-4"
      />

      <div className="relative">
        {canLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            className="absolute -left-4 top-0 bottom-0 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to right, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}
          >
            <ChevronLeft className="h-6 w-6 text-foreground" />
          </button>
        )}

        <div
          ref={ref}
          className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0"
          style={{ height: "612px" }}
        >
          {FEATURED_CONTENT.map((item, idx) => (
            <div key={item.id} className="flex-shrink-0 w-[68vw] sm:w-[290px] md:w-[314px] snap-start h-full">
              <TallFeaturedCard
                item={item}
                priority={idx < 3}
                onClick={() => {
                  const academy = academies.find((a) => a.slug === item.academySlug)
                  if (academy) onSelectAcademy(academy)
                }}
              />
            </div>
          ))}
        </div>

        {canRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            className="absolute -right-4 top-0 bottom-0 z-20 w-32 hidden md:flex items-center justify-center"
            style={{ background: "linear-gradient(to left, hsl(var(--background)) 0%, hsl(var(--background) / 0.92) 25%, hsl(var(--background) / 0.65) 55%, hsl(var(--background) / 0.2) 80%, transparent 100%)" }}
          >
            <ChevronRight className="h-6 w-6 text-foreground" />
          </button>
        )}
      </div>
    </section>
  )
}

// ─── University Landing ────────────────────────────────────────────────────────
interface UniversityLandingProps {
  onSelectAcademy: (academy: Academy) => void
  company?: Company | null
  isEditMode?: boolean
  onToggleEditMode?: () => void
  customLogoUrl?: string | null
  onUploadLogo?: (url: string) => void
  lightMode?: boolean
  alertStateActive?: boolean
  /**
   * Modo controlado: títulos de categorias vindos do studio. Quando passado,
   * sobrescreve o state interno (a landing vira "controlled component").
   */
  controlledCategoryNames?: Record<string, string>
  onCategoryNamesChange?: (next: Record<string, string>) => void
  /** Modo controlado: descrições de categorias vindas do studio. */
  controlledCategoryDescs?: Record<string, string>
  onCategoryDescsChange?: (next: Record<string, string>) => void
  /** Modo controlado: ordem customizada de cards por categoria. */
  controlledOrderedMap?: Record<string, Academy[]>
  onOrderedMapChange?: (next: Record<string, Academy[]>) => void
  /** Esconde a barra de tutorial/edit-mode interna da landing (usado pelo studio). */
  hideEditBanner?: boolean
  /** Modo controlado: override do título principal do hero. */
  controlledHeroTitle?: string
  onHeroTitleChange?: (next: string) => void
  /** Modo controlado: override do subtítulo do hero. */
  controlledHeroSubtitle?: string
  onHeroSubtitleChange?: (next: string) => void
  /** Modo controlado: override dos 3 KPIs do hero. */
  controlledHeroStats?: { label: string; value: string; icon?: string }[]
  onHeroStatsChange?: (next: { label: string; value: string; icon?: string }[]) => void
  /** Modo controlado: imagem de fundo do hero. */
  controlledHeroBackgroundImage?: string
  onHeroBackgroundImageChange?: (next: string) => void
  /**
   * Modo controlado: overrides de textos arbitrários (chave -> valor).
   * Usado pelo studio para tornar TODOS os textos hardcoded das seções
   * editáveis sem precisar adicionar uma prop por texto.
   */
  controlledTextOverrides?: Record<string, string>
  onTextOverridesChange?: (next: Record<string, string>) => void
  /**
   * Modo controlado: overrides de imagens de conteúdos (chave -> URL).
   * Usado pelos cards do `AcademyDestaquesRow` (e potencialmente outros)
   * para permitir que o usuário troque a foto de um card sem precisar
   * editar `lib/content-data.ts`.
   */
  controlledContentImageOverrides?: Record<string, string>
  onContentImageOverridesChange?: (next: Record<string, string>) => void
  /**
   * Modo controlado: visibilidade por sectionId. undefined = visível.
   */
  controlledSectionVisibility?: Record<string, boolean>
  onSectionVisibilityChange?: (next: Record<string, boolean>) => void
  /**
   * Modo controlado: ordem customizada das seções da landing.
   */
  controlledSectionOrder?: string[]
  onSectionOrderChange?: (next: string[]) => void
  /**
   * Modo controlado: feature flags da landing. Quando uma flag está
   * `false`, a feature inteira (botão no hero, popover, linhas
   * relacionadas) some. Default = todas ligadas.
   */
  controlledFeatureFlags?: { recommendations?: boolean }
  onFeatureFlagsChange?: (next: { recommendations?: boolean }) => void
  /**
   * Modo controlado: IDs das trilhas exibidas no slide em destaque.
   * Default: 5 primeiras de `learningTrails`.
   */
  controlledFeaturedTrailIds?: string[]
  onFeaturedTrailIdsChange?: (next: string[]) => void
}

const DEFAULT_FEATURE_FLAGS = { recommendations: true } as const

export function UniversityLanding({
  onSelectAcademy, company, isEditMode = false, onToggleEditMode,
  customLogoUrl, onUploadLogo, lightMode = false, alertStateActive = false,
  controlledCategoryNames, onCategoryNamesChange,
  controlledCategoryDescs, onCategoryDescsChange,
  controlledOrderedMap, onOrderedMapChange,
  hideEditBanner = false,
  controlledHeroTitle, onHeroTitleChange,
  controlledHeroSubtitle, onHeroSubtitleChange,
  controlledHeroStats, onHeroStatsChange,
  controlledHeroBackgroundImage, onHeroBackgroundImageChange,
  controlledTextOverrides, onTextOverridesChange,
  controlledContentImageOverrides, onContentImageOverridesChange,
  controlledSectionVisibility, onSectionVisibilityChange,
  controlledSectionOrder, onSectionOrderChange,
  controlledFeatureFlags,
  controlledFeaturedTrailIds, onFeaturedTrailIdsChange,
}: UniversityLandingProps) {
  const isAlife    = company?.theme === "alife"
  const isAM       = company?.theme === "am"
  const isMilkyMoo = company?.theme === "milkymoo"
  const isThyssen  = company?.theme === "thyssen"

  const activeCategories    = isThyssen ? thyssenCategories : isMilkyMoo ? milkymooCategories : isAM ? amCategories : isAlife ? alifeCategories : academyCategories
  const activeGetByCategory = isThyssen ? getThyssenAcademiesByCategory : isMilkyMoo ? getMilkymooAcademiesByCategory : isAM ? getAmAcademiesByCategory : isAlife ? getAlifeAcademiesByCategory : getAcademiesByCategory
  const companyTheme        = company?.theme

  const buildOrderedMap = useCallback(() => {
    const map: Record<string, Academy[]> = {}
    for (const cat of activeCategories) map[cat.id] = activeGetByCategory(cat.id)
    return applyCompanyThumbnailsToMap(map, companyTheme)
  }, [activeCategories, activeGetByCategory, companyTheme])

  const [internalOrderedMap, setInternalOrderedMap] = useState<Record<string, Academy[]>>(buildOrderedMap)
  const orderedMap = controlledOrderedMap ?? internalOrderedMap
  const setOrderedMap: React.Dispatch<React.SetStateAction<Record<string, Academy[]>>> = useCallback(
    (updater) => {
      if (onOrderedMapChange || controlledOrderedMap !== undefined) {
        // Modo controlado: notifica o pai com o próximo valor.
        const next =
          typeof updater === "function"
            ? (updater as (prev: Record<string, Academy[]>) => Record<string, Academy[]>)(
                orderedMap,
              )
            : updater
        onOrderedMapChange?.(next)
        // Mantém o internal sincronizado para evitar flicker quando o pai
        // demora a propagar de volta.
        setInternalOrderedMap(next)
      } else {
        setInternalOrderedMap(updater)
      }
    },
    [controlledOrderedMap, onOrderedMapChange, orderedMap],
  )
  const [dragState,     setDragState]     = useState<{ index: number; catId: string } | null>(null)
  const [selectedTrail, setSelectedTrail] = useState<LearningTrail | null>(null)
  const [selectedContent, setSelectedContent] = useState<VideoContent | null>(null)
  const [recommendationsOpen, setRecommendationsOpen] = useState(false)
  const recommendationsCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const recommendationsOpenRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const openedRecommendationsByHoverRef = useRef(false)
  const [internalFeatureFlags] = useState<{ recommendations?: boolean }>(
    DEFAULT_FEATURE_FLAGS,
  )
  const effectiveFeatureFlags = useMemo(
    () => ({
      ...DEFAULT_FEATURE_FLAGS,
      ...(controlledFeatureFlags ?? internalFeatureFlags),
    }),
    [controlledFeatureFlags, internalFeatureFlags],
  )
  const recommendationsEnabled = effectiveFeatureFlags.recommendations !== false
  const [coverFlowCenter, setCoverFlowCenter] = useState(0)

  // ── Customizer ────────────────────────────────────────────────────────────
  const [baseColor,        setBaseColor]        = useState("")          // base HSL "H S% L%" from grid
  const [colorBrightness,  setColorBrightness]  = useState(50)         // 0=dark … 100=light
  const [customFont,       setCustomFont]       = useState("")          // font family
  const [customRadius,     setCustomRadius]     = useState(0.5)        // rem
  const [themeMode,        setThemeMode]        = useState<"dark" | "light">("dark")
  const [customizerPanel,  setCustomizerPanel]  = useState<"color" | "font" | "corner" | null>(null)
  const [fontSearch,       setFontSearch]       = useState("")
  const customizerRef = useRef<HTMLDivElement>(null)

  const allAcademyIds = useMemo(() => {
    const ids = new Set<string>()
    for (const arr of Object.values(orderedMap)) for (const a of arr) ids.add(a.id)
    return Array.from(ids)
  }, [orderedMap])
  const progressMap = useMemo(() => getAllProgress(allAcademyIds), [allAcademyIds])

  useEffect(() => { if (!isEditMode) setDragState(null) }, [isEditMode])

  useEffect(() => () => {
    if (recommendationsCloseRef.current) clearTimeout(recommendationsCloseRef.current)
    if (recommendationsOpenRef.current) clearTimeout(recommendationsOpenRef.current)
  }, [])

  // Listen for global "open video content" events (dispatched from TrainingCalendar, etc.)
  useEffect(() => {
    function handleOpenVideo(e: Event) {
      const contentId = (e as CustomEvent<{ contentId: string }>).detail?.contentId
      if (!contentId) return
      const all = [...videoContents, ...trendingContents, ...extraContents]
      const found = all.find((c) => c.id === contentId)
      if (found) setSelectedContent(found)
    }
    window.addEventListener(OPEN_VIDEO_CONTENT_EVENT, handleOpenVideo)
    return () => window.removeEventListener(OPEN_VIDEO_CONTENT_EVENT, handleOpenVideo)
  }, [])

  // Apply corner radius to all rounded elements (cards, trails, sections, etc.)
  useEffect(() => {
    const STYLE_ID = "uc-radius-override"
    let styleEl = document.getElementById(STYLE_ID) as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = document.createElement("style")
      styleEl.id = STYLE_ID
      document.head.appendChild(styleEl)
    }
    const r = customRadius
    // Tailwind's named rounded classes are fixed values; we override them proportionally.
    // rounded-full (pills/badges) intentionally kept as 9999px.
    styleEl.textContent = `
      .uc-page-wrapper .rounded-sm     { border-radius: ${(r * 0.25).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded        { border-radius: ${(r * 0.5).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-md     { border-radius: ${(r * 0.75).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-lg     { border-radius: ${r.toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-xl     { border-radius: ${(r * 1.5).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-2xl    { border-radius: ${(r * 2).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-3xl    { border-radius: ${(r * 3).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-\\[28px\\] { border-radius: ${(r * 2).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-\\[26px\\] { border-radius: ${(r * 2).toFixed(3)}rem !important; }
      .uc-page-wrapper .rounded-\\[18px\\] { border-radius: ${(r * 1.5).toFixed(3)}rem !important; }
    `
  }, [customRadius])

  // Cleanup radius style on unmount
  useEffect(() => () => { document.getElementById("uc-radius-override")?.remove() }, [])

  // Load Google Font when user picks a custom font
  useEffect(() => {
    if (!customFont || customFont === "Inter") return
    const id = `gf-${customFont.replace(/\s+/g, "-").toLowerCase()}`
    if (document.getElementById(id)) return
    const link = document.createElement("link")
    link.id = id; link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?family=${customFont.replace(/\s+/g, "+")}:wght@400;500;600;700;800;900&display=swap`
    document.head.appendChild(link)
  }, [customFont])

  // Close customizer panel on outside click
  useEffect(() => {
    if (!customizerPanel) return
    const handler = (e: MouseEvent) => {
      if (customizerRef.current && !customizerRef.current.contains(e.target as Node))
        setCustomizerPanel(null)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [customizerPanel])

  // Compute the final primary color factoring in brightness slider
  const computedPrimary = useMemo(() => {
    if (!baseColor) return ""
    const [h, s, lStr] = baseColor.split(" ")
    const baseL = parseInt(lStr)
    const finalL = colorBrightness <= 50
      ? 15 + (baseL - 15) * (colorBrightness / 50)
      : baseL + (90 - baseL) * ((colorBrightness - 50) / 50)
    return `${h} ${s} ${Math.round(finalL)}%`
  }, [baseColor, colorBrightness])

  // Light/Dark mode: apply vars globally to html + body (same pattern as page.tsx)
  useEffect(() => {
    const html = document.documentElement
    const body = document.body

    const LIGHT_VARS: Record<string, string> = {
      "--background":                  "0 0% 98%",
      "--foreground":                  "210 29% 10%",
      "--card":                        "0 0% 100%",
      "--card-foreground":             "210 29% 10%",
      "--popover":                     "0 0% 100%",
      "--popover-foreground":          "210 29% 10%",
      "--primary":                     computedPrimary || "24 90% 55%",
      "--primary-foreground":          "0 0% 100%",
      "--secondary":                   "210 20% 90%",
      "--secondary-foreground":        "210 20% 18%",
      "--muted":                       "210 20% 93%",
      "--muted-foreground":            "210 10% 42%",
      "--accent":                      "210 20% 90%",
      "--accent-foreground":           "210 29% 10%",
      "--destructive":                 "0 84.2% 60.2%",
      "--destructive-foreground":      "0 0% 98%",
      "--border":                      "210 15% 84%",
      "--input":                       "210 15% 87%",
      "--ring":                        computedPrimary || "24 90% 55%",
      "--sidebar-background":          "0 0% 100%",
      "--sidebar-foreground":          "210 10% 42%",
      "--sidebar-primary":             "210 29% 10%",
      "--sidebar-primary-foreground":  "0 0% 100%",
      "--sidebar-accent":              "210 20% 95%",
      "--sidebar-accent-foreground":   "210 29% 10%",
      "--sidebar-border":              "210 15% 88%",
      "--sidebar-ring":                computedPrimary || "24 90% 55%",
    }

    const allKeys = Object.keys(LIGHT_VARS)

    if (themeMode === "light") {
      for (const [key, val] of Object.entries(LIGHT_VARS)) {
        html.style.setProperty(key, val)
        body.style.setProperty(key, val)
      }
    } else {
      // Remove overrides → CSS from globals.css (dark) takes back over
      for (const key of allKeys) {
        html.style.removeProperty(key)
        body.style.removeProperty(key)
      }
    }

    return () => {
      for (const key of allKeys) {
        html.style.removeProperty(key)
        body.style.removeProperty(key)
      }
    }
  }, [themeMode, computedPrimary])

  // Build CSS variable overrides for the whole page wrapper
  const pageCustomStyle = useMemo<React.CSSProperties>(() => {
    const s: Record<string, string> = {}
    if (computedPrimary) s["--primary"] = computedPrimary
    s["--radius"] = `${customRadius}rem`
    if (customFont) s.fontFamily = `"${customFont}", sans-serif`
    return s as React.CSSProperties
  }, [computedPrimary, customFont, customRadius])

  const filteredFonts = fontSearch
    ? FONT_OPTIONS.filter(f => f.label.toLowerCase().includes(fontSearch.toLowerCase()))
    : FONT_OPTIONS

  useEffect(() => {
    // Reseta apenas o state INTERNO; o controlador externo (studio) preserva
    // suas próprias overrides via `controlledCategoryNames`/`controlledCategoryDescs`.
    setInternalOrderedMap(buildOrderedMap())
    const nameMap: Record<string, string> = {}
    const descMap: Record<string, string> = {}
    for (const cat of activeCategories) { nameMap[cat.id] = cat.name; descMap[cat.id] = cat.description }
    setInternalCategoryNames(nameMap); setInternalCategoryDescs(descMap)
  }, [activeCategories, buildOrderedMap])

  const [internalCategoryNames, setInternalCategoryNames] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {}; for (const c of activeCategories) m[c.id] = c.name; return m
  })
  const [internalCategoryDescs, setInternalCategoryDescs] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {}; for (const c of activeCategories) m[c.id] = c.description; return m
  })

  // Em modo controlado, sobrescreve o state interno por nome/descrição passados
  // pelo studio. Caímos no internal apenas se nada for passado.
  const categoryNames =
    controlledCategoryNames !== undefined
      ? { ...internalCategoryNames, ...controlledCategoryNames }
      : internalCategoryNames
  const categoryDescs =
    controlledCategoryDescs !== undefined
      ? { ...internalCategoryDescs, ...controlledCategoryDescs }
      : internalCategoryDescs

  const setCategoryNames: React.Dispatch<React.SetStateAction<Record<string, string>>> = useCallback(
    (updater) => {
      if (onCategoryNamesChange || controlledCategoryNames !== undefined) {
        const next =
          typeof updater === "function"
            ? (updater as (prev: Record<string, string>) => Record<string, string>)(categoryNames)
            : updater
        onCategoryNamesChange?.(next)
        setInternalCategoryNames(next)
      } else {
        setInternalCategoryNames(updater)
      }
    },
    [categoryNames, controlledCategoryNames, onCategoryNamesChange],
  )
  const setCategoryDescs: React.Dispatch<React.SetStateAction<Record<string, string>>> = useCallback(
    (updater) => {
      if (onCategoryDescsChange || controlledCategoryDescs !== undefined) {
        const next =
          typeof updater === "function"
            ? (updater as (prev: Record<string, string>) => Record<string, string>)(categoryDescs)
            : updater
        onCategoryDescsChange?.(next)
        setInternalCategoryDescs(next)
      } else {
        setInternalCategoryDescs(updater)
      }
    },
    [categoryDescs, controlledCategoryDescs, onCategoryDescsChange],
  )

  const handleTitleChange       = useCallback((catId: string, v: string) => setCategoryNames(p => ({ ...p, [catId]: v })), [setCategoryNames])
  const handleDescriptionChange = useCallback((catId: string, v: string) => setCategoryDescs(p => ({ ...p, [catId]: v })), [setCategoryDescs])
  const handleDragStart         = useCallback((index: number, catId: string) => setDragState({ index, catId }), [])
  const handleDragOver          = useCallback((e: React.DragEvent, index: number, catId: string) => {
    e.preventDefault()
    if (!dragState || dragState.catId !== catId || dragState.index === index) return
    setOrderedMap(prev => {
      const arr = [...(prev[catId] ?? [])]
      const [removed] = arr.splice(dragState.index, 1)
      arr.splice(index, 0, removed)
      return { ...prev, [catId]: arr }
    })
    setDragState({ index, catId })
  }, [dragState])
  const handleDragEnd = useCallback(() => setDragState(null), [])

  const heroLogoInputRef = useRef<HTMLInputElement>(null)
  const handleHeroLogoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const url = URL.createObjectURL(file); onUploadLogo?.(url); e.target.value = ""
  }, [onUploadLogo])

  const hasCustomBrand = company != null && company.theme !== "default"

  /** Smartleader (tema default): mantém a capa atual. Demais empresas: banner contextual (`heroImage` em academy-data). */
  const isSmartleaderDefault = company == null || company.theme === "default"
  const heroBannerSrc =
    isSmartleaderDefault ? "/images/university-hero-person.png" : (company.heroImage ?? "/images/university-hero-person.png")
  const heroObjectPosition = isSmartleaderDefault ? "60% center" : "center"

  const descriptionText = isThyssen  ? "Academias de desenvolvimento da thyssenkrupp." :
                          isMilkyMoo ? "Academias de desenvolvimento da Milky Moo." :
                          isAM       ? "Academias de desenvolvimento da Alvarez & Marsal." :
                          isAlife    ? "Academias do Grupo Alife Nino." :
                          "Acesse todas as academias da organização. Escolha sua trilha."

  // Computa a ordem efetiva das seções para passar ao SectionProvider
  // (necessário para que setas up/down do EditableSection saibam o índice).
  const visibleCategoriesForOrder = activeCategories.filter(
    (cat) =>
      cat.id !== "lideranca-gestao" &&
      cat.id !== "pessoas-cultura" &&
      cat.id !== "operacoes" &&
      cat.id !== "continue",
  )
  const defaultSectionOrder = useMemo(() => {
    const order: string[] = ["hero"]
    visibleCategoriesForOrder.forEach((cat, idx) => {
      order.push(`category.${cat.id}`)
      if (idx === 0) {
        order.push("uc-promo")
        order.push("academy-showcase")
      }
      if (cat.id === "comercial") order.push("featured-trail")
    })
    order.push("academy-destaques")
    order.push("learning-trails")
    return order
  }, [visibleCategoriesForOrder])
  const allSectionIds = useMemo(() => {
    const ids = new Set<string>(defaultSectionOrder)
    return Array.from(ids)
  }, [defaultSectionOrder])
  // IDs ancorados (pinned) — sempre vão no topo, independente do que o
  // usuário tinha salvo em `controlledSectionOrder` no localStorage.
  const pinnedSectionIds = useMemo(
    () =>
      LANDING_SECTIONS.filter((s) => s.pinned)
        .map((s) => s.id)
        .filter((id) => allSectionIds.includes(id)),
    [allSectionIds],
  )
  const effectiveSectionOrder = useMemo(() => {
    // Não-pinned em ordem default (do código), descontado os pinned.
    const defaultRest = defaultSectionOrder.filter(
      (id) => !pinnedSectionIds.includes(id),
    )
    // Override do usuário: ignora IDs desconhecidos E ignora pinned (estes
    // sempre vão no topo, não importa o que o user salvou).
    const userRest = controlledSectionOrder
      ? controlledSectionOrder.filter(
          (id) => allSectionIds.includes(id) && !pinnedSectionIds.includes(id),
        )
      : null
    const rest = userRest
      ? [...userRest, ...defaultRest.filter((id) => !userRest.includes(id))]
      : defaultRest
    return [...pinnedSectionIds, ...rest]
  }, [controlledSectionOrder, defaultSectionOrder, allSectionIds, pinnedSectionIds])

  return (
    <EditableTextProvider
      isEditing={isEditMode}
      overrides={controlledTextOverrides}
      onOverridesChange={onTextOverridesChange}
    >
    <EditableImageProvider
      isEditing={isEditMode}
      overrides={controlledContentImageOverrides}
      onOverridesChange={onContentImageOverridesChange}
    >
    <EditableSectionProvider
      isEditing={isEditMode}
      visibility={controlledSectionVisibility}
      onVisibilityChange={onSectionVisibilityChange}
      orderedSectionIds={effectiveSectionOrder}
      onSectionOrderChange={onSectionOrderChange}
    >
    <>
    {/* `h-[calc(100vh-3rem)] overflow-y-auto` removidos · era legacy do
        sml_uc (Next.js root com body overflow:hidden e topbar 48px).
        Dentro do Nutshell, o `_content` do AppShell ja e o scroller; manter
        um inner scroller criava double-scroll com calc errado (Nutshell
        TopMenu = 66px, nao 3rem). */}
    <div className="uc-page-wrapper relative w-full" style={pageCustomStyle}>

      {/* HERO — extraído como UniversityHeroSection (compartilhado com o Studio).
          `pinned`: o hero é o cabeçalho fixo da landing — sempre renderiza
          (ignora `sectionVisibility`) e não é reordenável. Reflete a entrada
          `pinned: true` em `LANDING_SECTIONS` (lib/studio/landing-sections.ts). */}
      <EditableSection sectionId="hero" label="Hero" pinned>
        <UniversityHeroSection
          backgroundImage={controlledHeroBackgroundImage ?? heroBannerSrc}
          backgroundPosition={heroObjectPosition}
          company={company}
          customLogoUrl={customLogoUrl}
          onUploadLogo={onUploadLogo}
          showRecommendations={recommendationsEnabled}
          recommendationsCount={recommendations.length}
          recommendationsOpen={recommendationsOpen}
          onRecommendationsOpenChange={setRecommendationsOpen}
          recommendationsContent={
            recommendationsEnabled ? (
              <RecommendationsRow
                onOpenContent={(id) => {
                  const match = Object.values(orderedMap)
                    .flat()
                    .find((a) => a.id === id)
                  if (match) onSelectAcademy(match)
                  setRecommendationsOpen(false)
                }}
              />
            ) : null
          }
          title={controlledHeroTitle}
          subtitle={controlledHeroSubtitle}
          stats={controlledHeroStats}
          isEditing={isEditMode}
          onTitleChange={onHeroTitleChange}
          onSubtitleChange={onHeroSubtitleChange}
          onStatsChange={onHeroStatsChange}
          onBackgroundImageChange={onHeroBackgroundImageChange}
        />
      </EditableSection>

      {/* ═══════════════════════════════════════════════════════════════════════
          CONTENT AREA
      ════════════════════════════════════════════════════════════════════════ */}
      <div
        id="uc-content-area"
        className="relative z-10 px-4 md:px-8 pb-12 mx-auto w-full max-w-[1440px]"
        // Em modo edit (studio), desativa a sobreposição negativa de -95px
        // que faz a primeira linha de academias aparecer sobre o hero. Essa
        // sobreposição é puramente decorativa na página real e atrapalha a
        // edição de KPIs e título do hero no canvas.
        style={{ marginTop: isEditMode ? 24 : "-95px" }}
      >

        {/* Edit mode banner */}
        {isEditMode && !hideEditBanner && (
          <div className="flex items-center gap-3 mb-5 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20">
            <Pencil className="h-5 w-5 text-primary flex-shrink-0" />
            <div>
              <p className="text-primary text-sm font-semibold">Modo de edição ativo</p>
              <p className="text-primary/70 text-xs mt-0.5">Arraste os cards para reorganizar e edite os títulos de cada categoria.</p>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────────────────────────────
            ALERT CENTER — cursos atrasados, vencendo e pendentes
        ──────────────────────────────────────────────────────────────────── */}
        {alertStateActive && (
          <AlertCenter
            highlighted={alertStateActive}
            onSelectContent={(contentId) => {
              const all = [...videoContents, ...trendingContents, ...extraContents]
              const found = all.find((c) => c.id === contentId)
              if (found) setSelectedContent(found)
            }}
          />
        )}

        {/* ─────────────────────────────────────────────────────────────────────
            DYNAMIC SECTIONS — ordem controlada por `controlledSectionOrder`.
            Cada seção da landing tem um sectionId estável; o usuário pode
            reordenar usando as setas no edit mode. Seções com IDs desconhecidos
            são ignoradas; seções novas (não presentes no override) são
            adicionadas ao fim na ordem default.
        ──────────────────────────────────────────────────────────────────── */}
        {(() => {
          const visibleCategories = activeCategories.filter(
            (cat) =>
              cat.id !== "lideranca-gestao" &&
              cat.id !== "pessoas-cultura" &&
              cat.id !== "operacoes" &&
              cat.id !== "continue",
          )

          const renderers: Record<string, { label: string; node: React.ReactNode }> = {}

          // Seções dinâmicas de categoria
          visibleCategories.forEach((cat, catIndex) => {
            const id = `category.${cat.id}`
            renderers[id] = {
              label: `Linha "${cat.name}"`,
              node: (
                <div
                  className={`uc-animate uc-fade-up uc-delay-${Math.min(catIndex + 3, 7)}`}
                >
                  <CategoryRow
                    isFirstRow={catIndex === 0}
                    categoryId={cat.id}
                    title={categoryNames[cat.id] ?? cat.name}
                    description={categoryDescs[cat.id] ?? cat.description}
                    onSelect={onSelectAcademy}
                    isEditMode={isEditMode}
                    dragState={dragState}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    orderedMap={orderedMap}
                    setOrderedMap={setOrderedMap}
                    onTitleChange={handleTitleChange}
                    onDescriptionChange={handleDescriptionChange}
                    progressMap={progressMap}
                  />
                </div>
              ),
            }
          })

          // Seções fixas
          renderers["uc-promo"] = {
            label: "Promo: Plataforma de aprendizado",
            node: <UCPromoSection />,
          }
          renderers["academy-showcase"] = {
            label: "Showcase: A academia certa",
            node: <AcademyShowcaseSection onSelectAcademy={onSelectAcademy} />,
          }
          if (learningTrails.length > 0) {
            renderers["featured-trail"] = {
              label: "Trilha em destaque",
              node: (
                <div className="mb-8 uc-animate uc-fade-up uc-delay-5">
                  <FeaturedTrailCard
                    trail={learningTrails[0]}
                    onSelect={setSelectedTrail}
                    studioEditMode={isEditMode}
                    controlledTrailIds={controlledFeaturedTrailIds}
                    onTrailIdsChange={onFeaturedTrailIdsChange}
                  />
                </div>
              ),
            }
          }
          renderers["academy-destaques"] = {
            label: "Destaques",
            node: <AcademyDestaquesRow onSelectContent={setSelectedContent} />,
          }

          // Ordem default = sequência atual da landing
          const defaultOrder: string[] = []
          visibleCategories.forEach((cat, catIndex) => {
            defaultOrder.push(`category.${cat.id}`)
            if (catIndex === 0) {
              defaultOrder.push("uc-promo")
              defaultOrder.push("academy-showcase")
            }
            if (cat.id === "comercial" && renderers["featured-trail"]) {
              defaultOrder.push("featured-trail")
            }
          })
          defaultOrder.push("academy-destaques")

          // Aplica override do usuário (filtra IDs inválidos e anexa novos)
          const allIds = Object.keys(renderers)
          const userOrder = controlledSectionOrder?.filter((id) => allIds.includes(id))
          const finalOrder = userOrder
            ? [...userOrder, ...allIds.filter((id) => !userOrder.includes(id))]
            : defaultOrder

          return finalOrder.map((id) => {
            const r = renderers[id]
            if (!r) return null
            return (
              <EditableSection key={id} sectionId={id} label={r.label}>
                {r.node}
              </EditableSection>
            )
          })
        })()}

        {/* ─────────────────────────────────────────────────────────────────────
            TRILHAS DE APRENDIZADO — mesmo componente da aba Trilhas na academia
        ──────────────────────────────────────────────────────────────────── */}
        <EditableSection sectionId="learning-trails" label="Trilhas de Aprendizado">
        <section className="mb-10 mt-4 uc-animate uc-fade-up uc-delay-4">
          <div className="flex items-center gap-2 mb-1">
            <MapIcon className="h-5 w-5 text-primary" />
            <EditableText
              textKey="learningTrails.title"
              defaultValue="Trilhas de Aprendizado"
              as="h2"
              className="text-foreground text-lg font-bold"
            />
          </div>
          <EditableText
            textKey="learningTrails.subtitle"
            defaultValue="Percursos estruturados para sua evolução"
            as="p"
            className="text-muted-foreground text-sm mb-5"
          />

          {/* Trail grid · delega cada card pro TrailCard do @smartleader/ui. */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {learningTrails.slice(1).map((trail, idx) => (
              <TrailCard
                key={trail.id}
                thumbnail={trail.thumbnail}
                title={trail.title}
                description={trail.description}
                tags={trail.tags}
                level={trail.level}
                courses={trail.courses}
                duration={trail.duration}
                enrolled={trail.enrolled}
                progress={trail.progress}
                index={idx}
                onClick={() => setSelectedTrail(trail)}
              />
            ))}
          </div>
        </section>
        </EditableSection>

      </div>
    </div>

    {/* Trail detail modal */}
    {selectedTrail && (
      <TrailDetailView trail={selectedTrail} onClose={() => setSelectedTrail(null)} />
    )}

    {/* Content detail modal — full screen, same as na academia */}
    <VideoDetailModal
      content={selectedContent}
      onClose={() => setSelectedContent(null)}
    />

    {/* ═══════════════════════════════════════════════════════════════════════
        FLOATING CUSTOMIZER TOOLBAR — only visible in edit/admin mode
    ════════════════════════════════════════════════════════════════════════ */}
    {isEditMode && <div ref={customizerRef} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200]" style={{ pointerEvents: "auto" }}>

      {/* ── Panel: Color palette ────────────────────────────────────────── */}
      {customizerPanel === "color" && (() => {
        const [h, s] = baseColor ? baseColor.split(" ") : ["24", "90%"]
        const trackGradient = `linear-gradient(to bottom, hsl(${h} ${s} 92%), hsl(${h} ${s} 58%), hsl(${h} ${s} 12%))`
        const thumbTop = `${100 - colorBrightness}%`
        return (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-[320px] rounded-2xl bg-black/80 backdrop-blur-2xl border border-white/10 shadow-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold text-base">Color palette</h3>
              <button onClick={() => setCustomizerPanel(null)} className="text-white/40 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 items-stretch">
              {/* Color grid */}
              <div className="grid grid-cols-5 gap-2 flex-1">
                {PALETTE_COLORS.map((hsl) => (
                  <button
                    key={hsl}
                    onClick={() => { setBaseColor(hsl); setColorBrightness(50) }}
                    className="w-9 h-9 rounded-full transition-all duration-150 hover:scale-110 focus:outline-none flex-shrink-0"
                    style={{
                      background: `hsl(${hsl})`,
                      boxShadow: baseColor === hsl
                        ? `0 0 0 2px #fff, 0 0 0 4px hsl(${hsl})`
                        : undefined,
                    }}
                  />
                ))}
              </div>

              {/* Vertical brightness slider */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div
                  className="relative w-6 rounded-full overflow-visible cursor-pointer flex-1"
                  style={{ background: trackGradient, minHeight: "188px" }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    const rect = e.currentTarget.getBoundingClientRect()
                    setColorBrightness(Math.round(100 - Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))))
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons !== 1) return
                    const rect = e.currentTarget.getBoundingClientRect()
                    setColorBrightness(Math.round(100 - Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100))))
                  }}
                >
                  {/* Thumb */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 w-7 h-7 rounded-xl border-[3px] border-white shadow-lg transition-top duration-75 pointer-events-none"
                    style={{
                      top: thumbTop,
                      transform: "translate(-50%, -50%)",
                      background: `hsl(${computedPrimary || "24 90% 55%"})`,
                    }}
                  />
                </div>
                {baseColor && (
                  <button
                    onClick={() => { setBaseColor(""); setColorBrightness(50) }}
                    className="text-white/40 hover:text-white text-[10px] transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })()}

      {/* ── Panel: Font family ──────────────────────────────────────────── */}
      {customizerPanel === "font" && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-72 rounded-2xl bg-black/80 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden">
          <div className="p-4 pb-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2 flex-1 mr-2">
                <Search className="h-3.5 w-3.5 text-white/50 flex-shrink-0" />
                <input
                  value={fontSearch}
                  onChange={e => setFontSearch(e.target.value)}
                  placeholder="Heading font"
                  className="bg-transparent text-white placeholder-white/40 text-sm flex-1 outline-none"
                />
              </div>
              <button onClick={() => setCustomizerPanel(null)} className="text-white/40 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3 text-xs border-b border-white/10 pb-2 mb-1">
              {["All", "Sans", "Serif", "Display"].map(cat => (
                <button key={cat} className="text-white/60 hover:text-white transition-colors font-medium pb-1 border-b-2 border-transparent data-[active=true]:border-white data-[active=true]:text-white"
                  data-active={cat === "All" ? "true" : undefined}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto px-2 py-2">
            {filteredFonts.map(font => (
              <button
                key={font.value}
                onClick={() => { setCustomFont(font.value); setFontSearch("") }}
                className="w-full text-left px-3 py-2.5 rounded-xl text-base hover:bg-white/10 transition-colors flex items-center justify-between"
                style={{ fontFamily: `"${font.value}", sans-serif`, color: customFont === font.value ? "#fff" : "rgba(255,255,255,0.65)" }}
              >
                {font.label}
                {customFont === font.value && <CheckCircle className="h-3.5 w-3.5 text-white flex-shrink-0" />}
              </button>
            ))}
          </div>
          {customFont && (
            <div className="border-t border-white/10 px-4 py-2 flex justify-end">
              <button onClick={() => setCustomFont("")} className="text-white/40 hover:text-white text-xs transition-colors">
                Reset
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Panel: Corner style ─────────────────────────────────────────── */}
      {customizerPanel === "corner" && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-72 rounded-2xl bg-black/80 backdrop-blur-2xl border border-white/10 shadow-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold text-base">Corner style</h3>
            <button onClick={() => setCustomizerPanel(null)} className="text-white/40 hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-white/40 flex-shrink-0" style={{ borderRadius: "0px" }} />
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={customRadius}
                onChange={e => setCustomRadius(Number(e.target.value))}
                className="flex-1 h-1 rounded-full cursor-pointer accent-white"
                style={{ background: `linear-gradient(to right, white ${(customRadius / 1.5) * 100}%, rgba(255,255,255,0.15) 0%)` }}
              />
              <div className="w-5 h-5 border-2 border-white/40 flex-shrink-0 rounded-full" />
            </div>
            <div className="flex justify-between text-white/30 text-[10px] mt-1.5 px-1">
              <span>Sharp</span>
              <span>Round</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Toolbar pill ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 px-2.5 py-2 rounded-[18px] backdrop-blur-2xl bg-black/60 border border-white/10 shadow-2xl">
        {/* Dark / Light mode toggle */}
        <button
          onClick={() => setThemeMode(m => m === "dark" ? "light" : "dark")}
          className={`w-9 h-9 flex items-center justify-center rounded-[12px] transition-all ${themeMode === "light" ? "bg-white text-black" : "text-white/50 hover:text-white hover:bg-white/10"}`}
          title={themeMode === "dark" ? "Mudar para Light" : "Mudar para Dark"}
        >
          <Sun className="h-4 w-4" />
        </button>

        {/* Color */}
        <button
          onClick={() => setCustomizerPanel(customizerPanel === "color" ? null : "color")}
          className={`w-9 h-9 flex items-center justify-center rounded-[12px] transition-all ${customizerPanel === "color" ? "bg-white/20 ring-2 ring-white/30" : "hover:bg-white/10"}`}
          title="Cor do tema"
        >
          <div
            className="w-5 h-5 rounded-full shadow-md"
            style={{ background: `hsl(${computedPrimary || "24 90% 55%"})` }}
          />
        </button>

        {/* Font */}
        <button
          onClick={() => setCustomizerPanel(customizerPanel === "font" ? null : "font")}
          className={`w-9 h-9 flex items-center justify-center rounded-[12px] transition-all font-bold text-base ${customizerPanel === "font" ? "bg-white/20 text-white ring-2 ring-white/30" : "text-white/50 hover:text-white hover:bg-white/10"}`}
          title="Fonte"
          style={customFont ? { fontFamily: `"${customFont}", sans-serif` } : undefined}
        >
          H
        </button>

        {/* Text / body font — same as heading for now */}
        <button
          className="w-9 h-9 flex items-center justify-center rounded-[12px] text-white/50 hover:text-white hover:bg-white/10 transition-all font-medium text-sm"
          title="Fonte do texto"
        >
          T
        </button>

        {/* Corner */}
        <button
          onClick={() => setCustomizerPanel(customizerPanel === "corner" ? null : "corner")}
          className={`w-9 h-9 flex items-center justify-center rounded-[12px] transition-all ${customizerPanel === "corner" ? "bg-white/20 text-white ring-2 ring-white/30" : "text-white/50 hover:text-white hover:bg-white/10"}`}
          title="Arredondamento"
        >
          <div
            className="w-5 h-5 border-[2px] border-current"
            style={{ borderRadius: `${Math.round(customRadius * 8)}px` }}
          />
        </button>
      </div>
    </div>}
    </>
    </EditableSectionProvider>
    </EditableImageProvider>
    </EditableTextProvider>
  )
}
