
import React, { useState, useCallback, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import {
  Pencil,
  BookOpen,
  Users,
  ChevronLeft,
  ChevronRight,
  Play,
  Clock,
  Map as MapIcon,
  ArrowRight,
  CheckCircle,
  GripVertical,
  Trash2,
  Shield,
  X,
  ImagePlus,
  Plus,
} from "lucide-react"
import {
  AcademyShowcase,
  PromoSection,
  TrailCard,
  LandingCustomizerToolbar,
  PALETTE_COLORS,
  FONT_OPTIONS,
  computePrimaryColor,
} from "@smartleader/ui"
import editorStyles from "./studio/canvas/SectionCopyEditor.module.css"
import type { AcademyShowcaseItem } from "@smartleader/ui"
import { parseCopyList } from "@/lib/studio/landing-item-fields"
import { SHOWCASE_ITEMS, resolveShowcaseSource } from "@/lib/studio/showcase-data"
import { OPEN_VIDEO_CONTENT_EVENT } from "@/lib/search-modal-events"
import {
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
import { getAcademyLibrary } from "@/lib/studio/academy-library"
import { useStudioDataVersion } from "@/lib/studio/studio-events"
import { RecommendationsRow } from "@/components/recommendations-row"
import { recommendations } from "@/lib/recommendations-data"
import { TrailDetailView } from "@/components/trail-detail-view"
import { VideoDetailModal } from "@/components/video-detail-modal"
import { UniversityHeroSection } from "@/components/university-hero-section"
import { EditableText, EditableTextProvider, useEditableText, useLandingCopy } from "@/components/editable-text-context"
import { EditableImageProvider, useEditableImage } from "@/components/editable-image-context"
import { IconPicker, renderLucideIcon } from "@/components/studio/icon-picker"
import {
  EditableSection,
  EditLandingItemButton,
  useSectionEditor,
  EditableSectionProvider,
} from "@/components/editable-section-context"
import { getAllProgress } from "@/lib/course-progress"
import { usePreviewActivity } from '@/hooks/use-preview-activity'
import { learningTrails, videoContents, trendingContents, extraContents } from "@/lib/content-data"
import type { LearningTrail, VideoContent } from "@/lib/content-data"
import { AlertCenter } from "@/components/alert-center"
import { LANDING_SECTIONS } from "@/lib/studio/landing-sections"
import {
  contentsFromIds,
  contentsNotIn,
  gridTrailsFromIds,
  trailsFromIds,
  trailsNotIn,
  showcaseIdsFromAcademies,
} from "@/lib/studio/landing-ordered-map"
import {
  buildLandingPageStyle,
  DEFAULT_CUSTOMIZER,
  LIGHT_MODE_CSS_VARS,
  type LandingCustomizerState,
} from "@/lib/landing-customizer"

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
  useStudioDataVersion()
  const trails = trailsFromIds(controlledTrailIds)

  // Pool de trilhas disponíveis para adicionar (não exibidas no momento)
  const availableTrails = useMemo(() => {
    const visible = new Set(trails.map((t) => t.id))
    return trailsNotIn([...visible])
  }, [trails])

  // Mantém activeIdx dentro dos bounds quando trails mudar (ex.: após remover)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mantém activeIdx dentro dos bounds quando a lista de trails encolhe
    if (activeIdx >= trails.length) setActiveIdx(Math.max(0, trails.length - 1))
  }, [activeIdx, trails.length])

  const { edit, selection } = useSectionEditor()
  const selectedItem = selection?.startsWith("featured-trail::") ? selection.split("::")[1] : undefined
  const selectedIndex = trails.findIndex((item) => item.id === selectedItem)
  const visibleIndex = selectedIndex >= 0 ? selectedIndex : Math.min(activeIdx, trails.length - 1)
  const previewActivity = usePreviewActivity()
  const sourceTrail = trails[visibleIndex] ?? trail
  const current = previewActivity ? { ...sourceTrail, progress: previewActivity.progressFor(sourceTrail.id) } : sourceTrail
  const copy = useLandingCopy()
  const currentTags = parseCopyList(copy(`featured-trail.${current.id}.tags`, JSON.stringify(current.tags.map((tag, i) => copy(`featured-trail.${current.id}.tag.${i}`, tag)))), current.tags)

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

  if (trails.length === 0) return studioEditMode ? <div className={editorStyles.root}><p>Nenhuma trilha vinculada.</p><button type="button" className={editorStyles.itemAction} onClick={() => edit?.('featured-trail')}>Selecionar trilhas</button></div> : null
  return (
    <div
      data-editor-item={current.id}
      onClick={() => !studioEditMode && onSelect(current)}
      className={`group relative rounded-2xl overflow-hidden mb-6 ${
        studioEditMode ? "cursor-default" : "cursor-pointer"
      }`}
    >
      {studioEditMode && <EditLandingItemButton sectionId="featured-trail" itemId={current.id} label="detalhes da trilha" />}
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
        {studioEditMode && onTrailIdsChange && (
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

        <div className="absolute bottom-0 left-0 right-0 p-3 @[480px]:p-5 @[768px]:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {currentTags.filter(Boolean).map((tag, i) => (
              <span key={`${current.id}-tag-${i}`} className="text-[10px] font-medium text-white/70 bg-white/10 backdrop-blur-sm rounded-full px-2.5 py-0.5">{tag}</span>
            ))}
          </div>
          <EditableText
            textKey={`featured-trail.${current.id}.title`}
            defaultValue={current.title}
            as="h2"
            className={`block w-full max-w-2xl text-white font-extrabold text-xl @[480px]:text-2xl @[768px]:text-3xl mb-2 text-balance break-words transition-opacity duration-200 ${fading ? "opacity-0" : "opacity-100"}`}
          />
          <EditableText
            textKey={`featured-trail.${current.id}.description`}
            defaultValue={current.description}
            as="p"
            multiline
            className="block w-full max-w-xl text-white/70 text-xs @[480px]:text-sm @[768px]:text-base mb-4 leading-relaxed"
          />
          <div className="flex flex-col gap-3 @[480px]:flex-row @[480px]:flex-wrap @[480px]:items-center @[480px]:gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/60">
              <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 shrink-0" />{current.courses} conteúdos</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 shrink-0" />{current.duration}</span>
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 shrink-0" />{current.enrolled.toLocaleString("pt-BR")} inscritos</span>
            </div>
            <button type="button"
              onClick={(e) => { e.stopPropagation(); if (studioEditMode) edit?.(`featured-trail::${current.id}`); else onSelect(current) }}
              className="flex items-center justify-center gap-2 text-sm font-semibold bg-primary text-primary-foreground rounded-full px-5 py-2 hover:bg-primary/90 transition-colors w-full @[480px]:w-auto">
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
                onClick={() => { goTo(i); if (studioEditMode && selection?.startsWith("featured-trail::")) edit?.(`featured-trail::${trails[i].id}`) }}
                aria-label={`Ir para slide ${i + 1}`}
                aria-current={i === visibleIndex ? "true" : undefined}
                title={`Slide ${i + 1}`}
                className={
                  studioEditMode
                    ? `inline-flex items-center justify-center rounded-full text-[10px] font-semibold transition-all duration-300 border ${
                        i === visibleIndex
                          ? "h-6 w-6 bg-primary text-primary-foreground border-primary"
                          : "h-6 w-6 bg-black/50 text-white/80 border-white/30 hover:bg-black/70 hover:border-white/60"
                      }`
                    : `rounded-full transition-all duration-300 ${
                        i === visibleIndex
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

function EditAcademyCardButton({ academy }: { academy: Academy }) {
  const { edit } = useSectionEditor()
  if (!edit) return null
  return <button type="button" className={editorStyles.itemAction} onClick={(event) => {
    event.stopPropagation()
    const sectionId = event.currentTarget.closest<HTMLElement>("[data-section-id]")?.dataset.sectionId
    if (sectionId) edit(`${sectionId}::${academy.id}`)
  }}>Editar card</button>
}

function LandingTrailCard({ trail, index, studioEditMode, onSelect }: { trail: LearningTrail; index: number; studioEditMode: boolean; onSelect: (trail: LearningTrail) => void }) {
  const previewActivity = usePreviewActivity()
  const copy = useLandingCopy()
  const { edit } = useSectionEditor()
  const { url } = useEditableImage(`featured-trail.${trail.id}.thumbnail`, trail.thumbnail)
  const prefix = `featured-trail.${trail.id}`
  const rawLevel = copy(`${prefix}.level`, trail.level)
  const level = rawLevel === "Iniciante" || rawLevel === "Intermediario" || rawLevel === "Avancado" ? rawLevel : trail.level
  return <div data-editor-item={trail.id}>
    {studioEditMode && <EditLandingItemButton sectionId="learning-trails" itemId={trail.id} label="detalhes da trilha" />}
    <TrailCard thumbnail={url} title={copy(`${prefix}.title`, trail.title)} description={copy(`${prefix}.description`, trail.description)} tags={parseCopyList(copy(`${prefix}.tags`, JSON.stringify(trail.tags.map((tag, i) => copy(`${prefix}.tag.${i}`, tag)))), trail.tags).filter(Boolean)} level={level} courses={trail.courses} duration={trail.duration} enrolled={trail.enrolled} progress={previewActivity?.progressFor(trail.id) ?? trail.progress} index={index} onClick={() => studioEditMode ? edit?.(`learning-trails::${trail.id}`) : onSelect(trail)} />
  </div>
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
  curateMode = false,
  replacePool = [],
  onReplace,
}: {
  academy: Academy; index: number; isEditMode: boolean; isDragging: boolean
  onDragStart: (i: number) => void
  onDragOver: (e: React.DragEvent, i: number) => void
  onDragEnd: () => void
  onClick: (a: Academy) => void
  priorityImage?: boolean; progress?: number
  /** Quando definido, sobrescreve `academy.isMandatory`. */
  isMandatory?: boolean
  /** Em edit/curate mode, callback para remover o card da linha. */
  onRemove?: (a: Academy) => void
  /**
   * Curadoria no Studio (reorderOnly): trocar/remover academia sem edição
   * inline de textos/foto/tags.
   */
  curateMode?: boolean
  /** Academias disponíveis pra substituir esta no slot. */
  replacePool?: Academy[]
  onReplace?: (next: Academy) => void
}) {
  const canCurate = curateMode || isEditMode
  const [replaceOpen, setReplaceOpen] = useState(false)
  const [replaceSearch, setReplaceSearch] = useState("")
  const replaceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!replaceOpen) return
    function onDocClick(e: MouseEvent) {
      if (replaceRef.current && !replaceRef.current.contains(e.target as Node)) {
        setReplaceOpen(false)
      }
    }
    const ownerDocument = replaceRef.current?.ownerDocument ?? document
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") { setReplaceOpen(false); replaceRef.current?.querySelector("button")?.focus() } }
    ownerDocument.addEventListener("mousedown", onDocClick)
    ownerDocument.addEventListener("keydown", onKey)
    return () => { ownerDocument.removeEventListener("mousedown", onDocClick); ownerDocument.removeEventListener("keydown", onKey) }
  }, [replaceOpen])

  const replaceFiltered = useMemo(() => {
    const q = replaceSearch.trim().toLowerCase()
    if (!q) return replacePool
    return replacePool.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.shortDescription.toLowerCase().includes(q),
    )
  }, [replacePool, replaceSearch])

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
    if (!canCurate) onClick(academy)
  }

  return (
    <div
      ref={replaceRef}
      data-editor-item={academy.id}
      draggable={canCurate}
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={`group relative flex flex-col flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer snap-start transition-all duration-300 hover:scale-[1.03] hover:z-10
        ${isDragging ? "opacity-40 scale-95" : ""}
        ${canCurate ? "ring-2 ring-dashed ring-primary/40 hover:ring-primary" : ""}`}
      style={{ aspectRatio: "2/3.9" }}
    >
      {curateMode && <EditAcademyCardButton academy={academy} />}
      {/* Remover da linha (edit ou curadoria Studio) */}
      {canCurate && onRemove && (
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
        role={canCurate ? undefined : "button"}
        tabIndex={canCurate ? -1 : 0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (canCurate) return
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onClick(academy)
          }
        }}
        className={`flex flex-col flex-1 min-h-0 w-full h-full text-left ${canCurate ? "cursor-default" : "cursor-pointer"}`}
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

          {canCurate && (
            <div
              className="absolute top-2 left-2 z-20 flex items-center justify-center h-8 w-8 rounded-xl bg-black/60 backdrop-blur-sm border border-white/20 cursor-grab active:cursor-grabbing"
              title="Arraste para reordenar"
              aria-label="Arraste para reordenar"
            >
              <GripVertical className="h-4 w-4 text-white" />
            </div>
          )}

          {/* Overlay clicável "Trocar foto" — só em modo edit completo. */}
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
              {curateMode && onReplace ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setReplaceOpen((v) => !v)
                  }}
                  className="flex items-center gap-2 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 transition-all duration-300 ease-out rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-zinc-900 shadow-lg"
                  aria-haspopup="menu"
                  aria-expanded={replaceOpen}
                >
                  Trocar academia
                  <ArrowRight className="h-3.5 w-3.5 flex-shrink-0" />
                </button>
              ) : (
                <div className="flex items-center gap-2 translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out">
                  <span className="text-white text-[12px] font-semibold whitespace-nowrap">
                    Entrar nessa academia
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                </div>
              )}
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

      {replaceOpen && curateMode && onReplace ? (
        <div
          className="absolute top-12 left-2 right-2 z-40 rounded-xl border border-border bg-card shadow-2xl overflow-hidden"
          role="menu"
        >
          <div className="p-2 border-b border-border">
            <input
              type="text"
              autoFocus
              value={replaceSearch}
              onChange={(e) => setReplaceSearch(e.target.value)}
              placeholder="Buscar academia..."
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-violet-400/60"
            />
          </div>
          <div className="max-h-[40vh] overflow-y-auto">
            {replaceFiltered.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                Nenhuma academia disponível.
              </p>
            ) : (
              <ul className="py-1">
                {replaceFiltered.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onReplace(a)
                        setReplaceOpen(false)
                        setReplaceSearch("")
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
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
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
    const observer = new ResizeObserver(check)
    observer.observe(el)
    return () => { el.removeEventListener("scroll", check); observer.disconnect() }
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
  curateMode = false,
  hideTitle = false,
  hideSubtitle = false,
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
  /**
   * Studio reorderOnly · permite add/remove/trocar academias sem edição
   * inline de textos/foto.
   */
  curateMode?: boolean
  hideTitle?: boolean
  hideSubtitle?: boolean
}) {
  const { ref: scrollRef, canLeft, canRight, scroll } = useScrollRow()
  const items = useMemo(() => orderedMap[categoryId] ?? [], [orderedMap, categoryId])
  const canCurate = curateMode || isEditMode

  // Pool de academias adicionáveis: todas que ainda não estão na linha
  const available = useMemo(() => {
    const pool = availablePool ?? getAcademyLibrary()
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

  function replaceAcademy(from: Academy, to: Academy) {
    setOrderedMap((prev) => ({
      ...prev,
      [categoryId]: (prev[categoryId] ?? []).map((a) => (a.id === from.id ? to : a)),
    }))
  }

  // Em runtime (sem edit/curate), linha vazia some. Em curadoria, mostramos
  // pelo menos a opção de adicionar para o admin reativar a linha.
  if (items.length === 0 && !canCurate) return null

  return (
    <section className="mb-8">
      <div className="flex items-end justify-between mb-3">
        <div className="flex-1 min-w-0">
          {hideTitle && hideSubtitle ? null : isEditMode ? (
            <div className="flex flex-col gap-1.5">
              {!hideTitle ? (
                <div className="flex items-center gap-2">
                  <Pencil className="h-3 w-3 text-primary flex-shrink-0" />
                  <input type="text" value={title} onChange={(e) => onTitleChange(categoryId, e.target.value)}
                    className="text-foreground text-lg font-bold bg-transparent border-b border-primary/50 focus:border-primary outline-none w-full py-0.5 transition-colors"
                    aria-label={`Editar titulo da categoria ${title}`} />
                </div>
              ) : null}
              {!hideSubtitle ? (
                <div className="flex items-center gap-2 pl-5">
                  <input type="text" value={description} onChange={(e) => onDescriptionChange(categoryId, e.target.value)}
                    className="text-muted-foreground text-xs bg-transparent border-b border-muted-foreground/30 focus:border-primary/50 outline-none w-full py-0.5 transition-colors"
                    aria-label={`Editar descricao da categoria ${title}`} />
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {!hideTitle ? <h2 className="text-foreground text-lg font-bold">{title}</h2> : null}
              {!hideSubtitle ? <p className="text-muted-foreground text-xs">{description}</p> : null}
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
                curateMode={curateMode}
                isDragging={dragState?.catId === categoryId && dragState?.index === index}
                onDragStart={(i) => onDragStart(i, categoryId)}
                onDragOver={(e, i) => onDragOver(e, i, categoryId)}
                onDragEnd={onDragEnd} onClick={onSelect}
                priorityImage={isFirstRow && index < 4}
                progress={progressMap?.[academy.id] ?? 0}
                onRemove={canCurate ? removeAcademy : undefined}
                replacePool={available}
                onReplace={curateMode ? (next) => replaceAcademy(academy, next) : undefined}
              />
            </div>
          ))}
          {canCurate && available.length > 0 && (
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
    const ownerDocument = containerRef.current?.ownerDocument ?? document
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); containerRef.current?.querySelector("button")?.focus() } }
    ownerDocument.addEventListener("mousedown", onDocClick)
    ownerDocument.addEventListener("keydown", onKey)
    return () => { ownerDocument.removeEventListener("mousedown", onDocClick); ownerDocument.removeEventListener("keydown", onKey) }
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
        <span className="text-sm font-semibold">Adicionar uma academia</span>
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

/**
 * Botão "+ Adicionar academia" da barra de curadoria do showcase. Chip, não
 * tile: a fileira aqui é um controle, não uma segunda galeria de cards.
 */
function AddAcademyChip({
  available,
  onAdd,
}: {
  available: Academy[]
  onAdd: (academy: Academy) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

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
    const ownerDocument = containerRef.current?.ownerDocument ?? document
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); containerRef.current?.querySelector("button")?.focus() } }
    ownerDocument.addEventListener("mousedown", onDocClick)
    ownerDocument.addEventListener("keydown", onKey)
    return () => { ownerDocument.removeEventListener("mousedown", onDocClick); ownerDocument.removeEventListener("keydown", onKey) }
  }, [open])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return available
    return available.filter((a) => a.name.toLowerCase().includes(q))
  }, [available, search])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-violet-400/60 px-2.5 py-1 text-xs font-medium text-violet-300 hover:border-violet-400 hover:bg-violet-500/10"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Plus className="h-3 w-3" />
        Adicionar academia
      </button>
      {open ? (
        <div
          className="absolute top-8 left-0 z-40 w-64 rounded-xl border border-border bg-card shadow-2xl overflow-hidden"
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
          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                Nenhum resultado.
              </li>
            ) : (
              filtered.map((academy) => (
                <li key={academy.id}>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-foreground/5"
                    onClick={() => {
                      onAdd(academy)
                      setOpen(false)
                      setSearch("")
                    }}
                  >
                    <span className="text-xs font-medium text-foreground truncate">
                      {academy.name}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

function AddContentTile({
  available,
  onAdd,
}: {
  available: VideoContent[]
  onAdd: (content: VideoContent) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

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
    const ownerDocument = containerRef.current?.ownerDocument ?? document
    function onKey(event: KeyboardEvent) { if (event.key === "Escape") { setOpen(false); containerRef.current?.querySelector("button")?.focus() } }
    ownerDocument.addEventListener("mousedown", onDocClick)
    ownerDocument.addEventListener("keydown", onKey)
    return () => { ownerDocument.removeEventListener("mousedown", onDocClick); ownerDocument.removeEventListener("keydown", onKey) }
  }, [open])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return available
    return available.filter((item) => item.title.toLowerCase().includes(q))
  }, [available, search])

  return (
    <div
      ref={containerRef}
      className="relative flex-shrink-0 w-[80vw] sm:w-[340px] md:w-[380px] snap-start"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex flex-col items-center justify-center w-full aspect-[16/9] rounded-2xl border-2 border-dashed border-violet-400/50 hover:border-violet-400 bg-violet-500/5 hover:bg-violet-500/10 text-violet-300 hover:text-violet-200 transition-colors gap-2"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-violet-500/15 border border-violet-400/40">
          <Plus className="h-6 w-6" />
        </div>
        <span className="text-sm font-semibold">Adicionar conteúdo</span>
        <span className="text-[11px] text-violet-300/70">
          {available.length} disponíve{available.length === 1 ? "l" : "is"}
        </span>
      </button>
      {open ? (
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
              placeholder="Buscar conteúdo..."
              className="w-full px-3 py-2 text-xs rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-violet-400/60"
            />
          </div>
          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                Nenhum resultado.
              </li>
            ) : (
              filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-foreground/5"
                    onClick={() => {
                      onAdd(item)
                      setOpen(false)
                      setSearch("")
                    }}
                  >
                    <span className="relative h-8 w-12 rounded-md overflow-hidden bg-muted shrink-0">
                      <Image
                        src={item.thumbnail}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    <span className="text-xs font-medium text-foreground truncate">
                      {item.title}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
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
// Showcase defaults are shared with the contextual editor.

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
export function AcademyShowcaseSection({
  onSelectAcademy,
  curateMode = false,
  itemIds,
  onItemIdsChange,
  imageOverrides,
  academyLibrary,
}: {
  imageOverrides?: Record<string, string>
  academyLibrary?: Academy[]
  onSelectAcademy: (a: Academy) => void
  curateMode?: boolean
  itemIds?: string[]
  onItemIdsChange?: (next: string[]) => void
}) {
  /* Hooks em ordem fixa · todos os useEditableText precisam ser chamados no
     top-level (rules of hooks). Um por override de texto persistido no studio. */
  const { value: titleLine1, isHidden: title1Hidden } = useEditableText(
    "showcase.title.line1",
    "A academia certa",
  )
  const { value: titleLine2, isHidden: title2Hidden } = useEditableText(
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

  const effectiveIds =
    itemIds ?? SHOWCASE_ITEMS.map((item) => item.id)

  const sources = effectiveIds
    .map((id) => resolveShowcaseSource(id, academyLibrary))
    .filter((s): s is (typeof SHOWCASE_ITEMS)[number] => s !== null)

  const copy = useLandingCopy()
  const { edit, selection } = useSectionEditor()
  const [activeIndex, setActiveIndex] = useState(0)
  const selectedItem = selection?.startsWith("academy-showcase::") ? selection.split("::")[1] : undefined
  const selectedIndex = sources.findIndex((item) => item.id === selectedItem)
  const visibleIndex = selectedIndex >= 0 ? selectedIndex : Math.min(activeIndex, sources.length - 1)
  const activeSource = sources[visibleIndex]
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (curateMode || paused || sources.length < 2) return
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % sources.length), 5000)
    return () => window.clearInterval(timer)
  }, [curateMode, paused, sources.length])
  const items: AcademyShowcaseItem[] = sources.map((item) => ({
    id: item.id,
    sidebarLabel: copy(`showcase.sidebar.item.${item.id}`, sidebarOverrides[item.id] ?? item.sidebarLabel),
    eyebrow: copy(`showcase.item.${item.id}.eyebrow`, item.academyLabel),
    name: copy(`showcase.item.${item.id}.name`, item.name),
    role: copy(`showcase.item.${item.id}.role`, item.role),
    image: imageOverrides?.[`showcase.item.${item.id}.image`] ?? item.image,
    tasks: parseCopyList(copy(`showcase.item.${item.id}.tasks`, JSON.stringify(item.tasks)), item.tasks).filter(Boolean),
    stats: item.stats,
  }))

  const usedSlugs = new Set(sources.map((s) => s.slug))
  const availableToAdd = getAcademyLibrary().filter((a) => !usedSlugs.has(a.slug))

  const handleSelect = useCallback(
    (item: AcademyShowcaseItem) => {
      const source = resolveShowcaseSource(item.id, academyLibrary)
      if (!source) return
      const academy = (academyLibrary ?? getAcademyLibrary()).find((a) => a.slug === source.slug)
      if (academy) onSelectAcademy(academy)
    },
    [onSelectAcademy, academyLibrary],
  )

  function addShowcaseAcademy(academy: Academy) {
    onItemIdsChange?.([...effectiveIds, ...showcaseIdsFromAcademies([academy])])
  }

  function removeShowcaseId(id: string) {
    if (effectiveIds.length <= 1) return
    onItemIdsChange?.(effectiveIds.filter((x) => x !== id))
  }

  return (
    <div
      className="mt-4 mb-16 w-full min-w-0 overflow-hidden"
      data-editor-item={activeSource?.id}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false) }}
    >
      {curateMode && activeSource && <EditLandingItemButton sectionId="academy-showcase" itemId={activeSource.id} label={`card e conteúdos de ${activeSource.sidebarLabel}`} />}
      <AcademyShowcase
        items={items}
        autoplayMs={curateMode ? 0 : 5000}
        activeIndex={visibleIndex}
        onActiveChange={(index) => { setActiveIndex(index); if (curateMode && selection?.startsWith("academy-showcase::")) edit?.(`academy-showcase::${sources[index].id}`) }}
        title={title1Hidden ? "" : titleLine1}
        titleSecondary={title2Hidden ? undefined : titleLine2}
        sidebarEyebrow={sidebarEyebrow}
        infoCardTitle={infoCardTitle}
        ctaLabel={ctaLabel}
        onSelect={(item) => curateMode ? edit?.(`academy-showcase::${item.id}`) : handleSelect(item)}
      />
      {/* Chips, e não um "+" inline no fim da lista lateral como nas CategoryRow:
          a lista de academias do showcase vive dentro do AcademyShowcase, que não
          expõe slot. Ver .sml-ui-pending/2026-09-07-academy-showcase-sidebar-footer.md */}
      {curateMode && onItemIdsChange ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Academias no showcase ({sources.length})
          </span>
          {sources.map((item) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card pl-2.5 pr-1 py-1 text-xs text-foreground"
            >
              {sidebarOverrides[item.id] ?? item.sidebarLabel}
              <button
                type="button"
                className="inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/10 hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={`Remover ${item.sidebarLabel} do showcase`}
                title={
                  effectiveIds.length <= 1
                    ? "O showcase precisa de pelo menos uma academia"
                    : `Remover ${item.sidebarLabel}`
                }
                onClick={() => removeShowcaseId(item.id)}
                disabled={effectiveIds.length <= 1}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {availableToAdd.length > 0 ? (
            <AddAcademyChip available={availableToAdd} onAdd={addShowcaseAcademy} />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

// ─── UC Value Proposition Section ────────────────────────────────────────────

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
  const { url: mediaImage } = useEditableImage("promo.media", "")
  /* Hooks em ordem fixa · cada chamada de useEditableText e um hook React,
     entao precisamos declarar todos no top-level (rules of hooks) antes de
     montar o features array que passa pro PromoSection. */
  const { value: title, isHidden: titleHidden } = useEditableText(
    "promo.h2",
    "A plataforma de aprendizado corporativo",
  )
  const { value: eyebrow, isHidden: eyebrowHidden } = useEditableText(
    "promo.eyebrow",
    "Universidade Corporativa",
  )
  const { value: headline, isHidden: headlineHidden } = useEditableText(
    "promo.h3",
    "Aprenda onde e\nquando quiser",
  )
  const { value: description, isHidden: descriptionHidden } = useEditableText(
    "promo.description",
    "Conteúdos premium disponíveis em qualquer hora e dispositivo para toda a sua equipe.",
  )
  const { value: feature1Title, isHidden: feature1TitleHidden } = useEditableText(
    "promo.feature1.title",
    "Trilhas e conteúdos integrados",
  )
  const { value: feature1Desc, isHidden: feature1DescHidden } = useEditableText(
    "promo.feature1.desc",
    "Combinamos cursos, vídeos e práticas em jornadas estruturadas do básico ao avançado para toda a organização.",
  )
  const { value: feature2Title, isHidden: feature2TitleHidden } = useEditableText(
    "promo.feature2.title",
    "Segurança e privacidade",
  )
  const { value: feature2Desc, isHidden: feature2DescHidden } = useEditableText(
    "promo.feature2.desc",
    "Dados protegidos com criptografia de ponta e controles de acesso por consentimento explícito dos colaboradores.",
  )

  return (
    <PromoSection
      className="uc-animate uc-fade-up uc-delay-4"
      title={titleHidden ? "" : title}
      eyebrow={eyebrowHidden ? "" : eyebrow}
      headline={headlineHidden ? "" : headline}
      description={descriptionHidden ? "" : description}
      media={mediaImage ? <img src={mediaImage} alt="" /> :
        <video autoPlay loop muted playsInline>
          <source src="/videos/lideranca.mp4" type="video/mp4" />
        </video>
      }
      features={[
        {
          icon: <UCPromoFeatureIcon tileId="feature1" defaultIconName="Layers" />,
          title: feature1TitleHidden ? "" : feature1Title,
          description: feature1DescHidden ? "" : feature1Desc,
        },
        {
          icon: <UCPromoFeatureIcon tileId="feature2" defaultIconName="Shield" />,
          title: feature2TitleHidden ? "" : feature2Title,
          description: feature2DescHidden ? "" : feature2Desc,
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
  curateMode = false,
  onRemove,
}: {
  content: VideoContent
  priority: boolean
  onSelectContent: (c: VideoContent) => void
  curateMode?: boolean
  onRemove?: (content: VideoContent) => void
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
      data-editor-item={content.id}
      onClick={() => {
        if (curateMode) return
        if (!isEditing) onSelectContent(content)
      }}
      className={`group/card relative flex-shrink-0 w-[80vw] sm:w-[340px] md:w-[380px] rounded-2xl overflow-hidden snap-start transition-transform duration-300 hover:scale-[1.02] ${
        isEditing || curateMode ? "cursor-default" : "cursor-pointer"
      }`}
    >
      {curateMode && <EditLandingItemButton sectionId="academy-destaques" itemId={content.id} label="detalhes do conteúdo" />}
      {curateMode && onRemove ? (
        <button
          type="button"
          className="absolute top-2 right-2 z-30 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-black/70 text-white border border-white/20 hover:bg-red-600 hover:border-red-400 backdrop-blur-md shadow-xl"
          aria-label={`Remover ${content.title}`}
          onClick={(e) => {
            e.stopPropagation()
            onRemove(content)
          }}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ) : null}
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

export function AcademyDestaquesRow({
  onSelectContent,
  curateMode = false,
  itemIds,
  onItemIdsChange,
}: {
  onSelectContent: (c: VideoContent) => void
  curateMode?: boolean
  itemIds?: string[]
  onItemIdsChange?: (next: string[]) => void
}) {
  const { ref, canLeft, canRight, scroll } = useScrollRow()
  useStudioDataVersion()
  const items = contentsFromIds(itemIds)
  const available = useMemo(
    () => contentsNotIn(items.map((item) => item.id)),
    [items],
  )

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
          {items.map((content, idx) => (
            <AcademyDestaqueCard
              key={content.id}
              content={content}
              priority={idx < 3}
              onSelectContent={onSelectContent}
              curateMode={curateMode}
              onRemove={
                curateMode && onItemIdsChange
                  ? (next) =>
                      onItemIdsChange(
                        items
                          .filter((item) => item.id !== next.id)
                          .map((item) => item.id),
                      )
                  : undefined
              }
            />
          ))}
          {curateMode && onItemIdsChange && available.length > 0 ? (
            <AddContentTile
              available={available}
              onAdd={(content) =>
                onItemIdsChange([...items.map((item) => item.id), content.id])
              }
            />
          ) : null}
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
                  const academy = getAcademyLibrary().find((a) => a.slug === item.academySlug)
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
  academyLibrary?: Academy[]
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
  /**
   * Modo studio reduzido: apenas reordenar seções (sem edição inline de
   * textos, imagens ou cards). O customizer flutuante permanece visível
   * salvo se `hideCustomizer` for true.
   */
  reorderOnlyMode?: boolean
  /** Canvas do Studio · bloco aberto no editor, desenha o anel de seleção. */
  selectedSectionId?: string | null
  /** Canvas do Studio · abre o editor exclusivo do bloco no rail. */
  onEditSection?: (sectionId: string) => void
  /** Canvas do Studio · rola/pulsa o bloco no preview. */
  onLocateSection?: (sectionId: string) => void
  /** Esconde a toolbar flutuante de tema/cor/fonte/bordas (ex.: wizard de criação). */
  hideCustomizer?: boolean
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
  /**
   * Modo controlado: IDs das trilhas do grid `learning-trails`. Chave própria,
   * separada do carrossel em destaque. Default: `learningTrails.slice(1)`.
   */
  controlledGridTrailIds?: string[]
  /** Modo controlado: paleta / fonte / cantos do customizer flutuante. */
  controlledCustomizer?: LandingCustomizerState
  onCustomizerChange?: (next: LandingCustomizerState) => void
  controlledHiddenTextKeys?: string[]
  controlledShowcaseAcademyIds?: string[]
  onShowcaseAcademyIdsChange?: (next: string[]) => void
  /** IDs dos cards em Conteúdos em destaque. Default: 10 primeiros de `videoContents`. */
  controlledFeaturedContentIds?: string[]
  onFeaturedContentIdsChange?: (next: string[]) => void
}

const DEFAULT_FEATURE_FLAGS = { recommendations: false } as const

export function UniversityLanding({
  academyLibrary,
  onSelectAcademy, company, isEditMode = false,
  customLogoUrl, onUploadLogo, alertStateActive = false,
  controlledCategoryNames, onCategoryNamesChange,
  controlledCategoryDescs, onCategoryDescsChange,
  controlledOrderedMap, onOrderedMapChange,
  hideEditBanner = false,
  reorderOnlyMode = false,
  hideCustomizer = false,
  selectedSectionId = null,
  onEditSection,
  onLocateSection,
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
  controlledGridTrailIds,
  controlledCustomizer, onCustomizerChange,
  controlledHiddenTextKeys,
  controlledShowcaseAcademyIds, onShowcaseAcademyIdsChange,
  controlledFeaturedContentIds, onFeaturedContentIdsChange,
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
  const [internalFeatureFlags] = useState<{ recommendations?: boolean }>(
    DEFAULT_FEATURE_FLAGS,
  )
  const effectiveFeatureFlags = useMemo(
    () => ({
      ...DEFAULT_FEATURE_FLAGS,
      ...(controlledFeatureFlags ?? internalFeatureFlags),
      recommendations: false,
    }),
    [controlledFeatureFlags, internalFeatureFlags],
  )
  const recommendationsEnabled = effectiveFeatureFlags.recommendations !== false
  const inlineEditEnabled = isEditMode && !reorderOnlyMode
  const customizerEnabled = !hideCustomizer && (inlineEditEnabled || reorderOnlyMode)
  const sectionReorderEnabled = isEditMode || reorderOnlyMode
  /** Curadoria de academias nas linhas · ligada no Studio (reorderOnly). */
  const academyCurateEnabled = reorderOnlyMode || inlineEditEnabled

  // ── Customizer ────────────────────────────────────────────────────────────
  const [internalCustomizer, setInternalCustomizer] = useState<LandingCustomizerState>({})
  const effectiveCustomizer = controlledCustomizer ?? internalCustomizer
  const baseColor = effectiveCustomizer.baseColor ?? ""
  const colorBrightness = effectiveCustomizer.colorBrightness ?? DEFAULT_CUSTOMIZER.colorBrightness
  const customFont = effectiveCustomizer.customFont ?? ""
  const customRadius = effectiveCustomizer.customRadius ?? DEFAULT_CUSTOMIZER.customRadius
  const themeMode = effectiveCustomizer.themeMode ?? DEFAULT_CUSTOMIZER.themeMode
  const updateCustomizer = useCallback(
    (patch: Partial<LandingCustomizerState>) => {
      const next = { ...effectiveCustomizer, ...patch }
      onCustomizerChange?.(next)
      setInternalCustomizer(next)
    },
    [effectiveCustomizer, onCustomizerChange],
  )
  const [customizerPanel,  setCustomizerPanel]  = useState<"color" | "font" | "corner" | null>(null)
  const [fontSearch,       setFontSearch]       = useState("")
  const customizerRef = useRef<HTMLDivElement>(null)

  const allAcademyIds = useMemo(() => {
    const ids = new Set<string>()
    for (const arr of Object.values(orderedMap)) for (const a of arr) ids.add(a.id)
    return Array.from(ids)
  }, [orderedMap])
  const previewActivity = usePreviewActivity()
  const progressMap = useMemo(() => previewActivity ? Object.fromEntries(allAcademyIds.map((id) => [id, previewActivity.progressFor(id)])) : getAllProgress(allAcademyIds), [allAcademyIds, previewActivity])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- limpa o dragState quando sai da curadoria
  useEffect(() => { if (!academyCurateEnabled) setDragState(null) }, [academyCurateEnabled])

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
    const ownerDocument = customizerRef.current?.ownerDocument ?? document
    ownerDocument.addEventListener("mousedown", handler)
    return () => ownerDocument.removeEventListener("mousedown", handler)
  }, [customizerPanel])

  const computedPrimary = useMemo(
    () => computePrimaryColor(baseColor, colorBrightness),
    [baseColor, colorBrightness],
  )

  // Light/Dark mode: no learner, aplica vars em html/body (page.tsx). No studio
  // (reorderOnlyMode), fica escopado ao .uc-page-wrapper via pageCustomStyle.
  useEffect(() => {
    if (reorderOnlyMode) return

    const html = document.documentElement
    const body = document.body
    const allKeys = Object.keys(LIGHT_MODE_CSS_VARS)

    if (themeMode === "light") {
      for (const [key, val] of Object.entries(LIGHT_MODE_CSS_VARS)) {
        const resolved =
          key === "--primary" || key === "--ring" || key === "--sidebar-ring"
            ? computedPrimary || val
            : val
        html.style.setProperty(key, resolved)
        body.style.setProperty(key, resolved)
      }
    } else {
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
  }, [themeMode, computedPrimary, reorderOnlyMode])

  const pageCustomStyle = useMemo(
    () =>
      buildLandingPageStyle({
        computedPrimary,
        customRadius,
        customFont,
        themeMode,
        scopedLightMode: reorderOnlyMode,
      }),
    [computedPrimary, customFont, customRadius, themeMode, reorderOnlyMode],
  )


  const [internalCategoryNames, setInternalCategoryNames] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {}; for (const c of activeCategories) m[c.id] = c.name; return m
  })
  const [internalCategoryDescs, setInternalCategoryDescs] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {}; for (const c of activeCategories) m[c.id] = c.description; return m
  })

  useEffect(() => {
    // Reseta apenas o state INTERNO; o controlador externo (studio) preserva
    // suas próprias overrides via `controlledCategoryNames`/`controlledCategoryDescs`.
    /* eslint-disable react-hooks/set-state-in-effect -- ressincroniza o state interno quando empresa/categorias mudam (reset controlado por prop) */
    setInternalOrderedMap(buildOrderedMap())
    const nameMap: Record<string, string> = {}
    const descMap: Record<string, string> = {}
    for (const cat of activeCategories) { nameMap[cat.id] = cat.name; descMap[cat.id] = cat.description }
    setInternalCategoryNames(nameMap); setInternalCategoryDescs(descMap)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [activeCategories, buildOrderedMap])

  // Em modo controlado, sobrescreve o state interno por nome/descrição passados
  // pelo studio. Caímos no internal apenas se nada for passado.
  const categoryNames = useMemo(
    () =>
      controlledCategoryNames !== undefined
        ? { ...internalCategoryNames, ...controlledCategoryNames }
        : internalCategoryNames,
    [controlledCategoryNames, internalCategoryNames],
  )
  const categoryDescs = useMemo(
    () =>
      controlledCategoryDescs !== undefined
        ? { ...internalCategoryDescs, ...controlledCategoryDescs }
        : internalCategoryDescs,
    [controlledCategoryDescs, internalCategoryDescs],
  )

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
  }, [dragState, setOrderedMap])
  const handleDragEnd = useCallback(() => setDragState(null), [])

  /** Smartleader (tema default): mantém a capa atual. Demais empresas: banner contextual (`heroImage` em academy-data). */
  const isSmartleaderDefault = company == null || company.theme === "default"
  const heroBannerSrc =
    isSmartleaderDefault ? "/images/university-hero-person.png" : (company.heroImage ?? "/images/university-hero-person.png")
  const heroObjectPosition = isSmartleaderDefault ? "60% center" : "center"

  // Computa a ordem efetiva das seções para passar ao SectionProvider
  // (necessário para que setas up/down do EditableSection saibam o índice).
  const visibleCategoriesForOrder = activeCategories.filter(
    (cat) =>
      cat.id !== "lideranca-gestao" &&
      cat.id !== "pessoas-cultura" &&
      cat.id !== "operacoes" &&
      cat.id !== "continue",
  )
  /* Ordem canônica = LANDING_SECTIONS (mesmo catálogo do painel Design).
     Categorias extras do tema (fora do catálogo) entram no fim. */
  const defaultSectionOrder = useMemo(() => {
    const catalogIds = LANDING_SECTIONS.map((s) => s.id)
    const catalogCatIds = new Set(
      catalogIds.filter((id) => id.startsWith("category.")).map((id) => id.slice("category.".length)),
    )
    const extraCats = visibleCategoriesForOrder
      .map((cat) => `category.${cat.id}`)
      .filter((id) => !catalogCatIds.has(id.slice("category.".length)))
    return [...catalogIds, ...extraCats]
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
      isEditing={inlineEditEnabled}
      overrides={controlledTextOverrides}
      onOverridesChange={onTextOverridesChange}
      hiddenKeys={controlledHiddenTextKeys}
    >
    <EditableImageProvider
      isEditing={inlineEditEnabled}
      overrides={controlledContentImageOverrides}
      onOverridesChange={onContentImageOverridesChange}
    >
    <EditableSectionProvider
      isEditing={sectionReorderEnabled}
      reorderOnly={reorderOnlyMode}
      visibility={controlledSectionVisibility}
      onVisibilityChange={onSectionVisibilityChange}
      orderedSectionIds={effectiveSectionOrder}
      onSectionOrderChange={onSectionOrderChange}
      selectedSectionId={selectedSectionId}
      onEditSection={onEditSection}
      onLocateSection={onLocateSection}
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
          hideTitle={controlledHiddenTextKeys?.includes("hero.title")}
          hideSubtitle={controlledHiddenTextKeys?.includes("hero.subtitle")}
          stats={controlledHeroStats}
          isEditing={inlineEditEnabled}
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
        className={`relative z-10 px-4 md:px-8 pb-12 mx-auto w-full max-w-[1440px] ${
          inlineEditEnabled ? "mt-6" : "mt-0 @[768px]:-mt-[95px]"
        }`}
      >

        {/* Edit mode banner */}
        {inlineEditEnabled && !hideEditBanner && (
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
            const displayName = categoryNames[cat.id] ?? cat.name
            renderers[id] = {
              label: displayName,
              node: (
                <div
                  className={`uc-animate uc-fade-up uc-delay-${Math.min(catIndex + 3, 7)}`}
                >
                  <CategoryRow
                    isFirstRow={catIndex === 0}
                    categoryId={cat.id}
                    title={displayName}
                    description={categoryDescs[cat.id] ?? cat.description}
                    hideTitle={controlledHiddenTextKeys?.includes(
                      `row.category.${cat.id}.title`,
                    )}
                    hideSubtitle={controlledHiddenTextKeys?.includes(
                      `row.category.${cat.id}.subtitle`,
                    )}
                    onSelect={onSelectAcademy}
                    isEditMode={inlineEditEnabled}
                    curateMode={academyCurateEnabled}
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
            node: (
              <AcademyShowcaseSection
                academyLibrary={academyLibrary}
                onSelectAcademy={onSelectAcademy}
                curateMode={academyCurateEnabled}
                imageOverrides={controlledContentImageOverrides}
                itemIds={controlledShowcaseAcademyIds}
                onItemIdsChange={onShowcaseAcademyIdsChange}
              />
            ),
          }
          if (learningTrails.length > 0) {
            renderers["featured-trail"] = {
              label: "Trilha em destaque",
              node: (
                <div className="mb-8 uc-animate uc-fade-up uc-delay-5">
                  <EditableText
                    textKey="featured-trail.sectionTitle"
                    defaultValue="Trilha em destaque"
                    as="h2"
                    className="text-foreground text-lg font-bold mb-1"
                  />
                  <EditableText
                    textKey="featured-trail.sectionSubtitle"
                    defaultValue="A jornada principal para começar agora"
                    as="p"
                    className="text-muted-foreground text-xs mb-4"
                  />
                  <FeaturedTrailCard
                    trail={learningTrails[0]}
                    onSelect={setSelectedTrail}
                    studioEditMode={academyCurateEnabled}
                    controlledTrailIds={controlledFeaturedTrailIds}
                    onTrailIdsChange={onFeaturedTrailIdsChange}
                  />
                </div>
              ),
            }
          }
          renderers["academy-destaques"] = {
            label: "Conteúdos em destaque",
            node: (
              <AcademyDestaquesRow
                onSelectContent={setSelectedContent}
                curateMode={academyCurateEnabled}
                itemIds={controlledFeaturedContentIds}
                onItemIdsChange={onFeaturedContentIdsChange}
              />
            ),
          }

          renderers["learning-trails"] = {
            label: "Trilhas de Aprendizado",
            node: (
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
                <div className="grid grid-cols-1 @[480px]:grid-cols-2 @[900px]:grid-cols-4 gap-3 md:gap-4">
                  {gridTrailsFromIds(controlledGridTrailIds).map((trail, idx) => (
                    <LandingTrailCard key={trail.id} trail={trail} index={idx} studioEditMode={reorderOnlyMode} onSelect={setSelectedTrail} />
                  ))}
                </div>
              </section>
            ),
          }

          /* Default = LANDING_SECTIONS (painel Design) ∩ renderers disponíveis.
             Categorias extras do tema entram no fim. */
          const catalogRest = LANDING_SECTIONS.map((s) => s.id).filter(
            (id) => id !== "hero" && Boolean(renderers[id]),
          )
          const extraIds = Object.keys(renderers).filter((id) => !catalogRest.includes(id))
          const defaultOrder = [...catalogRest, ...extraIds]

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

    {customizerEnabled && (
      <div
        ref={customizerRef}
        className={`fixed left-1/2 -translate-x-1/2 z-[200] ${reorderOnlyMode ? "bottom-[88px]" : "bottom-6"}`}
        style={{ pointerEvents: "auto" }}
      >
        <LandingCustomizerToolbar
          activePanel={customizerPanel}
          onPanelChange={setCustomizerPanel}
          customizer={effectiveCustomizer}
          onCustomizerChange={updateCustomizer}
          reorderOnlyMode={reorderOnlyMode}
          fontSearch={fontSearch}
          onFontSearchChange={setFontSearch}
          paletteColors={PALETTE_COLORS}
          fontOptions={FONT_OPTIONS}
          computedPrimary={computedPrimary}
        />
      </div>
    )}
    </>
    </EditableSectionProvider>
    </EditableImageProvider>
    </EditableTextProvider>
  )
}
