import { categories, type Content } from './catalog'
import { getContents } from './catalog-persistence'
export interface UniversityCategory {
  id: string
  name: string
  description: string
  automatic: boolean
  visible: boolean
  contentIds: string[]
}
export function defaultUniversityCategories(): UniversityCategory[] {
  return [
    ['continue', 'Continue Aprendendo', 'Cursos já iniciados'],
    ['mandatory', 'Obrigatórios', 'Cursos obrigatórios'],
    [
      'favorites',
      'Favoritos',
      'Cursos que o colaborador marcou como favoritos',
    ],
    [
      'enrolled',
      'Seus Cursos',
      'Cursos em que o colaborador está inscrito via turma',
    ],
    ['uncategorized', 'Sem categoria', 'Todos os cursos sem uma categoria'],
  ]
    .map(([id, name, description]): UniversityCategory => ({
      id,
      name,
      description,
      automatic: true,
      visible: true,
      contentIds: [],
    }))
    .concat(
      categories.map((c) => ({
        ...c,
        automatic: false,
        visible: true,
        contentIds: getContents()
          .filter((content) => content.categoryIds.includes(c.id))
          .map((content) => content.id),
      }))
    )
}
export function categoryContents(
  category: UniversityCategory,
  contents: Content[],
  activity: { started: string[]; favorites: string[]; enrolled: string[] }
): Content[] {
  return contents.filter(
    (c) =>
      c.visible &&
      (category.id === 'continue'
        ? activity.started.includes(c.id)
        : category.id === 'favorites'
        ? activity.favorites.includes(c.id)
        : category.id === 'enrolled'
        ? activity.enrolled.includes(c.id)
        : category.id === 'mandatory'
        ? c.categoryIds.includes('governanca')
        : category.id === 'uncategorized'
        ? c.categoryIds.length === 0
        : category.contentIds.includes(c.id))
  )
}
