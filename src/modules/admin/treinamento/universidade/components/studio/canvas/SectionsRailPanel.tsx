import { startTransition, useMemo, type ElementType, type ReactNode } from "react"
import { DropdownMenu } from "@smartleader/ui"
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers"
import { CSS } from "@dnd-kit/utilities"
import { moveVisibleSection, normalizeSectionOrder } from "../../../lib/studio/section-order"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  EyeOff,
  GripVertical,
  Pencil,
  Pin,
  Plus,
  MoreHorizontal,
} from "lucide-react"
import styles from "./SectionsRailPanel.module.css"

export interface SectionsRailItem {
  id: string
  label: string
  description: string
  icon: ElementType
  pinned?: boolean
}

export interface SectionsRailPanelProps {
  sections: SectionsRailItem[]
  sectionVisibility?: Record<string, boolean>
  sectionOrder?: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  reorderOnly?: boolean
  introTitle?: string
  introDesc?: string
  /** Clique no item · rola a prévia até a seção. */
  onLocateSection?: (sectionId: string) => void
  /** Extra abaixo de um item visível (ex.: nest de linhas por categoria). */
  renderItemExtra?: (section: SectionsRailItem) => ReactNode
  selectedId?: string | null
  onSelect?: (sectionId: string) => void
  onClearSelection?: () => void
  selectionPanel?: ReactNode
  /** Keep the outline mounted while properties are shown in a separate inspector. */
  navigationOnly?: boolean
}

function SortableSectionItem({ section, selected, children }: {
  section: SectionsRailItem
  selected: boolean
  children: (handle: ReactNode) => ReactNode
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver, activeIndex, index } = useSortable({
    id: section.id,
    disabled: section.pinned === true,
  })
  const dropClass = isOver && !isDragging && !section.pinned
    ? activeIndex > index ? styles.dropBefore : styles.dropAfter
    : ""
  return (
    <li
      ref={setNodeRef}
      className={[styles.listItem, selected ? styles.listItemSelected : "", isDragging ? styles.dragging : "", dropClass].filter(Boolean).join(" ")}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      {children(section.pinned ? <span className={styles.handleSpacer} aria-hidden /> : (
        <button
          ref={setActivatorNodeRef}
          type="button"
          className={styles.dragHandle}
          {...attributes}
          {...listeners}
          aria-label={`Arrastar ${section.label}`}
          aria-roledescription="componente reordenável"
          title="Arraste para reordenar. Pelo teclado, pressione Espaço e use as setas."
        >
          <GripVertical className={styles.icon} aria-hidden />
        </button>
      ))}
    </li>
  )
}

/**
 * Lista compacta de seções pro rail do Studio (320px).
 * Tokens `--sl-*` · sem Tailwind e sem `--studio-*` do pacote.
 */
export function SectionsRailPanel({
  sections,
  sectionVisibility,
  sectionOrder,
  onVisibilityChange,
  onSectionOrderChange,
  reorderOnly = false,
  introTitle = "Componentes da página",
  introDesc,
  onLocateSection,
  renderItemExtra,
  selectedId = null,
  onSelect,
  onClearSelection,
  selectionPanel,
  navigationOnly = false,
}: SectionsRailPanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const pinnedIds = useMemo(
    () => sections.filter((s) => s.pinned).map((s) => s.id),
    [sections],
  )
  const isPinned = (id: string) => pinnedIds.includes(id)

  const effectiveOrder = useMemo(() => normalizeSectionOrder(sections, sectionOrder), [sections, sectionOrder])

  const isVisible = (id: string) =>
    isPinned(id) ? true : sectionVisibility?.[id] !== false

  const visibleSections = effectiveOrder
    .map((id) => sections.find((s) => s.id === id))
    .filter((s): s is SectionsRailItem => s !== undefined && isVisible(s.id))

  const hiddenSections = sections.filter((s) => !s.pinned && !isVisible(s.id))
  const movableIds = visibleSections.filter((section) => !section.pinned).map((section) => section.id)

  function reorderSection(activeId: string, targetId: string) {
    const next = moveVisibleSection(effectiveOrder, movableIds, activeId, targetId)
    if (next !== effectiveOrder) onSectionOrderChange(next)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over) reorderSection(String(active.id), String(over.id))
  }

  function sectionLabel(id: string | number) {
    return sections.find((section) => section.id === id)?.label ?? "Componente"
  }

  function toggleVisibility(id: string) {
    const current = isVisible(id)
    const next = { ...(sectionVisibility ?? {}) }
    if (current) next[id] = false
    else delete next[id]
    onVisibilityChange(next)
  }

  function moveSection(id: string, direction: "up" | "down") {
    if (isPinned(id)) return
    const visibleIndex = movableIds.indexOf(id)
    const targetId = movableIds[visibleIndex + (direction === "up" ? -1 : 1)]
    if (!targetId) return
    reorderSection(id, targetId)
  }

  const defaultIntro = reorderOnly
    ? "Clique no nome ou no bloco da prévia para editar. Editar também abre este painel."
    : "Clique no nome para ir até o bloco. Editar abre o editor deste componente."

  if (selectedId && selectionPanel && !navigationOnly) {
    return (
      <div className={[styles.root, styles.editorRoot].join(" ")}>
        {onClearSelection && <button
          type="button"
          className={styles.backBtn}
          onClick={onClearSelection}
        >
          <ArrowLeft className={styles.icon} aria-hidden />
          Componentes da página
        </button>}
        {selectionPanel}
      </div>
    )
  }

  return (
    <div className={`${styles.root} ${navigationOnly ? styles.navigationRoot : ""}`}>
      <div>
        <p className={styles.introTitle}>{introTitle}</p>
        <p className={styles.introDesc}>{navigationOnly ? "Selecione para editar à direita. Arraste pela alça para reordenar." : introDesc ?? defaultIntro}</p>
      </div>

      <div>
        <p className={styles.sectionLabel}>Na página ({visibleSections.length})</p>
        {visibleSections.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Todos os componentes estão ocultos.</p>
            <p className={styles.emptySub}>Adicione algum da galeria abaixo.</p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
            onDragEnd={handleDragEnd}
            accessibility={{
              screenReaderInstructions: { draggable: "Pressione Espaço para mover o componente. Use as setas para escolher a posição, Espaço para confirmar ou Escape para cancelar." },
              announcements: {
                onDragStart: ({ active }) => `${sectionLabel(active.id)} selecionado para mover.`,
                onDragOver: ({ active, over }) => over ? `${sectionLabel(active.id)} na posição ${movableIds.indexOf(String(over.id)) + 1} de ${movableIds.length} componentes móveis.` : "Fora da lista. Solte para cancelar.",
                onDragEnd: ({ active, over }) => over ? `${sectionLabel(active.id)} posicionado em ${movableIds.indexOf(String(over.id)) + 1} de ${movableIds.length}.` : "Movimentação cancelada.",
                onDragCancel: () => "Movimentação cancelada. A ordem foi mantida.",
              },
            }}
          >
          <SortableContext items={movableIds} strategy={verticalListSortingStrategy}>
          <ul className={styles.list} aria-label="Componentes na página">
            {visibleSections.map((section, idx) => {
              const Icon = section.icon
              const pinned = section.pinned === true
              const firstMovableIdx = visibleSections.findIndex((s) => !s.pinned)
              const canMoveUp = !pinned && idx > firstMovableIdx
              const canMoveDown = !pinned && idx < visibleSections.length - 1

              return (
                <SortableSectionItem
                  key={section.id}
                  section={section}
                  selected={selectedId === section.id}
                >
                  {(handle) => <>
                  <div className={styles.listItemRow}>
                    {handle}
                    <button
                      type="button"
                      className={styles.listItemMain}
                      onClick={() => {
                        onSelect?.(section.id)
                        startTransition(() => {
                          onLocateSection?.(section.id)
                        })
                      }}
                      title={`Editar seção: ${section.label}`}
                      aria-current={selectedId === section.id ? "true" : undefined}
                    >
                      <span className={styles.iconWrap}>
                        <Icon className={styles.icon} aria-hidden />
                      </span>
                      <div className={styles.itemText}>
                        <p className={styles.itemLabel}>{section.label}</p>
                        <p className={styles.itemDesc}>{section.description}</p>
                      </div>
                    </button>
                    {onSelect && !navigationOnly ? (
                      <button
                        type="button"
                        className={styles.editButton}
                        onClick={(e) => {
                          e.stopPropagation()
                          onSelect(section.id)
                        }}
                        title={`Editar ${section.label}`}
                        aria-label={`Editar ${section.label}`}
                      >
                        <Pencil className={styles.icon} aria-hidden />
                        Editar
                      </button>
                    ) : null}
                    {pinned ? (
                      <span
                        className={styles.pinnedBadge}
                        title="Seção fixa: não pode ser movida nem ocultada"
                      >
                        <Pin className={styles.icon} aria-hidden />
                        Fixo
                      </span>
                    ) : navigationOnly ? (
                      <DropdownMenu
                        trigger={<button type="button" className={styles.actionButton} aria-label={`Ações do componente ${section.label}`} title={`Ações de ${section.label}`}><MoreHorizontal className={styles.icon} /></button>}
                        items={[
                          { id: 'up', label: 'Mover para cima', icon: <ArrowUp className={styles.icon} />, disabled: !canMoveUp, onSelect: () => moveSection(section.id, 'up') },
                          { id: 'down', label: 'Mover para baixo', icon: <ArrowDown className={styles.icon} />, disabled: !canMoveDown, onSelect: () => moveSection(section.id, 'down') },
                          ...(!reorderOnly ? [{ id: 'hide', label: 'Ocultar componente', icon: <EyeOff className={styles.icon} />, onSelect: () => toggleVisibility(section.id) }] : []),
                        ]}
                      />
                    ) : (
                      <div className={styles.actions}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            moveSection(section.id, "up")
                          }}
                          disabled={!canMoveUp}
                          className={styles.actionButton}
                          title="Mover para cima"
                          aria-label={`Mover ${section.label} para cima`}
                        >
                          <ArrowUp className={styles.icon} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            moveSection(section.id, "down")
                          }}
                          disabled={!canMoveDown}
                          className={styles.actionButton}
                          title="Mover para baixo"
                          aria-label={`Mover ${section.label} para baixo`}
                        >
                          <ArrowDown className={styles.icon} aria-hidden />
                        </button>
                        {/* Ocultar move o bloco pra Galeria · não existe
                            "excluir", então há um botão só. */}
                        {!reorderOnly ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleVisibility(section.id)
                            }}
                            className={styles.actionButton}
                            title="Ocultar · vai para a Galeria"
                            aria-label={`Ocultar ${section.label}`}
                          >
                            <EyeOff className={styles.icon} aria-hidden />
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                  {renderItemExtra?.(section)}
                  </>}
                </SortableSectionItem>
              )
            })}
          </ul>
          </SortableContext>
          </DndContext>
        )}
      </div>

      {!reorderOnly && hiddenSections.length > 0 ? (
        <div className={styles.gallery}>
          <div className={styles.galleryHeader}>
            <p className={styles.sectionLabel}>
              Galeria ({hiddenSections.length})
            </p>
            <span className={styles.galleryHint}>disponíveis</span>
          </div>
          <ul className={styles.list}>
            {hiddenSections.map((section) => {
              const Icon = section.icon
              return (
                <li
                  key={section.id}
                  className={[styles.listItem, styles.listItemGallery].join(" ")}
                >
                  <div className={styles.listItemRow}>
                    <span className={[styles.iconWrap, styles.iconWrapMuted].join(" ")}>
                      <Icon className={styles.icon} aria-hidden />
                    </span>
                    <div className={styles.itemText}>
                      <p className={[styles.itemLabel, styles.itemLabelMuted].join(" ")}>
                        {section.label}
                      </p>
                      <p className={styles.itemDesc}>{section.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleVisibility(section.id)}
                      className={styles.addButton}
                      title={`Adicionar ${section.label}`}
                    >
                      <Plus className={styles.icon} aria-hidden />
                      Adicionar
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
