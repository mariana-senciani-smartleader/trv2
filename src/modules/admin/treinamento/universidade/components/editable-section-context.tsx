/* eslint-disable react-refresh/only-export-components -- context/provider/hook co-localizados: mover o hook useEditableSection pra irmão exigiria refactor de todos os importadores (fora do escopo deste fix de lint) */

import { createContext, useCallback, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Pin } from "lucide-react"
import styles from "./editable-section.module.css"

interface EditableSectionContextValue {
  isEditing: boolean
  /** Quando true, só permite reordenar seções (sem ocultar/mostrar). */
  reorderOnly: boolean
  isVisible: (sectionId: string) => boolean
  toggleVisibility: (sectionId: string) => void
  moveSection: (sectionId: string, direction: "up" | "down") => void
  /** Posição da seção (0-indexed) na ordem atual; -1 se não conhecida. */
  getSectionIndex: (sectionId: string) => number
  totalSections: number
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
}

const EditableSectionContext = createContext<EditableSectionContextValue | null>(null)

interface EditableSectionProviderProps {
  isEditing: boolean
  /** Quando true, habilita apenas setas de reordenar (sem toggles de visibilidade). */
  reorderOnly?: boolean
  /** Map sectionId -> bool. undefined = visível por padrão. */
  visibility?: Record<string, boolean>
  onVisibilityChange?: (next: Record<string, boolean>) => void
  /** Lista atual (ordenada) de sectionIds reordenáveis. */
  orderedSectionIds: string[]
  onSectionOrderChange?: (next: string[]) => void
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
  children: ReactNode
}

export function EditableSectionProvider({
  isEditing,
  reorderOnly = false,
  visibility,
  onVisibilityChange,
  orderedSectionIds,
  onSectionOrderChange,
  onEditSection,
  onLocateSection,
  children,
}: EditableSectionProviderProps) {
  const isVisible = useCallback(
    (sectionId: string) => {
      const v = visibility?.[sectionId]
      return v !== false
    },
    [visibility],
  )

  const toggleVisibility = useCallback(
    (sectionId: string) => {
      if (!onVisibilityChange) return
      const current = visibility?.[sectionId] !== false
      const next = { ...(visibility ?? {}) }
      if (current) {
        next[sectionId] = false
      } else {
        delete next[sectionId]
      }
      onVisibilityChange(next)
    },
    [visibility, onVisibilityChange],
  )

  const getSectionIndex = useCallback(
    (sectionId: string) => orderedSectionIds.indexOf(sectionId),
    [orderedSectionIds],
  )

  const moveSection = useCallback(
    (sectionId: string, direction: "up" | "down") => {
      if (!onSectionOrderChange) return
      const idx = orderedSectionIds.indexOf(sectionId)
      if (idx < 0) return
      const targetIdx = direction === "up" ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= orderedSectionIds.length) return
      const next = [...orderedSectionIds]
      ;[next[idx], next[targetIdx]] = [next[targetIdx], next[idx]]
      onSectionOrderChange(next)
    },
    [orderedSectionIds, onSectionOrderChange],
  )

  const value = useMemo<EditableSectionContextValue>(
    () => ({
      isEditing,
      reorderOnly,
      isVisible,
      toggleVisibility,
      moveSection,
      getSectionIndex,
      totalSections: orderedSectionIds.length,
      onEditSection,
      onLocateSection,
    }),
    [
      isEditing,
      reorderOnly,
      isVisible,
      toggleVisibility,
      moveSection,
      getSectionIndex,
      orderedSectionIds.length,
      onEditSection,
      onLocateSection,
    ],
  )

  return (
    <EditableSectionContext.Provider value={value}>{children}</EditableSectionContext.Provider>
  )
}

export function useEditableSection() {
  return useContext(EditableSectionContext)
}

interface EditableSectionProps {
  /** Identificador único da seção (ex.: "promo", "showcase"). */
  sectionId: string
  /** Nome humano para o tooltip do toggle (ex.: "Promo UC"). */
  label: string
  /**
   * Quando `true`, a seção é tratada como ancorada/fixa: sempre renderiza
   * (ignora `sectionVisibility`), e a toolbar de edição não mostra os
   * botões de ocultar nem as setas de mover. Em vez disso, mostra um
   * pequeno badge "Fixo" para indicar o estado.
   */
  pinned?: boolean
  children: ReactNode
}

/**
 * Envolve uma seção da landing. Em modo edit, mostra um toggle 👁 no canto
 * superior direito que esconde/mostra a seção. Quando escondida, em modo edit
 * exibe um placeholder discreto (para que o usuário possa reativar). Fora do
 * modo edit (preview / landing pública), a seção some completamente quando
 * marcada como invisível.
 *
 * Seções `pinned` (ex.: Hero) ignoram a visibilidade e nunca somem.
 */
export function EditableSection({ sectionId, label, pinned = false, children }: EditableSectionProps) {
  const ctx = useContext(EditableSectionContext)
  const [hovered, setHovered] = useState(false)
  const locateAttrs = { "data-section-id": sectionId } as const

  // Sem provider: ainda ancora o id (preview / locate no wizard).
  if (!ctx) {
    return <div {...locateAttrs}>{children}</div>
  }

  // Pinned: força visibilidade. Caso contrário, consulta o contexto.
  const visible = pinned ? true : ctx.isVisible(sectionId)
  const editing = ctx.isEditing
  const fullSectionEdit = editing && !ctx.reorderOnly

  // Modo readonly + escondido: não renderiza nada
  if (!fullSectionEdit && !visible) return null

  // Modo edit completo + escondido: placeholder com botão para reativar
  // (impossível para pinned, mas guardamos a checagem por segurança)
  if (fullSectionEdit && !visible) {
    return (
      <div
        {...locateAttrs}
        className="my-4 mx-4 md:mx-0 px-5 py-4 rounded-xl border border-dashed border-foreground/20 bg-foreground/5 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-foreground/10 flex items-center justify-center shrink-0">
            <EyeOff className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{label}</p>
            <p className="text-xs text-muted-foreground truncate">
              Esta seção está oculta. Não aparece no preview nem na landing publicada.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => ctx.toggleVisibility(sectionId)}
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-violet-300 bg-violet-500/15 hover:bg-violet-500/25 transition-colors"
        >
          <Eye className="h-3.5 w-3.5" />
          Mostrar
        </button>
      </div>
    )
  }

  // Studio (reorderOnly): chip Editar + popover · não intercepta clique nos cards.
  if (editing && visible && ctx.reorderOnly) {
    return (
      <SectionStudioMenu
        sectionId={sectionId}
        label={label}
        pinned={pinned}
        locateAttrs={locateAttrs}
        onEditSection={ctx.onEditSection}
        onLocateSection={ctx.onLocateSection}
        onHide={!pinned ? () => ctx.toggleVisibility(sectionId) : undefined}
      >
        {children}
      </SectionStudioMenu>
    )
  }

  // Modo edit + visível: wrapper com toolbar flutuante (mover e/ou esconder)
  if (editing && visible) {
    const idx = ctx.getSectionIndex(sectionId)
    const canMoveUp = idx > 0
    const canMoveDown = idx >= 0 && idx < ctx.totalSections - 1
    const showReorderControls = !pinned && idx >= 0
    const showVisibilityControls = fullSectionEdit && !pinned
    const showPinnedBadge = fullSectionEdit && pinned

    if (!showReorderControls && !showVisibilityControls && !showPinnedBadge) {
      return <div {...locateAttrs}>{children}</div>
    }

    return (
      <div
        {...locateAttrs}
        className="relative group/section"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          className={`absolute top-3 right-3 z-30 flex items-center gap-1 transition-all ${
            hovered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1 pointer-events-none"
          }`}
        >
          {showPinnedBadge ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/70 text-white/90 text-[11px] font-medium backdrop-blur-md border border-white/20 shadow-xl"
              title={`${label} é uma seção fixa: ancorada no topo, não pode ser ocultada nem reordenada.`}
            >
              <Pin className="h-3 w-3" />
              Fixo
            </span>
          ) : (
            <>
              {showReorderControls && (
                <div className="inline-flex items-center rounded-full bg-black/70 backdrop-blur-md border border-white/20 shadow-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      ctx.moveSection(sectionId, "up")
                    }}
                    disabled={!canMoveUp}
                    className="p-1.5 text-white hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    title="Mover seção para cima"
                    aria-label="Mover seção para cima"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <span className="w-px h-4 bg-white/20" aria-hidden />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      ctx.moveSection(sectionId, "down")
                    }}
                    disabled={!canMoveDown}
                    className="p-1.5 text-white hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    title="Mover seção para baixo"
                    aria-label="Mover seção para baixo"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>
              )}
              {showVisibilityControls && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    ctx.toggleVisibility(sectionId)
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white text-[11px] font-medium backdrop-blur-md border border-white/20 shadow-xl transition-colors"
                  title={`Ocultar ${label}`}
                >
                  <EyeOff className="h-3 w-3" />
                  Ocultar
                </button>
              )}
            </>
          )}
        </div>
        {children}
      </div>
    )
  }

  // Modo readonly + visível
  return <div {...locateAttrs}>{children}</div>
}

const SECTION_EDIT_IGNORE =
  "a, button, input, textarea, select, [role='button'], [data-ignore-section-edit]"

function shouldIgnoreSectionEdit(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(SECTION_EDIT_IGNORE))
}

function SectionStudioMenu({
  sectionId,
  label,
  locateAttrs,
  onEditSection,
  children,
}: {
  sectionId: string
  label: string
  pinned: boolean
  locateAttrs: { "data-section-id": string }
  onEditSection?: (sectionId: string) => void
  onLocateSection?: (sectionId: string) => void
  onHide?: () => void
  children: ReactNode
}) {
  return (
    <div
      {...locateAttrs}
      className={styles.wrap}
      onClick={(e) => {
        if (!onEditSection) return
        if (shouldIgnoreSectionEdit(e.target)) return
        onEditSection(sectionId)
      }}
    >
      {onEditSection ? (
        <button
          type="button"
          className={[styles.editChip, styles.editChipVisible].join(" ")}
          aria-label={`Editar ${label}`}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onEditSection(sectionId)
          }}
        >
          <Pencil className={styles.chipIcon} aria-hidden />
          Editar
        </button>
      ) : null}
      {children}
    </div>
  )
}
