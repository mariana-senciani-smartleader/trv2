import { useMemo, type SyntheticEvent } from "react"
import { ArrowUp, ArrowDown, X } from "lucide-react"
import {
  ACADEMY_SECTIONS,
  getAcademySectionCopy,
  type AcademySectionInfo,
} from "@/lib/studio/academy-sections"
import { deriveCourseCategories, deriveCourseCategoriesForContentIds } from "@/lib/studio/catalog"
import { getContents } from "@/lib/studio/catalog-persistence"
import type { PageConfig } from "@/lib/studio/studio-types"
import { SectionGlyph } from "./SectionGlyph"
import styles from "../../create-wizard/steps/steps.module.css"

export interface AcademySectionsStepProps {
  academyContent: NonNullable<PageConfig["academyContent"]> | undefined
  /** Ids dos conteúdos atrelados · categorias do nest saem só desse conjunto. */
  attachedContentIds: string[]
  onVisibilityChange: (next: Record<string, boolean>) => void
  onSectionOrderChange: (next: string[]) => void
  onTextOverridesChange: (next: Record<string, string>) => void
  onCategoryRowOrderChange: (next: string[]) => void
  onCategoryRowVisibilityChange: (next: Record<string, boolean>) => void
  onLocateSection?: (sectionId: string) => void
}

function isPinned(section: AcademySectionInfo): boolean {
  return section.pinned === true
}

function isVisible(
  id: string,
  visibility: Record<string, boolean> | undefined,
  pinned: boolean,
): boolean {
  if (pinned) return true
  return visibility?.[id] !== false
}

function resolveField(
  overrides: Record<string, string> | undefined,
  key: string,
  fallback: string,
): string {
  const value = overrides?.[key]
  return typeof value === "string" ? value : fallback
}

/** Ordem efetiva (pinned primeiro + ordem salva + faltantes). */
function buildEffectiveOrder(saved: string[] | undefined): string[] {
  const allIds = ACADEMY_SECTIONS.map((s) => s.id)
  const pinnedIds = ACADEMY_SECTIONS.filter(isPinned).map((s) => s.id)
  const userOrder = saved && saved.length > 0 ? saved : allIds
  const validUser = userOrder.filter(
    (id) => allIds.includes(id) && !pinnedIds.includes(id),
  )
  const remaining = allIds.filter(
    (id) => !pinnedIds.includes(id) && !validUser.includes(id),
  )
  return [...pinnedIds, ...validUser, ...remaining]
}

function buildCategoryOrder(
  availableIds: string[],
  saved: string[] | undefined,
): string[] {
  const userOrder = saved && saved.length > 0 ? saved : availableIds
  const validUser = userOrder.filter((id) => availableIds.includes(id))
  const remaining = availableIds.filter((id) => !validUser.includes(id))
  return [...validUser, ...remaining]
}

function categoryTitleKey(categoryId: string): string {
  return `row.category.${categoryId}.title`
}

export function AcademySectionsStep({
  academyContent,
  attachedContentIds,
  onVisibilityChange,
  onSectionOrderChange,
  onTextOverridesChange,
  onCategoryRowOrderChange,
  onCategoryRowVisibilityChange,
  onLocateSection,
}: AcademySectionsStepProps) {
  const visibility = academyContent?.sectionVisibility
  const order = academyContent?.sectionOrder
  const overrides = academyContent?.textOverrides
  const categoryRowOrder = academyContent?.categoryRowOrder
  const categoryRowVisibility = academyContent?.categoryRowVisibility

  const effectiveOrder = useMemo(() => buildEffectiveOrder(order), [order])

  const byId = useMemo(
    () => new Map(ACADEMY_SECTIONS.map((s) => [s.id, s])),
    [],
  )

  const editableCategories = useMemo(() => {
    const items = getContents()
    // Sem vínculos ainda · a prévia usa o catálogo demo inteiro · o nest
    // precisa espelhar isso pra o admin editar os títulos das linhas.
    if (attachedContentIds.length === 0) {
      return deriveCourseCategories(undefined, items).filter(
        (row) => row.contentIds.length > 0,
      )
    }
    return deriveCourseCategoriesForContentIds(
      attachedContentIds,
      undefined,
      items,
    )
  }, [attachedContentIds])

  const categoryById = useMemo(
    () => new Map(editableCategories.map((c) => [c.id, c])),
    [editableCategories],
  )

  /** Todas as seções do catálogo, na ordem efetiva (inclui fixas e ocultas). */
  const allSections = useMemo(
    () =>
      effectiveOrder
        .map((id) => byId.get(id))
        .filter((s): s is AcademySectionInfo => Boolean(s)),
    [effectiveOrder, byId],
  )

  /** Só as móveis e visíveis · base das setas de reordenar. */
  const movableVisibleIds = useMemo(
    () =>
      allSections
        .filter((s) => !isPinned(s) && isVisible(s.id, visibility, false))
        .map((s) => s.id),
    [allSections, visibility],
  )

  const effectiveCategoryOrder = useMemo(
    () =>
      buildCategoryOrder(
        editableCategories.map((c) => c.id),
        categoryRowOrder,
      ),
    [editableCategories, categoryRowOrder],
  )

  const visibleCategoryIds = useMemo(
    () =>
      effectiveCategoryOrder.filter(
        (id) => categoryRowVisibility?.[id] !== false,
      ),
    [effectiveCategoryOrder, categoryRowVisibility],
  )

  const activeCount = useMemo(
    () =>
      allSections.filter((s) => isVisible(s.id, visibility, isPinned(s))).length,
    [allSections, visibility],
  )

  const visibleOrderIndex = useMemo(() => {
    const map = new Map<string, number>()
    let n = 0
    for (const section of allSections) {
      if (!isVisible(section.id, visibility, isPinned(section))) continue
      n += 1
      map.set(section.id, n)
    }
    return map
  }, [allSections, visibility])

  function move(id: string, direction: "up" | "down") {
    const info = ACADEMY_SECTIONS.find((s) => s.id === id)
    if (!info || isPinned(info)) return

    const index = movableVisibleIds.indexOf(id)
    if (index < 0) return
    const target = direction === "up" ? index - 1 : index + 1
    if (target < 0 || target >= movableVisibleIds.length) return

    const nextVisible = [...movableVisibleIds]
    ;[nextVisible[index], nextVisible[target]] = [
      nextVisible[target]!,
      nextVisible[index]!,
    ]

    const pinnedIds = ACADEMY_SECTIONS.filter(isPinned).map((s) => s.id)
    const hiddenIds = effectiveOrder.filter(
      (sectionId) =>
        !pinnedIds.includes(sectionId) && !nextVisible.includes(sectionId),
    )
    onSectionOrderChange([...pinnedIds, ...nextVisible, ...hiddenIds])
    onLocateSection?.(id)
  }

  function hide(id: string) {
    const info = ACADEMY_SECTIONS.find((s) => s.id === id)
    if (!info || isPinned(info)) return
    onVisibilityChange({ ...(visibility ?? {}), [id]: false })
  }

  function show(id: string) {
    const next = { ...(visibility ?? {}) }
    delete next[id]
    onVisibilityChange(next)
  }

  function setOverride(key: string, value: string) {
    const next = { ...(overrides ?? {}) }
    if (!value.trim()) {
      delete next[key]
    } else {
      next[key] = value
    }
    onTextOverridesChange(next)
  }

  function moveCategory(id: string, direction: "up" | "down") {
    const index = visibleCategoryIds.indexOf(id)
    if (index < 0) return
    const target = direction === "up" ? index - 1 : index + 1
    if (target < 0 || target >= visibleCategoryIds.length) return

    const nextVisible = [...visibleCategoryIds]
    ;[nextVisible[index], nextVisible[target]] = [
      nextVisible[target]!,
      nextVisible[index]!,
    ]
    const hiddenIds = effectiveCategoryOrder.filter(
      (categoryId) => !nextVisible.includes(categoryId),
    )
    onCategoryRowOrderChange([...nextVisible, ...hiddenIds])
    onLocateSection?.("category-rows")
  }

  function hideCategory(id: string) {
    onCategoryRowVisibilityChange({
      ...(categoryRowVisibility ?? {}),
      [id]: false,
    })
  }

  function showCategory(id: string) {
    const next = { ...(categoryRowVisibility ?? {}) }
    delete next[id]
    onCategoryRowVisibilityChange(next)
    onLocateSection?.("category-rows")
  }

  function fieldDefaults(section: AcademySectionInfo) {
    const copy = getAcademySectionCopy(section.id)
    if (!copy) return null
    return {
      copy,
      title: resolveField(overrides, copy.titleKey, copy.defaultTitle),
      subtitle: resolveField(overrides, copy.subtitleKey, copy.defaultSubtitle),
    }
  }

  function stopActionBubble(e: SyntheticEvent) {
    e.stopPropagation()
  }

  function renderCategoryNest() {
    if (editableCategories.length === 0) {
      return (
        <p className={styles.categoryNestEmpty}>
          Nenhuma categoria com conteúdos. Atrele itens no passo Catálogo ou
          cadastre categorias nos conteúdos.
        </p>
      )
    }

    return (
      <ul className={styles.categoryNestList} aria-label="Linhas de categoria">
        {effectiveCategoryOrder.map((categoryId) => {
          const cat = categoryById.get(categoryId)
          if (!cat) return null
          const visible = categoryRowVisibility?.[categoryId] !== false
          const title = resolveField(
            overrides,
            categoryTitleKey(categoryId),
            cat.label,
          )
          const moveIndex = visibleCategoryIds.indexOf(categoryId)
          const canUp = visible && moveIndex > 0
          const canDown =
            visible &&
            moveIndex >= 0 &&
            moveIndex < visibleCategoryIds.length - 1

          if (!visible) {
            return (
              <li key={categoryId} className={styles.categoryNestRowMuted}>
                <span className={styles.categoryNestLabel}>{cat.label}</span>
                <button
                  type="button"
                  className={styles.addBack}
                  onClick={(e) => {
                    stopActionBubble(e)
                    showCategory(categoryId)
                  }}
                >
                  Adicionar
                </button>
              </li>
            )
          }

          return (
            <li
              key={categoryId}
              className={styles.categoryNestRow}
              onClick={() => onLocateSection?.("category-rows")}
            >
              <input
                type="text"
                className={styles.categoryNestTitleInput}
                value={title}
                aria-label={`Título da categoria ${cat.label}`}
                onClick={stopActionBubble}
                onChange={(e) =>
                  setOverride(categoryTitleKey(categoryId), e.target.value)
                }
              />
              <div
                className={styles.sectionActions}
                onClick={stopActionBubble}
                onKeyDown={stopActionBubble}
              >
                <button
                  type="button"
                  className={styles.iconAction}
                  aria-label={`Mover ${cat.label} para cima`}
                  disabled={!canUp}
                  onClick={(e) => {
                    stopActionBubble(e)
                    moveCategory(categoryId, "up")
                  }}
                >
                  <ArrowUp size={14} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className={styles.iconAction}
                  aria-label={`Mover ${cat.label} para baixo`}
                  disabled={!canDown}
                  onClick={(e) => {
                    stopActionBubble(e)
                    moveCategory(categoryId, "down")
                  }}
                >
                  <ArrowDown size={14} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className={styles.iconAction}
                  aria-label={`Ocultar ${cat.label}`}
                  onClick={(e) => {
                    stopActionBubble(e)
                    hideCategory(categoryId)
                  }}
                >
                  <X size={14} strokeWidth={2} />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <div>
      <p className={styles.hint}>
        Edite títulos, reordene ou oculte seções. Em Explore por categoria,
        edite cada linha (título, ordem, visibilidade). Com conteúdos atrelados,
        só entram as categorias desse vínculo. Banner e Abas são fixos.
      </p>

      <div className={styles.sectionsPanel}>
        <p className={styles.sectionsHeading}>
          Seções ({activeCount} ativas · {allSections.length} no total)
        </p>
        <ul className={styles.sectionsList}>
          {allSections.map((section) => {
            const pinned = isPinned(section)
            const visible = isVisible(section.id, visibility, pinned)
            const fields = fieldDefaults(section)
            const moveIndex = movableVisibleIds.indexOf(section.id)
            const canUp = !pinned && visible && moveIndex > 0
            const canDown =
              !pinned &&
              visible &&
              moveIndex >= 0 &&
              moveIndex < movableVisibleIds.length - 1
            const showCategoryNest =
              section.id === "category-rows" && visible

            if (!visible && !pinned) {
              return (
                <li key={section.id} className={styles.sectionRowMuted}>
                  <SectionGlyph sectionId={section.id} />
                  <div className={styles.sectionCopy}>
                    <span className={styles.sectionLabel}>{section.label}</span>
                    <span className={styles.sectionDesc}>
                      {section.description}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.addBack}
                    onClick={() => show(section.id)}
                  >
                    Adicionar
                  </button>
                </li>
              )
            }

            const orderNum = visibleOrderIndex.get(section.id)

            return (
              <li key={section.id} className={styles.sectionRowBlock}>
                <div
                  className={styles.sectionRow}
                  onClick={() => onLocateSection?.(section.id)}
                >
                  {orderNum != null ? (
                    <span
                      className={[
                        styles.sectionOrderBadge,
                        pinned ? styles.sectionOrderBadgePinned : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-hidden
                    >
                      {orderNum}
                    </span>
                  ) : null}
                  <SectionGlyph sectionId={section.id} />
                  {fields ? (
                    <div
                      className={styles.sectionFields}
                      role="group"
                      aria-label={`Seção ${section.label}`}
                    >
                      <input
                        type="text"
                        className={styles.sectionTitleInput}
                        value={fields.title}
                        aria-label={`Título de ${section.label}`}
                        onClick={stopActionBubble}
                        onChange={(e) =>
                          setOverride(fields.copy.titleKey, e.target.value)
                        }
                      />
                      <input
                        type="text"
                        className={styles.sectionDescInput}
                        value={fields.subtitle}
                        aria-label={`Subtítulo de ${section.label}`}
                        onClick={stopActionBubble}
                        onChange={(e) =>
                          setOverride(fields.copy.subtitleKey, e.target.value)
                        }
                      />
                    </div>
                  ) : (
                    <button type="button" className={styles.sectionLocate}>
                      <span className={styles.sectionLabel}>
                        {section.label}
                      </span>
                      <span className={styles.sectionDesc}>
                        {section.description}
                      </span>
                    </button>
                  )}
                  {pinned ? (
                    <span className={styles.pinnedBadge}>Fixo</span>
                  ) : (
                    <div
                      className={styles.sectionActions}
                      onClick={stopActionBubble}
                      onKeyDown={stopActionBubble}
                    >
                      <button
                        type="button"
                        className={styles.iconAction}
                        aria-label={`Mover ${section.label} para cima`}
                        disabled={!canUp}
                        onClick={(e) => {
                          stopActionBubble(e)
                          move(section.id, "up")
                        }}
                      >
                        <ArrowUp size={14} strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        className={styles.iconAction}
                        aria-label={`Mover ${section.label} para baixo`}
                        disabled={!canDown}
                        onClick={(e) => {
                          stopActionBubble(e)
                          move(section.id, "down")
                        }}
                      >
                        <ArrowDown size={14} strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        className={styles.iconAction}
                        aria-label={`Ocultar ${section.label}`}
                        onClick={(e) => {
                          stopActionBubble(e)
                          hide(section.id)
                        }}
                      >
                        <X size={14} strokeWidth={2} />
                      </button>
                    </div>
                  )}
                </div>
                {showCategoryNest ? renderCategoryNest() : null}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
