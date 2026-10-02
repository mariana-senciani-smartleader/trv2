import { useMemo, type SyntheticEvent } from "react"
import { ArrowDown, ArrowUp, X } from "lucide-react"
import {
  buildCategoryRowOrder,
  categoryTitleKey,
  getEditableAcademyCategories,
} from "@/lib/studio/academy-category-rows"
import styles from "./CategoryRowsRailNest.module.css"

export interface CategoryRowsRailNestProps {
  attachedContentIds?: string[]
  onEditCategory?: (id: string) => void
  categoryRowOrder?: string[]
  categoryRowVisibility?: Record<string, boolean>
  textOverrides?: Record<string, string>
  onCategoryRowOrderChange: (next: string[]) => void
  onCategoryRowVisibilityChange?: (next: Record<string, boolean>) => void
  onLocateSection?: (sectionId: string) => void
}

function resolveTitle(
  overrides: Record<string, string> | undefined,
  categoryId: string,
  fallback: string,
): string {
  const value = overrides?.[categoryTitleKey(categoryId)]
  return typeof value === "string" && value.trim() ? value : fallback
}

export function CategoryRowsRailNest({
  attachedContentIds,
  categoryRowOrder,
  categoryRowVisibility,
  textOverrides,
  onCategoryRowOrderChange,
  onCategoryRowVisibilityChange,
  onLocateSection,
  onEditCategory,
}: CategoryRowsRailNestProps) {
  const categories = useMemo(
    () => getEditableAcademyCategories(attachedContentIds),
    [attachedContentIds],
  )

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  )

  const effectiveOrder = useMemo(
    () =>
      buildCategoryRowOrder(
        categories.map((c) => c.id),
        categoryRowOrder,
      ),
    [categories, categoryRowOrder],
  )

  const visibleIds = useMemo(
    () =>
      effectiveOrder.filter((id) => categoryRowVisibility?.[id] !== false),
    [effectiveOrder, categoryRowVisibility],
  )

  function stopBubble(e: SyntheticEvent) {
    e.stopPropagation()
  }

  function moveCategory(id: string, direction: "up" | "down") {
    const index = visibleIds.indexOf(id)
    if (index < 0) return
    const target = direction === "up" ? index - 1 : index + 1
    if (target < 0 || target >= visibleIds.length) return
    const nextVisible = [...visibleIds]
    ;[nextVisible[index], nextVisible[target]] = [
      nextVisible[target]!,
      nextVisible[index]!,
    ]
    let visiblePosition = 0
    onCategoryRowOrderChange(effectiveOrder.map((id) => visibleIds.includes(id) ? nextVisible[visiblePosition++] : id))
    onLocateSection?.("category-rows")
  }

  function hideCategory(id: string) {
    if (!onCategoryRowVisibilityChange) return
    onCategoryRowVisibilityChange({
      ...(categoryRowVisibility ?? {}),
      [id]: false,
    })
  }

  function showCategory(id: string) {
    if (!onCategoryRowVisibilityChange) return
    const next = { ...(categoryRowVisibility ?? {}) }
    delete next[id]
    onCategoryRowVisibilityChange(next)
    onLocateSection?.("category-rows")
  }

  if (categories.length === 0) {
    return (
      <p className={styles.empty}>
        Nenhuma categoria com conteúdos no catálogo mock.
      </p>
    )
  }

  return (
    <ul className={styles.list} aria-label="Linhas de categoria">
      {effectiveOrder.map((categoryId) => {
        const cat = categoryById.get(categoryId)
        if (!cat) return null
        const visible = categoryRowVisibility?.[categoryId] !== false
        const title = resolveTitle(textOverrides, categoryId, cat.label)
        const moveIndex = visibleIds.indexOf(categoryId)
        const canUp = visible && moveIndex > 0
        const canDown =
          visible && moveIndex >= 0 && moveIndex < visibleIds.length - 1

        if (!visible) {
          return (
            <li key={categoryId} className={styles.rowMuted}>
              <span className={styles.label}>{cat.label}</span>
              {onCategoryRowVisibilityChange ? (
                <button
                  type="button"
                  className={styles.addBack}
                  onClick={(e) => {
                    stopBubble(e)
                    showCategory(categoryId)
                  }}
                >
                  Adicionar
                </button>
              ) : null}
            </li>
          )
        }

        return (
          <li key={categoryId} className={styles.row}>
            {onEditCategory ? (
              <button type="button" className={styles.labelButton} title={title} onClick={() => onEditCategory(categoryId)}>
                {title}
              </button>
            ) : <span className={styles.labelButton} title={title}>{title}</span>}
            <div className={styles.actions} onClick={stopBubble}>
              <button
                type="button"
                className={styles.action}
                aria-label={`Mover ${cat.label} para cima`}
                disabled={!canUp}
                onClick={() => moveCategory(categoryId, "up")}
              >
                <ArrowUp size={12} strokeWidth={2} aria-hidden />
              </button>
              <button
                type="button"
                className={styles.action}
                aria-label={`Mover ${cat.label} para baixo`}
                disabled={!canDown}
                onClick={() => moveCategory(categoryId, "down")}
              >
                <ArrowDown size={12} strokeWidth={2} aria-hidden />
              </button>
              {onCategoryRowVisibilityChange ? (
                <button
                  type="button"
                  className={styles.action}
                  aria-label={`Ocultar ${cat.label}`}
                  onClick={() => hideCategory(categoryId)}
                >
                  <X size={12} strokeWidth={2} aria-hidden />
                </button>
              ) : null}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
