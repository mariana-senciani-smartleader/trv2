
import { useEffect, useRef, useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Minus,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Check,
  Search,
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
  Sparkles,
} from "lucide-react"
import type { PageConfig, PageBlock, BlockType } from "@/lib/studio/studio-types"
import { getBlockDefinition, BLOCK_CATALOG } from "@/lib/studio/block-registry"
import { PropertiesPanel } from "./properties-panel"
import { LandingSectionsPanel } from "./landing-sections-panel"
import { AcademySectionsPanel } from "./academy-sections-panel"
import { PagesPanel } from "./pages-panel"
import { lightPresets, darkPresets } from "@/lib/theme-presets"
import type { ThemePreset } from "@/lib/theme-presets"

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

interface ToggleFieldProps {
  label: string
  description?: string
  checked: boolean
  onChange: (next: boolean) => void
}

function ToggleField({ label, description, checked, onChange }: ToggleFieldProps) {
  return (
    <label className="flex items-start justify-between gap-3 px-2 py-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
      <span className="flex-1 min-w-0">
        <span className="block text-xs font-medium text-foreground">{label}</span>
        {description && (
          <span className="block text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
            {description}
          </span>
        )}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors mt-0.5 ${
          checked ? "bg-primary" : "bg-muted"
        }`}
        role="switch"
        aria-checked={checked}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
          aria-label={label}
        />
        <span
          className={`inline-block h-4 w-4 rounded-full bg-card shadow-sm transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-0.5"
          }`}
        />
      </span>
    </label>
  )
}

interface FeatureFlagsPanelProps {
  flags?: { recommendations?: boolean }
  onChange: (next: { recommendations?: boolean }) => void
}

function FeatureFlagsPanel({ flags, onChange }: FeatureFlagsPanelProps) {
  const recommendationsEnabled = flags?.recommendations !== false

  return (
    <div className="space-y-1">
      <ToggleField
        label="Recomendações do seu time"
        description="Mostra o botão no hero e a linha com indicações de colegas."
        checked={recommendationsEnabled}
        onChange={(next) => onChange({ ...(flags ?? {}), recommendations: next })}
      />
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
  /** ID do tema selecionado (theme preset). */
  themeId?: string | null
  /** Chamado ao selecionar um tema. Passa null para remover tema. */
  onThemeChange?: (themeId: string | null) => void
  /**
   * Modo landing: usado quando o canvas renderiza a UniversityLanding direto
   * (sem sistema de blocos). Esconde a lista de elementos e propriedades de
   * bloco, mantendo apenas controles globais (tema).
   */
  landingMode?: boolean
  /**
   * Em landing mode: handlers para gerenciar visibilidade/ordem das seções
   * via o painel direito.
   */
  onLandingVisibilityChange?: (next: Record<string, boolean>) => void
  onLandingOrderChange?: (next: string[]) => void
  /**
   * Em landing mode: handler para alterar feature flags da landing
   * (ex.: Recomendações on/off). Quando ausente, o painel de features
   * fica oculto.
   */
  onLandingFeatureFlagsChange?: (next: { recommendations?: boolean }) => void
  /**
   * Modo academia: usado quando o canvas renderiza a `HeroSection` (página
   * interna de uma academia do catálogo). Mesmo padrão do `landingMode`,
   * mas o painel mostra `<AcademySectionsPanel>` em vez de Landing.
   */
  academyMode?: boolean
  onAcademyVisibilityChange?: (next: Record<string, boolean>) => void
  onAcademyOrderChange?: (next: string[]) => void
  /**
   * ID da página atualmente em edição (vem do `useParams().id` do editor).
   * Usado pelo PagesPanel para destacar a página ativa e auto-expandir
   * a lista de academias quando uma academia individual está sendo editada.
   */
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
  onLandingVisibilityChange,
  onLandingOrderChange,
  onLandingFeatureFlagsChange,
  academyMode = false,
  onAcademyVisibilityChange,
  onAcademyOrderChange,
  currentPageId,
}: StudioRightPanelProps) {
  const [activeTab, setActiveTab] = useState<"design" | "paginas">("design")
  const [themeMode, setThemeMode] = useState<"light" | "dark">("light")
  const [themeSearch, setThemeSearch] = useState("")
  const [hiddenBlocks, setHiddenBlocks] = useState<Set<string>>(new Set())

  const themePresets = themeMode === "light" ? lightPresets : darkPresets
  const filteredThemes = themeSearch.trim()
    ? themePresets.filter((t) => t.name.toLowerCase().includes(themeSearch.trim().toLowerCase()))
    : themePresets
  const currentTheme = [...lightPresets, ...darkPresets].find((t) => t.id === themeId)
  const currentThemeName = currentTheme?.name ?? "Nenhum tema aplicado"

  function toggleVisibility(id: string) {
    setHiddenBlocks((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <aside
      className="w-72 md:w-80 shrink-0 border-l border-border bg-card flex overflow-hidden flex-col"
      aria-label="Painel de design"
    >
      <div className="flex border-b border-border shrink-0" role="tablist" aria-label="Painel">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "design"}
          onClick={() => setActiveTab("design")}
          className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "design"
              ? "text-primary border-b-2 border-primary text-center"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Design
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "paginas"}
          onClick={() => setActiveTab("paginas")}
          className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
            activeTab === "paginas"
              ? "text-primary border-b-2 border-primary text-center"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Páginas
        </button>
      </div>

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 overflow-y-auto min-w-0">
          {activeTab === "design" && (
            <>
              {landingMode && (
                <div className="border-b border-border">
                  <LandingSectionsPanel
                    sectionVisibility={config.landing?.sectionVisibility}
                    sectionOrder={config.landing?.sectionOrder}
                    onVisibilityChange={onLandingVisibilityChange ?? (() => {})}
                    onSectionOrderChange={onLandingOrderChange ?? (() => {})}
                  />
                </div>
              )}
              {landingMode && onLandingFeatureFlagsChange && (
                <Section title="Funcionalidades" defaultOpen={true}>
                  <FeatureFlagsPanel
                    flags={config.landing?.featureFlags}
                    onChange={onLandingFeatureFlagsChange}
                  />
                </Section>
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
              <Section
                title={`Elementos (${config.components.length})`}
                defaultOpen={true}
              >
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

              <Section
                title="Tema"
                defaultOpen={true}
                rightSlot={
                  currentTheme ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                      {currentThemeName}
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Nenhum aplicado</span>
                  )
                }
              >
                <div className="space-y-3">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setThemeMode("light")}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[10px] font-medium transition-colors ${
                        themeMode === "light"
                          ? "bg-primary/30 text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Sun className="h-3 w-3" />
                      Claro ({lightPresets.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setThemeMode("dark")}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[10px] font-medium transition-colors ${
                        themeMode === "dark"
                          ? "bg-primary/30 text-primary-foreground"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Moon className="h-3 w-3" />
                      Escuro ({darkPresets.length})
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                    <input
                      type="search"
                      value={themeSearch}
                      onChange={(e) => setThemeSearch(e.target.value)}
                      placeholder="Buscar tema..."
                      className="w-full pl-7 pr-2.5 py-1.5 rounded-lg bg-muted border border-border text-[11px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="max-h-[260px] overflow-y-auto space-y-0.5 pr-0.5 border border-border rounded-lg bg-muted/30">
                    {filteredThemes.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground text-center py-3">
                        Nenhum tema encontrado
                      </p>
                    ) : (
                      filteredThemes.map((theme: ThemePreset) => {
                        const isActive = theme.id === themeId
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => onThemeChange?.(theme.id)}
                            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors ${
                              isActive
                                ? "bg-primary/20 text-primary-foreground"
                                : "hover:bg-muted text-foreground"
                            }`}
                            aria-pressed={isActive}
                          >
                            <div className="flex items-center gap-0.5 flex-shrink-0">
                              {theme.dots.map((color: string, i: number) => (
                                <span
                                  key={i}
                                  className="w-2.5 h-2.5 rounded-full border border-border"
                                  style={{ backgroundColor: color }}
                                  aria-hidden
                                />
                              ))}
                            </div>
                            <span className="flex-1 min-w-0 text-[11px] truncate">{theme.name}</span>
                            {isActive && (
                              <Check className="h-3 w-3 flex-shrink-0 text-primary" aria-hidden />
                            )}
                          </button>
                        )
                      })
                    )}
                  </div>

                  {currentTheme && onThemeChange && (
                    <button
                      type="button"
                      onClick={() => onThemeChange(null)}
                      className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Remover tema (voltar ao padrão)
                    </button>
                  )}
                </div>
              </Section>

              {!landingMode && !academyMode &&
                (selectedBlock ? (
                  <Section title="Propriedades do elemento" defaultOpen={true}>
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
                    <p className="text-xs font-medium text-foreground">
                      Selecione um bloco
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Clique em qualquer elemento do canvas para editar suas propriedades.
                    </p>
                  </div>
                ))}
            </>
          )}
          {activeTab === "paginas" && (
            <PagesPanel currentPageId={currentPageId} />
          )}
        </div>
      </div>
    </aside>
  )
}
