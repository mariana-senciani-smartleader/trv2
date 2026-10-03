
import {
  PanelLeftClose,
  PanelLeft,
  Play,
  LayoutPanelLeft,
  Image as ImageIcon,
  Type,
  BookOpen,
  Route,
  BarChart3,
  Search,
  Users,
} from "lucide-react"
import { BLOCK_CATALOG } from "@/lib/studio/block-registry"
import type { BlockType } from "@/lib/studio/studio-types"

const UNIVERSIDADE_ITEMS: { label: string; type: BlockType; icon: React.ElementType }[] = [
  { label: "Big Banner (Hero)", type: "hero", icon: ImageIcon },
  { label: "Métricas", type: "stats-bar", icon: BarChart3 },
  { label: "Barra de Pesquisa", type: "search-bar", icon: Search },
  { label: "Recomendações do time", type: "recommendations-row", icon: Users },
  { label: "Linha de Academias", type: "academy-category-row", icon: BookOpen },
]

const SCENE_ITEMS: { label: string; type: BlockType; icon: React.ElementType }[] = [
  { label: "Vídeo", type: "video-embed", icon: Play },
  { label: "Flash Card", type: "single-highlight", icon: BookOpen },
  { label: "Slider", type: "course-carousel", icon: Route },
  { label: "Imagem", type: "image-text", icon: ImageIcon },
  { label: "Texto", type: "text-block", icon: Type },
]

interface BlockPanelProps {
  collapsed: boolean
  onToggle: () => void
  onAddBlock: (type: BlockType) => void
}

interface PanelItemProps {
  type: BlockType
  label: string
  icon: React.ElementType
  onAddBlock: (type: BlockType) => void
  onDragStart: (e: React.DragEvent, type: BlockType) => void
}

function PanelItem({ type, label, icon: Icon, onAddBlock, onDragStart }: PanelItemProps) {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, type)}
      onClick={() => onAddBlock(type)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onAddBlock(type)
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Adicionar bloco ${label}`}
      title={`Adicionar ${label} ou arraste até o canvas`}
      className="group flex items-stretch gap-2 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 hover:border-primary/30 cursor-grab active:cursor-grabbing transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="w-16 shrink-0 rounded-l-xl bg-muted flex items-center justify-center aspect-video">
        <Icon className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" aria-hidden />
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-center py-2 pr-2">
        <p className="text-sm font-medium text-foreground truncate">{label}</p>
        <p className="text-[10px] text-muted-foreground/70 truncate">
          Arraste ou clique
        </p>
      </div>
    </div>
  )
}

export function BlockPanel({ collapsed, onToggle, onAddBlock }: BlockPanelProps) {
  function handleDragStart(e: React.DragEvent, type: BlockType) {
    e.dataTransfer.setData("application/studio-block", type)
    e.dataTransfer.effectAllowed = "copy"
  }

  if (collapsed) {
    return (
      <div className="w-12 shrink-0 border-r border-border bg-card flex flex-col items-center pt-3">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Abrir painel de blocos"
          title="Abrir painel de blocos"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
      </div>
    )
  }

  return (
    <aside
      className="w-56 md:w-64 shrink-0 border-r border-border bg-card flex flex-col overflow-hidden"
      aria-label="Painel de blocos"
    >
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-2">
        <p className="text-[10px] font-semibold text-primary uppercase tracking-wider px-1 mb-2">
          Universidade Corporativa
        </p>
        {UNIVERSIDADE_ITEMS.map((item) => (
          <PanelItem
            key={item.type}
            type={item.type}
            label={item.label}
            icon={item.icon}
            onAddBlock={onAddBlock}
            onDragStart={handleDragStart}
          />
        ))}

        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-2 mt-4">
          Cenas
        </p>
        {SCENE_ITEMS.map((item) => (
          <PanelItem
            key={item.type}
            type={item.type}
            label={item.label}
            icon={item.icon}
            onAddBlock={onAddBlock}
            onDragStart={handleDragStart}
          />
        ))}

        <div className="pt-4 mt-4 border-t border-border">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-2">
            Mais blocos
          </p>
          <div className="space-y-1">
            {BLOCK_CATALOG.filter(
              (b) =>
                !SCENE_ITEMS.some((s) => s.type === b.type) &&
                !UNIVERSIDADE_ITEMS.some((u) => u.type === b.type)
            ).map((block) => (
              <div
                key={block.type}
                draggable
                onDragStart={(e) => handleDragStart(e, block.type)}
                onClick={() => onAddBlock(block.type)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onAddBlock(block.type)
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Adicionar bloco ${block.label}`}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LayoutPanelLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="text-xs truncate">{block.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-2 border-t border-border">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md"
          aria-label="Fechar painel"
        >
          <PanelLeftClose className="h-3.5 w-3.5" aria-hidden />
          Fechar
        </button>
      </div>
    </aside>
  )
}
