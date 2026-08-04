
import { useMemo } from "react"
import {
  Sparkles,
  LayoutPanelLeft,
  Star,
  Play,
  BookOpen,
  Route,
  LayoutGrid,
  Heart,
  Eye,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Pin,
} from "lucide-react"
import {
  ACADEMY_SECTIONS,
  type AcademySectionIconName,
  type AcademySectionInfo,
} from "@/lib/studio/academy-sections"

const ICON_MAP: Record<AcademySectionIconName, React.ElementType> = {
  Sparkles,
  LayoutPanelLeft,
  Star,
  Play,
  BookOpen,
  Route,
  LayoutGrid,
  Heart,
}

interface AcademySectionsPanelProps {
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
}

/**
 * Painel direito do studio em modo academia: lista todas as seções da
 * página interna da academia (HeroSection), permite ocultar/mostrar/excluir/
 * reordenar e re-adicionar via galeria. Espelha o `LandingSectionsPanel`.
 */
export function AcademySectionsPanel({
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
}: AcademySectionsPanelProps) {
  const allIds = useMemo(() => ACADEMY_SECTIONS.map((s) => s.id), [])
  const pinnedIds = useMemo(
    () => ACADEMY_SECTIONS.filter((s) => s.pinned).map((s) => s.id),
    [],
  )
  const isPinned = (id: string) => pinnedIds.includes(id)

  const effectiveOrder = useMemo(() => {
    const userOrder = sectionOrder ?? allIds
    const validUser = userOrder.filter(
      (id) => allIds.includes(id) && !pinnedIds.includes(id),
    )
    const remaining = allIds.filter(
      (id) => !pinnedIds.includes(id) && !validUser.includes(id),
    )
    return [...pinnedIds, ...validUser, ...remaining]
  }, [sectionOrder, allIds, pinnedIds])

  const isVisible = (id: string) =>
    isPinned(id) ? true : sectionVisibility?.[id] !== false

  const visibleSections = effectiveOrder
    .map((id) => ACADEMY_SECTIONS.find((s) => s.id === id))
    .filter((s): s is AcademySectionInfo => Boolean(s) && isVisible(s!.id))

  const hiddenSections = ACADEMY_SECTIONS.filter(
    (s) => !s.pinned && !isVisible(s.id),
  )

  function toggleVisibility(id: string) {
    const current = isVisible(id)
    const next = { ...(sectionVisibility ?? {}) }
    if (current) next[id] = false
    else delete next[id]
    onVisibilityChange(next)
  }

  function moveSection(id: string, direction: "up" | "down") {
    if (isPinned(id)) return
    const idx = effectiveOrder.indexOf(id)
    if (idx < 0) return
    const targetIdx = direction === "up" ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= effectiveOrder.length) return
    if (isPinned(effectiveOrder[targetIdx])) return
    const next = [...effectiveOrder]
    ;[next[idx], next[targetIdx]] = [next[targetIdx], next[idx]]
    onSectionOrderChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="px-4 pt-4 pb-2">
        <p className="text-xs font-semibold text-foreground">Componentes da página</p>
        <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
          Reordene, oculte ou remova seções da página de academia. As ocultas
          ficam disponíveis na galeria abaixo.
        </p>
      </div>

      <div className="px-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Na página ({visibleSections.length})
        </p>
        {visibleSections.length === 0 ? (
          <div className="px-3 py-6 rounded-lg border border-dashed border-border bg-muted/20 text-center">
            <p className="text-xs text-muted-foreground">
              Todos os componentes estão ocultos.
            </p>
            <p className="text-[10px] text-muted-foreground/70 mt-1">
              Adicione algum da galeria abaixo.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {visibleSections.map((section, idx) => {
              const Icon = ICON_MAP[section.iconName]
              const pinned = section.pinned === true
              const firstMovableIdx = visibleSections.findIndex((s) => !s.pinned)
              const canMoveUp = !pinned && idx > firstMovableIdx
              const canMoveDown = !pinned && idx < visibleSections.length - 1
              return (
                <li
                  key={section.id}
                  className="group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <span className="w-7 h-7 shrink-0 rounded-md bg-violet-500/15 text-violet-400 flex items-center justify-center">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {section.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground truncate">
                      {section.description}
                    </p>
                  </div>
                  {pinned ? (
                    <span
                      className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-muted-foreground/80 bg-muted/40"
                      title="Seção fixa: ancorada no topo da página, não pode ser movida nem ocultada"
                      aria-label={`${section.label} é uma seção fixa`}
                    >
                      <Pin className="h-2.5 w-2.5" />
                      Fixo
                    </span>
                  ) : (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => moveSection(section.id, "up")}
                        disabled={!canMoveUp}
                        className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Mover para cima"
                        aria-label={`Mover ${section.label} para cima`}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(section.id, "down")}
                        disabled={!canMoveDown}
                        className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Mover para baixo"
                        aria-label={`Mover ${section.label} para baixo`}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(section.id)}
                        className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Ocultar (mantém na galeria)"
                        aria-label={`Ocultar ${section.label}`}
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVisibility(section.id)}
                        className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        title="Remover da página (move para galeria)"
                        aria-label={`Remover ${section.label}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {hiddenSections.length > 0 && (
        <div className="px-4 pb-4 pt-3 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Galeria ({hiddenSections.length})
            </p>
            <span className="text-[10px] text-muted-foreground/70">disponíveis</span>
          </div>
          <ul className="space-y-1">
            {hiddenSections.map((section) => {
              const Icon = ICON_MAP[section.iconName]
              return (
                <li
                  key={section.id}
                  className="group flex items-center gap-2 px-2 py-1.5 rounded-lg border border-dashed border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <span className="w-7 h-7 shrink-0 rounded-md bg-muted text-muted-foreground flex items-center justify-center">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-muted-foreground truncate">
                      {section.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70 truncate">
                      {section.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(section.id)}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-violet-300 bg-violet-500/15 hover:bg-violet-500/25 transition-colors"
                    title={`Adicionar ${section.label} à página`}
                  >
                    <Plus className="h-2.5 w-2.5" />
                    Adicionar
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
