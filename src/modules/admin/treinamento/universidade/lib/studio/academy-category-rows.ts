import {
  deriveCourseCategories,
  deriveCourseCategoriesForContentIds,
} from "@/lib/studio/catalog"
import { getContents } from "@/lib/studio/catalog-persistence"

export interface AcademyCategoryRow {
  id: string
  label: string
  contentIds: string[]
}

export function categoryTitleKey(categoryId: string): string {
  return `row.category.${categoryId}.title`
}

/**
 * Categorias mocadas com conteúdo. Sem vínculos · catálogo demo inteiro
 * (mesmo critério do wizard). Com vínculos · só categorias do conjunto.
 */
export function getEditableAcademyCategories(
  attachedContentIds?: string[],
): AcademyCategoryRow[] {
  const items = getContents()
  if (attachedContentIds === undefined) {
    return deriveCourseCategories(undefined, items).filter(
      (row) => row.contentIds.length > 0,
    )
  }
  return deriveCourseCategoriesForContentIds(
    attachedContentIds,
    undefined,
    items,
  )
}

export function buildCategoryRowOrder(
  availableIds: string[],
  saved: string[] | undefined,
): string[] {
  const userOrder = saved && saved.length > 0 ? saved : availableIds
  const validUser = userOrder.filter((id) => availableIds.includes(id))
  const remaining = availableIds.filter((id) => !validUser.includes(id))
  return [...validUser, ...remaining]
}
