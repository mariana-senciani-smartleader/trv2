
import { useState, useEffect, useRef } from "react"
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Sparkles,
  Image as ImageIcon,
  BarChart3,
  BookOpen,
  Users,
  Type,
  Play,
  Megaphone,
  MessageSquareQuote,
  Trophy,
  List,
  Star,
  LayoutPanelLeft,
  Route,
  MoveVertical,
  Search,
} from "lucide-react"
import {
  StudioRightPanel as DSStudioRightPanel,
  StudioThemePanel,
  StudioFeatureFlagsPanel,
  type ThemePresetItem,
} from "@smartleader/ui"
import type { PageConfig, PageBlock, BlockType } from "@/lib/studio/studio-types"
import { getBlockDefinition, BLOCK_CATALOG } from "@/lib/studio/block-registry"
import { PropertiesPanel } from "./properties-panel"
import { LandingSectionsPanel } from "./landing-sections-panel"
import { AcademySectionsPanel } from "./academy-sections-panel"
import { PagesPanel } from "./pages-panel"
import { lightPresets, darkPresets } from "@/lib/theme-presets"

const ICON_MAP: Record<string, React.ElementType> = {
  Image: ImageIcon,
  BarChart3,
  Search,
  Users,
  BookOpen,
  Type,
  LayoutPanelLeft,
  Play,
  MousePointerClick: Megaphone,
  MessageSquareQuote,
  Trophy,
  Minus,
  MoveVertical,
  List,
  Star,
  Route,
}

function iconForBlock(type: BlockType): React.ElementType {
  const def = getBlockDefinition(type)
  if (!def) return LayoutPanelLeft
  return ICON_MAP[def.icon] ?? LayoutPanelLeft
}

function toThemePresetItems(
  presets: typeof lightPresets,
): ThemePresetItem[] {
  return presets.map((t) => ({
    id: t.id,
    name: t.name,
    mode: t.mode,
    dots: t.dots,
  }))
}

function Section({
  title,
  defaultOpen = true,
  children,
  rightSlot,
}: {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
  rightSlot?: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-border">
      <div className="flex items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
          aria-expanded={open}
        >
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          {title}
        </button>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  )
}

interface AddBlockMenuProps {
  onAdd: (type: BlockType) => void
}

function AddBlockMenu({ onAdd }: AddBlockMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) {
      document.addEventListener("mousedown", onClickOutside)
      return () => document.removeEventListener("mousedown", onClickOutside)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-dashed border-border text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Plus className="h-3.5 w-3.5" />
        Adicionar bloco
      </button>
      {open && (
        <div
          role="menu"
          className="absolute z-30 left-0 right-0 top-[calc(100%+4px)] rounded-xl bg-card border border-border shadow-2xl py-1 max-h-72 overflow-y-auto"
        >
          {BLOCK_CATALOG.map((block) => {
            const Icon = iconForBlock(block.type)
            return (
              <button
                key={block.type}
                role="menuitem"
                type="button"
                onClick={() => {
                  onAdd(block.type)
                  setOpen(false)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-muted transition-colors"
              >
                <span className="h-7 w-7 rounded-md bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-xs font-medium text-foreground truncate">
                    {block.label}
                  </span>
                  <span className="block text-[10px] text-muted-foreground truncate">
                    {block.description}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

interface StudioRightPanelProps {
  config: PageConfig
  selectedBlockId: string | null
  selectedBlock: PageBlock | null
  onSelectBlock: (id: string | null) => void
  onRemoveBlock: (id: string) => void
  onAddBlock: (type: BlockType) => void
  onUpdateBlock: (id: string, props: Record<string, unknown>) => void
  themeId?: string | null
  onThemeChange?: (themeId: string | null) => void
  landingMode?: boolean
  landingReorderOnly?: boolean
  onLandingVisibilityChange?: (next: Record<string, boolean>) => void
  onLandingOrderChange?: (next: string[]) => void
  onLandingFeatureFlagsChange?: (next: { recommendations?: boolean }) => void
  academyMode?: boolean
  onAcademyVisibilityChange?: (next: Record<string, boolean>) => void
  onAcademyOrderChange?: (next: string[]) => void
  currentPageId?: string
}

export function StudioRightPanel({
  config,
  selectedBlockId,
  selectedBlock,
  onSelectBlock,
  onRemoveBlock,
  onAddBlock,
  onUpdateBlock,
  themeId = null,
  onThemeChange,
  landingMode = false,
  landingReorderOnly = false,
  onLandingVisibilityChange,
  onLandingOrderChange,
  onLandingFeatureFlagsChange,
  academyMode = false,
  onAcademyVisibilityChange,
  onAcademyOrderChange,
  currentPageId,
}: StudioRightPanelProps) {
  const [activeTab, setActiveTab] = useState<"design" | "paginas">("design")
  const [hiddenBlocks, setHiddenBlocks] = useState<Set<string>>(new Set())

  const lightThemeItems = toThemePresetItems(lightPresets)
  const darkThemeItems = toThemePresetItems(darkPresets)

  function toggleVisibility(id: string) {
    setHiddenBlocks((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const designContent = (
    <>
      {landingMode && (
        <div className="border-b border-border">
          <LandingSectionsPanel
            sectionVisibility={config.landing?.sectionVisibility}
            sectionOrder={config.landing?.sectionOrder}
            onVisibilityChange={onLandingVisibilityChange ?? (() => {})}
            onSectionOrderChange={onLandingOrderChange ?? (() => {})}
            reorderOnly={landingReorderOnly}
          />
        </div>
      )}
      {landingMode && onLandingFeatureFlagsChange && (
        <StudioFeatureFlagsPanel
          flags={config.landing?.featureFlags}
          onChange={onLandingFeatureFlagsChange}
        />
      )}
      {academyMode && (
        <div className="border-b border-border">
          <AcademySectionsPanel
            sectionVisibility={config.academyContent?.sectionVisibility}
            sectionOrder={config.academyContent?.sectionOrder}
            onVisibilityChange={onAcademyVisibilityChange ?? (() => {})}
            onSectionOrderChange={onAcademyOrderChange ?? (() => {})}
          />
        </div>
      )}
      {!landingMode && !academyMode && (
        <Section title={`Elementos (${config.components.length})`} defaultOpen>
          <div className="space-y-1">
            {config.components.length === 0 && (
              <p className="text-[11px] text-muted-foreground text-center py-3">
                Nenhum bloco ainda. Adicione abaixo.
              </p>
            )}
            {config.components.map((block) => {
              const def = getBlockDefinition(block.type)
              const label = def?.label ?? block.type
              const Icon = iconForBlock(block.type)
              const isSelected = selectedBlockId === block.id
              const isHidden = hiddenBlocks.has(block.id)
              return (
                <div
                  key={block.id}
                  className={`group flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                    isSelected
                      ? "bg-primary/15 ring-1 ring-primary/30"
                      : "hover:bg-muted"
                  } ${isHidden ? "opacity-50" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectBlock(isSelected ? null : block.id)}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left focus:outline-none"
                    aria-current={isSelected ? "true" : undefined}
                  >
                    <span className="w-7 h-7 shrink-0 rounded-md bg-violet-500/15 text-violet-400 flex items-center justify-center">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="flex-1 min-w-0 text-xs text-foreground truncate">
                      {label}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(block.id)}
                    className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={isHidden ? "Mostrar bloco" : "Ocultar bloco no editor"}
                    title={isHidden ? "Mostrar" : "Ocultar (apenas no editor)"}
                  >
                    {isHidden ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBlock(block.id)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    aria-label={`Remover ${label}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                </div>
              )
            })}
            <div className="pt-1">
              <AddBlockMenu onAdd={onAddBlock} />
            </div>
          </div>
        </Section>
      )}

      {onThemeChange && (
        <StudioThemePanel
          themeId={themeId}
          onThemeChange={onThemeChange}
          lightPresets={lightThemeItems}
          darkPresets={darkThemeItems}
        />
      )}

      {!landingMode && !academyMode &&
        (selectedBlock ? (
          <Section title="Propriedades do elemento" defaultOpen>
            <PropertiesPanel
              block={selectedBlock}
              onUpdate={(props) => onUpdateBlock(selectedBlock.id, props)}
              onClose={() => onSelectBlock(null)}
              embedded
            />
          </Section>
        ) : (
          <div className="px-4 py-6 text-center border-b border-border">
            <div className="inline-flex h-9 w-9 rounded-xl bg-muted items-center justify-center mb-2">
              <Sparkles className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-xs font-medium text-foreground">Selecione um bloco</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Clique em qualquer elemento do canvas para editar suas propriedades.
            </p>
          </div>
        ))}
    </>
  )

  return (
    <DSStudioRightPanel
      activeTab={activeTab}
      onTabChange={setActiveTab}
      designContent={designContent}
      pagesContent={<PagesPanel currentPageId={currentPageId} />}
    />
  )
}
