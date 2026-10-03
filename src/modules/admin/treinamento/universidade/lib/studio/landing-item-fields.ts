import { getAcademyLibrary } from './academy-library'
import { getTrails } from './catalog-persistence'
import { contentsFromIds } from './landing-ordered-map'
import { resolveShowcaseSource } from './showcase-data'

export const DEFAULT_HERO_STATS = [
  { label: 'Conteúdo', value: '155', icon: 'BookOpen' },
  { label: 'Inscritos', value: '42.5K', icon: 'Users' },
  { label: 'Satisfação', value: '93%', icon: 'Trophy' },
]

export interface LandingItemField {
  key: string
  label: string
  fallback: string
  kind?: 'text' | 'multiline' | 'list' | 'image' | 'icon' | 'level'
}

/** Serialized lists preserve additions/removals and accept older scalar overrides. */
export function parseCopyList(raw: string | undefined, fallback: string[]): string[] {
  if (raw === undefined) return fallback
  try {
    const list: unknown = JSON.parse(raw)
    if (Array.isArray(list) && list.every((item): item is string => typeof item === 'string')) return list
  } catch { /* Old or malformed overrides retain the source values. */ }
  return fallback
}

export function getLandingItemFields(section: string, id: string, overrides: Record<string, string> = {}): LandingItemField[] {
  if (section === 'academy-showcase') {
    const item = resolveShowcaseSource(id)
    if (!item) return []
    const prefix = `showcase.item.${item.id}`
    return [
      { key: `showcase.sidebar.item.${item.id}`, label: 'Nome na navegação', fallback: item.sidebarLabel },
      { key: `${prefix}.eyebrow`, label: 'Selo da academia', fallback: item.academyLabel },
      { key: `${prefix}.name`, label: 'Título do card', fallback: item.name },
      { key: `${prefix}.role`, label: 'Descrição do card', fallback: item.role },
      { key: `${prefix}.image`, label: 'Imagem do card', fallback: item.image, kind: 'image' },
      { key: `${prefix}.tasks`, label: 'Conteúdos que a academia oferece', fallback: JSON.stringify(item.tasks), kind: 'list' },
    ]
  }
  if (section === 'featured-trail' || section === 'learning-trails') {
    const trail = getTrails().find((item) => item.id === id)
    if (!trail) return []
    const prefix = `featured-trail.${id}`
    return [
      { key: `${prefix}.title`, label: 'Título da trilha', fallback: trail.title },
      { key: `${prefix}.description`, label: 'Descrição da trilha', fallback: trail.description, kind: 'multiline' },
      { key: `${prefix}.thumbnail`, label: 'Imagem da trilha', fallback: trail.thumbnail, kind: 'image' },
      { key: `${prefix}.level`, label: 'Nível', fallback: trail.level, kind: 'level' },
      { key: `${prefix}.tags`, label: 'Tags da trilha', fallback: JSON.stringify(trail.tags.map((tag, index) => overrides[`${prefix}.tag.${index}`] ?? tag)), kind: 'list' },
      ...(section === 'featured-trail' ? [{ key: `${prefix}.cta`, label: 'Texto do botão', fallback: (trail.progress ?? 0) > 0 ? 'Continuar trilha' : 'Iniciar trilha' }] : []),
    ]
  }
  if (section === 'academy-destaques') {
    const item = contentsFromIds([id])[0]
    if (!item) return []
    return [
      { key: `destaque.${id}.title`, label: 'Título do conteúdo', fallback: item.title },
      { key: `destaque.${id}.subtitle`, label: 'Descrição do conteúdo', fallback: item.subtitle ?? '', kind: 'multiline' },
      { key: `destaque.${id}`, label: 'Imagem do conteúdo', fallback: item.heroImage || item.thumbnail, kind: 'image' },
    ]
  }
  if (section.startsWith('category.')) {
    const item = getAcademyLibrary().find((academy) => academy.id === id)
    if (!item) return []
    return [
      { key: `academy.${id}.name`, label: 'Nome no card', fallback: item.name },
      { key: `academy.${id}.shortDescription`, label: 'Descrição do card', fallback: item.shortDescription, kind: 'multiline' },
      { key: `academy.${id}.thumbnail`, label: 'Imagem do card', fallback: item.thumbnail, kind: 'image' },
      { key: `academy.${id}.tags`, label: 'Tags da academia', fallback: JSON.stringify(item.tags ?? []), kind: 'list' },
    ]
  }
  return []
}
