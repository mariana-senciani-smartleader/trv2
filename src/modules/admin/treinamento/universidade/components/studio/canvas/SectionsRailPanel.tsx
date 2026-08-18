import { startTransition, useMemo, type ElementType, type ReactNode } from "react"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Pencil,
  Pin,
  Plus,
  Trash2,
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
}: SectionsRailPanelProps) {
  const allIds = useMemo(() => sections.map((s) => s.id), [sections])
  const pinnedIds = useMemo(
    () => sections.filter((s) => s.pinned).map((s) => s.id),
    [sections],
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
    .map((id) => sections.find((s) => s.id === id))
    .filter((s): s is SectionsRailItem => s !== undefined && isVisible(s.id))

  const hiddenSections = sections.filter((s) => !s.pinned && !isVisible(s.id))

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

  const defaultIntro = reorderOnly
    ? "Clique no nome ou no bloco da prévia para editar. Editar também abre este painel."
    : "Clique no nome para ir até o bloco. Editar abre o editor deste componente."

  const selectedSection = selectedId
    ? sections.find((s) => s.id === selectedId)
    : undefined

  if (selectedId && selectionPanel) {
    return (
      <div className={[styles.root, styles.editorRoot].join(" ")}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={onClearSelection}
        >
          <ArrowLeft className={styles.icon} aria-hidden />
          Componentes da página
        </button>
        {selectionPanel}
      </div>
    )
  }

  return (
    <div className={styles.root}>
      <div>
        <p className={styles.introTitle}>{introTitle}</p>
        <p className={styles.introDesc}>{introDesc ?? defaultIntro}</p>
      </div>

      <div>
        <p className={styles.sectionLabel}>Na página ({visibleSections.length})</p>
        {visibleSections.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Todos os componentes estão ocultos.</p>
            <p className={styles.emptySub}>Adicione algum da galeria abaixo.</p>
          </div>
        ) : (
          <ul className={styles.list}>
            {visibleSections.map((section, idx) => {
              const Icon = section.icon
              const pinned = section.pinned === true
              const firstMovableIdx = visibleSections.findIndex((s) => !s.pinned)
              const canMoveUp = !pinned && idx > firstMovableIdx
              const canMoveDown = !pinned && idx < visibleSections.length - 1

              return (
                <li
                  key={section.id}
                  className={[
                    styles.listItem,
                    selectedId === section.id ? styles.listItemSelected : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <div className={styles.listItemRow}>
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
                    >
                      <span className={styles.iconWrap}>
                        <Icon className={styles.icon} aria-hidden />
                      </span>
                      <div className={styles.itemText}>
                        <p className={styles.itemLabel}>{section.label}</p>
                        <p className={styles.itemDesc}>{section.description}</p>
                      </div>
                    </button>
                    {onSelect ? (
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
                        {!reorderOnly ? (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleVisibility(section.id)
                              }}
                              className={styles.actionButton}
                              title="Ocultar"
                              aria-label={`Ocultar ${section.label}`}
                            >
                              <Eye className={styles.icon} aria-hidden />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleVisibility(section.id)
                              }}
                              className={[styles.actionButton, styles.actionButtonDanger].join(
                                " ",
                              )}
                              title="Remover da página"
                              aria-label={`Remover ${section.label}`}
                            >
                              <Trash2 className={styles.icon} aria-hidden />
                            </button>
                          </>
                        ) : null}
                      </div>
                    )}
                  </div>
                  {renderItemExtra?.(section)}
                </li>
              )
            })}
          </ul>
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
