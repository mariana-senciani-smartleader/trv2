import { getContents, getTrails } from './catalog-persistence'
import type { LandingItemField } from './landing-item-fields'
import { categories } from './catalog'

export function getAcademyItemFields(itemId: string): LandingItemField[] {
  const [kind, id] = itemId.split('/')
  if (kind === 'category') {
    const category = categories.find((entry) => entry.id === id)
    if (!category) return []
    return [
      { key: `row.category.${id}.title`, label: 'Título da categoria', fallback: category.name },
      { key: `row.category.${id}.subtitle`, label: 'Descrição da categoria', fallback: '', kind: 'multiline' },
    ]
  }
  if (kind === 'content') {
    const item = getContents().find((entry) => entry.id === id)
    if (!item) return []
    return [
      { key: `content.${id}.title`, label: 'Título do card', fallback: item.title },
      { key: `content.${id}.subtitle`, label: 'Subtítulo', fallback: item.subtitle, kind: 'multiline' },
      { key: `content.${id}.image`, label: 'Imagem do conteúdo', fallback: item.thumbnail, kind: 'image' },
    ]
  }
  const item = getTrails().find((entry) => entry.id === id)
  if (!item) return []
  return [
    { key: `trilha.${id}.title`, label: 'Título da trilha', fallback: item.title },
    { key: `trilha.${id}.description`, label: 'Descrição', fallback: item.description, kind: 'multiline' },
    { key: `trilha.${id}.thumbnail`, label: 'Imagem da trilha', fallback: item.thumbnail, kind: 'image' },
    { key: `trilha.${id}.tags`, label: 'Tags da trilha', fallback: JSON.stringify(item.tags), kind: 'list' },
    { key: `trilha.${id}.level`, label: 'Nível', fallback: item.level, kind: 'level' },
  ]
}
