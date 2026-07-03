
import { useEffect, useRef, useState } from "react"
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Copy,
  Pencil,
  Trash2,
  Play,
  GripVertical,
  Type,
  Image as ImageIcon,
  Megaphone,
  BarChart3,
  MessageSquareQuote,
  Layers,
} from "lucide-react"
import type { PageConfig, PageBlock, BlockType } from "@/lib/studio/studio-types"
import { getBlockDefinition } from "@/lib/studio/block-registry"
import { themePresets } from "@/lib/theme-presets"
import {
  AcademyShowcaseBlock,
  AlertCenterBlockPreview,
  CategoryRowBlock,
  DestaquesRowBlock,
  FeaturedTrailBlock,
  RecommendationsBlock,
  SearchBarBlock,
  UCPromoBlock,
  UniversityHeroBlock,
} from "./block-preview"

interface CanvasAreaProps {
  config: PageConfig
  selectedBlockId: string | null
  onSelectBlock: (id: string | null) => void
  onAddBlock: (type: BlockType, index?: number) => void
  onRemoveBlock: (id: string) => void
  onMoveBlock: (id: string, direction: "up" | "down") => void
  onDuplicateBlock: (id: string) => void
  onDropBlock: (type: BlockType, index: number) => void
  onUpdateBlock: (id: string, props: Record<string, unknown>) => void
  /** Reordena por drag de blocos existentes (origemIndex -> destinoIndex). */
  onReorderBlock?: (fromIndex: number, toIndex: number) => void
  /** Acionado pelo botão "Editar" do toolbar do bloco; pode abrir um drawer. */
  onEditAdvanced?: (blockId: string) => void
  viewport: string
}

const VIEWPORT_WIDTH: Record<string, string> = {
  desktop: "max-w-[1440px]",
  tablet: "max-w-[768px]",
  mobile: "max-w-[375px]",
}

const QUICK_INSERT: { type: BlockType; label: string; icon: React.ElementType; description: string }[] = [
  { type: "text-block", label: "Texto", icon: Type, description: "Parágrafo ou título" },
  { type: "image-text", label: "Imagem + texto", icon: ImageIcon, description: "Conteúdo visual" },
  { type: "video-embed", label: "Vídeo", icon: Play, description: "Embed de vídeo" },
  { type: "cta-button", label: "Botão CTA", icon: Megaphone, description: "Chamada para ação" },
  { type: "stats-bar", label: "Métricas", icon: BarChart3, description: "Números em destaque" },
  { type: "testimonials", label: "Depoimentos", icon: MessageSquareQuote, description: "Citações de pessoas" },
  { type: "separator", label: "Separador", icon: Layers, description: "Linha divisória" },
]

interface AddBlockButtonProps {
  onAdd: (type: BlockType) => void
}

function AddBlockButton({ onAdd }: AddBlockButtonProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    if (open) {
      document.addEventListener("mousedown", onClickOutside)
      document.addEventListener("keydown", onEsc)
      return () => {
        document.removeEventListener("mousedown", onClickOutside)
        document.removeEventListener("keydown", onEsc)
      }
    }
  }, [open])

  return (
    <div className="group relative flex items-center justify-center py-1" ref={ref}>
      <div
        className={`absolute inset-x-8 h-px transition-colors ${
          open ? "bg-violet-500/60" : "bg-transparent group-hover:bg-violet-500/30"
        }`}
        aria-hidden
      />
      <button
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
        className={`relative z-10 flex items-center justify-center w-7 h-7 rounded-full transition-all duration-200 hover:scale-110 ${
          open
            ? "bg-violet-600 text-white shadow-lg shadow-violet-600/40"
            : "bg-transparent text-transparent group-hover:bg-violet-600 group-hover:text-white"
        }`}
        aria-label="Adicionar bloco aqui"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Plus className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute z-30 top-9 left-1/2 -translate-x-1/2 w-72 rounded-xl bg-[#1c1c25] border border-white/10 shadow-2xl py-1 animate-in fade-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="px-3 py-2 text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
            Inserir bloco aqui
          </p>
          <ul className="max-h-72 overflow-y-auto">
            {QUICK_INSERT.map((q) => (
              <li key={q.type}>
                <button
                  role="menuitem"
                  onClick={() => {
                    onAdd(q.type)
                    setOpen(false)
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/5 transition-colors text-left"
                >
                  <span className="h-8 w-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
                    <q.icon className="h-4 w-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-foreground">{q.label}</span>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {q.description}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-white/10 mt-1 pt-1">
            <p className="px-3 py-1 text-[10px] text-gray-600">
              Ou arraste qualquer bloco do painel lateral.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

interface CanvasBlockWrapperProps {
  block: PageBlock
  index: number
  total: number
  isSelected: boolean
  isDragSource: boolean
  onSelect: () => void
  onEdit: () => void
  onMove: (dir: "up" | "down") => void
  onDuplicate: () => void
  onRemove: () => void
  onReorderDragStart: (index: number) => void
  onReorderDragEnd: () => void
  children: React.ReactNode
}

function CanvasBlockWrapper({
  block,
  index,
  total,
  isSelected,
  isDragSource,
  onSelect,
  onEdit,
  onMove,
  onDuplicate,
  onRemove,
  onReorderDragStart,
  onReorderDragEnd,
  children,
}: CanvasBlockWrapperProps) {
  const definition = getBlockDefinition(block.type)
  const label = definition?.label ?? block.type

  function handleDragStart(e: React.DragEvent) {
    e.dataTransfer.setData("application/studio-reorder", String(index))
    e.dataTransfer.effectAllowed = "move"
    onReorderDragStart(index)
  }

  return (
    <div
      className={`group relative rounded-xl transition-all duration-200 ${
        isDragSource ? "opacity-50" : ""
      } ${
        isSelected
          ? "ring-2 ring-violet-500 ring-offset-2 ring-offset-[#0a0a0f]"
          : "hover:ring-1 hover:ring-dashed hover:ring-gray-600"
      }`}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
    >
      {/* Drag handle visível no hover */}
      <button
        type="button"
        draggable
        onDragStart={handleDragStart}
        onDragEnd={onReorderDragEnd}
        onClick={(e) => e.stopPropagation()}
        className={`absolute top-2 left-2 z-30 p-1 rounded-md bg-[#1a1a2e]/80 backdrop-blur-sm border border-white/10 text-gray-400 hover:text-white hover:bg-[#1a1a2e] cursor-grab active:cursor-grabbing transition-opacity duration-200 ${
          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        aria-label={`Mover ${label}`}
        title="Arraste para reordenar"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <div
        className={`absolute -top-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 px-2 py-1 rounded-lg bg-[#1a1a2e] border border-white/10 shadow-xl transition-all duration-200 ${
          isSelected
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto"
        }`}
      >
        <span className="text-[11px] font-medium text-gray-300 px-1.5 mr-1">{label}</span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onMove("up")
          }}
          disabled={index === 0}
          className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Mover para cima"
          title="Mover acima"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onMove("down")
          }}
          disabled={index === total - 1}
          className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Mover para baixo"
          title="Mover abaixo"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <div className="w-px h-4 bg-white/10 mx-0.5" aria-hidden />
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDuplicate()
          }}
          className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Duplicar"
          title="Duplicar"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit()
          }}
          className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Editar"
          title="Editar"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="p-1 rounded text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
          aria-label="Remover"
          title="Remover"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative overflow-hidden rounded-xl">{children}</div>
    </div>
  )
}

interface BlockRendererProps {
  block: PageBlock
  selectedBlockId?: string | null
  onUpdateBlock?: (blockId: string, props: Record<string, unknown>) => void
}

type BlockStat = { label?: string; value?: string }
type BlockTestimonial = { text?: string; avatar?: string; name?: string; role?: string }

type BlockProps = {
  title?: string
  subtitle?: string
  description?: string
  content?: string
  alignment?: "left" | "center" | "right"
  columns?: number
  imagePosition?: string
  imageUrl?: string
  videoUrl?: string
  text?: string
  variant?: string
  stats?: BlockStat[]
  items?: BlockTestimonial[]
  maxItems?: number
  style?: string
  height?: number
  ctaText?: string
  placeholder?: string
  showShortcut?: boolean
  showRecommendations?: boolean
  categoryId?: string
  isFirstRow?: boolean
  trailId?: string
  logoUrl?: string
  backgroundImageUrl?: string
}

function BlockRenderer({ block, selectedBlockId, onUpdateBlock }: BlockRendererProps) {
  const p = block.props as BlockProps
  const isHeroSelected = block.type === "hero" && selectedBlockId === block.id
  const updateHero = (partial: Record<string, unknown>) => {
    if (onUpdateBlock) onUpdateBlock(block.id, { ...p, ...partial })
  }

  switch (block.type) {
    case "hero": {
      const stats = p.stats as { label: string; value: string }[] | undefined
      return (
        <UniversityHeroBlock
          title={p.title as string | undefined}
          subtitle={p.subtitle as string | undefined}
          stats={stats}
          logoUrl={p.logoUrl as string | undefined}
          backgroundImage={p.backgroundImageUrl as string | undefined}
          showRecommendations={p.showRecommendations !== false}
          isEditing={isHeroSelected}
          onTitleChange={(v) => updateHero({ title: v })}
          onSubtitleChange={(v) => updateHero({ subtitle: v })}
          onLogoChange={(v) => updateHero({ logoUrl: v })}
        />
      )
    }

    case "course-carousel":
      return (
        <div className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-1">{p.title || "Carrossel de Cursos"}</h3>
          <p className="text-sm text-muted-foreground mb-4">{p.description || "Descrição"}</p>
          <div className="grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl bg-card overflow-hidden border border-border">
                <div className="aspect-video bg-muted animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-muted rounded w-3/4 animate-pulse" />
                  <div className="h-2.5 bg-muted/70 rounded w-1/2 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "trail-grid":
      return (
        <div className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-1">{p.title || "Grade de Trilhas"}</h3>
          <p className="text-sm text-muted-foreground mb-4">{p.description || "Descrição"}</p>
          <div className={`grid gap-3`} style={{ gridTemplateColumns: `repeat(${p.columns || 3}, 1fr)` }}>
            {Array.from({ length: p.columns || 3 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-card overflow-hidden border border-border">
                <div className="aspect-[4/3] bg-muted animate-pulse" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-muted rounded w-3/4 animate-pulse" />
                  <div className="h-2.5 bg-muted/70 rounded w-full animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "text-block":
      return (
        <div className="p-6" style={{ textAlign: p.alignment || "left" }}>
          {p.title && <h3 className="text-lg font-bold text-foreground mb-2">{p.title}</h3>}
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {p.content || "Conteúdo de texto aqui."}
          </p>
        </div>
      )

    case "image-text": {
      const imageFirst = p.imagePosition !== "right"
      return (
        <div className={`flex gap-6 p-6 ${imageFirst ? "" : "flex-row-reverse"}`}>
          <div className="w-1/2 aspect-[4/3] rounded-xl bg-muted overflow-hidden">
            {p.imageUrl ? (
              <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full animate-pulse" />
            )}
          </div>
          <div className="w-1/2 flex flex-col justify-center">
            <h3 className="text-lg font-bold text-foreground mb-2">{p.title || "Título"}</h3>
            <p className="text-sm text-foreground leading-relaxed">{p.content || "Descrição do conteúdo."}</p>
          </div>
        </div>
      )
    }

    case "video-embed":
      return (
        <div className="p-6">
          {p.title && <h3 className="text-lg font-bold text-foreground mb-3">{p.title}</h3>}
          <div className="aspect-video bg-muted rounded-xl flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                <Play className="h-6 w-6" />
              </div>
              <span className="text-xs">{p.videoUrl || "URL do vídeo"}</span>
            </div>
          </div>
        </div>
      )

    case "cta-button":
      return (
        <div className="p-6" style={{ textAlign: p.alignment || "center" }}>
          <button
            className={`px-8 py-3 rounded-xl text-sm font-semibold transition-colors ${
              p.variant === "outline"
                ? "border border-primary text-primary"
                : p.variant === "ghost"
                  ? "text-primary hover:bg-primary/10"
                  : "bg-primary text-primary-foreground"
            }`}
          >
            {p.text || "Botão CTA"}
          </button>
        </div>
      )

    case "stats-bar": {
      const stats = p.stats ?? []
      return (
        <div className="p-6 flex items-center justify-center gap-12">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      )
    }

    case "testimonials": {
      const items = p.items ?? []
      return (
        <div className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">{p.title || "Depoimentos"}</h3>
          <div className="grid grid-cols-3 gap-4">
            {items.slice(0, 3).map((item, i) => (
              <div key={i} className="p-4 rounded-xl bg-card border border-border">
                <p className="text-sm text-foreground italic mb-3">&ldquo;{item.text}&rdquo;</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/30 text-primary flex items-center justify-center text-xs font-bold">
                    {item.avatar || item.name?.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    case "ranking":
      return (
        <div className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">{p.title || "Ranking"}</h3>
          <div className="space-y-2">
            {Array.from({ length: Math.min(p.maxItems || 5, 5) }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-card border border-border">
                <span className="text-sm font-bold text-primary w-6 text-center">{i + 1}</span>
                <div className="h-3 bg-muted rounded flex-1 animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )

    case "separator":
      return (
        <div className="px-6 py-4">
          <hr
            className="border-border"
            style={{
              borderStyle: p.style === "dashed" ? "dashed" : p.style === "dotted" ? "dotted" : "solid",
            }}
          />
        </div>
      )

    case "spacer":
      return (
        <div
          className="flex items-center justify-center text-muted-foreground text-[10px]"
          style={{ height: p.height || 48 }}
        >
          {p.height || 48}px
        </div>
      )

    case "content-list":
      return (
        <div className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">{p.title || "Lista de Conteúdos"}</h3>
          <div className="space-y-3">
            {Array.from({ length: Math.min(p.maxItems || 3, 4) }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
                <div className="w-16 h-12 rounded-lg bg-muted shrink-0 animate-pulse" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-muted rounded w-3/4 animate-pulse" />
                  <div className="h-2.5 bg-muted/70 rounded w-1/2 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )

    case "single-highlight":
      return (
        <div className="p-6">
          <div className="rounded-2xl bg-card border border-border overflow-hidden">
            <div className="aspect-[21/9] bg-muted animate-pulse" />
            <div className="p-6">
              <h3 className="text-xl font-bold text-foreground mb-3">{p.title || "Conteúdo em Destaque"}</h3>
              <button className="px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
                {p.ctaText || "Iniciar agora"}
              </button>
            </div>
          </div>
        </div>
      )

    case "search-bar":
      return (
        <SearchBarBlock
          placeholder={p.placeholder as string | undefined}
          showShortcut={p.showShortcut !== false}
        />
      )

    case "recommendations-row":
      return (
        <RecommendationsBlock
          title={p.title as string | undefined}
          subtitle={p.subtitle as string | undefined}
        />
      )

    case "academy-category-row":
      return (
        <CategoryRowBlock
          categoryId={(p.categoryId as string) || "recomendada"}
          title={p.title as string | undefined}
          description={p.description as string | undefined}
          isFirstRow={p.isFirstRow as boolean | undefined}
        />
      )

    case "uc-promo":
      return <UCPromoBlock />

    case "academy-showcase":
      return <AcademyShowcaseBlock />

    case "featured-trail":
      return <FeaturedTrailBlock trailId={p.trailId as string | undefined} />

    case "alert-center":
      return (
        <AlertCenterBlockPreview
          title={p.title as string | undefined}
          subtitle={p.subtitle as string | undefined}
        />
      )

    case "destaques-row":
      return <DestaquesRowBlock />

    default:
      return (
        <div className="p-6 text-center text-muted-foreground text-sm">
          Bloco desconhecido: {block.type}
        </div>
      )
  }
}

export function CanvasArea({
  config,
  selectedBlockId,
  onSelectBlock,
  onAddBlock,
  onRemoveBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDropBlock,
  onUpdateBlock,
  onReorderBlock,
  onEditAdvanced,
  viewport,
}: CanvasAreaProps) {
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const [reorderSourceIndex, setReorderSourceIndex] = useState<number | null>(null)

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault()
    const types = e.dataTransfer.types
    if (types.includes("application/studio-reorder")) {
      e.dataTransfer.dropEffect = "move"
    } else {
      e.dataTransfer.dropEffect = "copy"
    }
    setDropIndex(index)
  }

  function handleDragLeave() {
    setDropIndex(null)
  }

  function handleDrop(e: React.DragEvent, index: number) {
    e.preventDefault()
    const reorderSource = e.dataTransfer.getData("application/studio-reorder")
    if (reorderSource !== "" && onReorderBlock) {
      const fromIdx = Number(reorderSource)
      if (!isNaN(fromIdx) && fromIdx !== index && fromIdx + 1 !== index) {
        onReorderBlock(fromIdx, index)
      }
    } else {
      const blockType = e.dataTransfer.getData("application/studio-block") as BlockType
      if (blockType) onDropBlock(blockType, index)
    }
    setDropIndex(null)
    setReorderSourceIndex(null)
  }

  const blocks = config.components
  const theme = config.themeId ? themePresets.find((t) => t.id === config.themeId) : null
  const themeStyle = theme?.vars as React.CSSProperties | undefined

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto bg-muted/30"
      onClick={() => onSelectBlock(null)}
    >
      <div className="min-h-full py-8 px-4">
        <div
          className={`mx-auto transition-all duration-300 ease-in-out min-h-full rounded-xl ${VIEWPORT_WIDTH[viewport] || VIEWPORT_WIDTH.desktop} ${themeStyle ? "bg-background text-foreground" : ""}`}
          style={themeStyle}
        >
          {blocks.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-32 text-center"
              onDragOver={(e) => handleDragOver(e, 0)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 0)}
            >
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
                  dropIndex === 0 ? "bg-violet-600/20 text-violet-400" : "bg-white/5 text-gray-600"
                }`}
              >
                <Plus className="h-8 w-8" />
              </div>
              <p className="text-sm text-gray-500 mb-1">Arraste um bloco do painel lateral</p>
              <p className="text-xs text-gray-600">ou clique em um bloco para adicioná-lo</p>
            </div>
          ) : (
            <div className="space-y-0">
              <div
                onDragOver={(e) => handleDragOver(e, 0)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 0)}
              >
                <div
                  className={`h-1 rounded-full mx-4 transition-colors ${
                    dropIndex === 0 ? "bg-violet-500" : "bg-transparent"
                  }`}
                />
                <AddBlockButton onAdd={(t) => onAddBlock(t, 0)} />
              </div>

              {blocks.map((block, index) => (
                <div key={block.id}>
                  <CanvasBlockWrapper
                    block={block}
                    index={index}
                    total={blocks.length}
                    isSelected={selectedBlockId === block.id}
                    isDragSource={reorderSourceIndex === index}
                    onSelect={() => onSelectBlock(block.id)}
                    onEdit={() =>
                      onEditAdvanced ? onEditAdvanced(block.id) : onSelectBlock(block.id)
                    }
                    onMove={(dir) => onMoveBlock(block.id, dir)}
                    onDuplicate={() => onDuplicateBlock(block.id)}
                    onRemove={() => onRemoveBlock(block.id)}
                    onReorderDragStart={(idx) => setReorderSourceIndex(idx)}
                    onReorderDragEnd={() => setReorderSourceIndex(null)}
                  >
                    <BlockRenderer
                      block={block}
                      selectedBlockId={selectedBlockId}
                      onUpdateBlock={onUpdateBlock}
                    />
                  </CanvasBlockWrapper>

                  <div
                    onDragOver={(e) => handleDragOver(e, index + 1)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, index + 1)}
                  >
                    <div
                      className={`h-1 rounded-full mx-4 transition-colors ${
                        dropIndex === index + 1 ? "bg-violet-500" : "bg-transparent"
                      }`}
                    />
                    <AddBlockButton onAdd={(t) => onAddBlock(t, index + 1)} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
