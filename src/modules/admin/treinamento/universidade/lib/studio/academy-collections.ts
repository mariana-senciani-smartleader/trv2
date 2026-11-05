import { getContents, getTrails } from './catalog-persistence'
import { deriveCourseCategories } from './catalog'
import type { AcademyContentLink, AcademyContentState, AcademyTrailLink, PageConfig } from './studio-types'

export function resolveCollectionIds(selected: string[] | undefined, fallback: string[], allowed: string[]): string[] {
  const valid = new Set(allowed)
  return [...new Set(selected ?? fallback)].filter((id) => valid.has(id))
}

export function getAcademyCollections(state: AcademyContentState = {}, contentIds: string[] = [], trailIds: string[] = []) {
  const contents = getContents()
  const trails = getTrails()
  const allowedContents = resolveCollectionIds(contentIds, [], contents.filter((item) => item.visible).map((item) => item.id))
  const allowedTrails = resolveCollectionIds(trailIds, trails.map((item) => item.id), trails.map((item) => item.id))
  const categories = deriveCourseCategories(undefined, contents)
  return {
    featuredContentIds: resolveCollectionIds(state.featuredContentIds, [], allowedContents),
    featuredTrailIds: resolveCollectionIds(state.featuredTrailIds, [], allowedTrails),
    gridTrailIds: resolveCollectionIds(state.gridTrailIds, allowedTrails.filter((id) => !state.featuredTrailIds?.includes(id)), allowedTrails),
    categoryContentIds: Object.fromEntries(categories.map((item) => [item.id,
      resolveCollectionIds(state.categoryContentIds?.[item.id], item.contentIds, allowedContents),
    ])),
  }
}

export type AcademyCollectionKey = 'featuredContentIds' | 'featuredTrailIds' | 'gridTrailIds' | `category.${string}`

/** One config update: curating a block also links newly selected records without removing other links. */
export function updateAcademyCollection(config: PageConfig, key: AcademyCollectionKey, selection: string[]): PageConfig {
  const isContent = key === 'featuredContentIds' || key.startsWith('category.')
  const ids = resolveCollectionIds(selection, [], (isContent ? getContents() : getTrails()).map((item) => item.id))
  const state = config.academyContent ?? {}
  const academyContent = key.startsWith('category.')
    ? { ...state, categoryContentIds: { ...state.categoryContentIds, [key.slice('category.'.length)]: ids } }
    : { ...state, [key]: ids }
  const next: PageConfig = { ...config, academyContent }
  if (isContent) {
    const links = new Map((config.academyContents ?? []).map((link) => [link.contentId, link]))
    ids.forEach((contentId) => { if (!links.has(contentId)) links.set(contentId, { contentId, visible: true }) })
    next.academyContents = [...links.values()]
  } else {
    const links = new Map((config.academyTrails ?? []).map((link) => [link.trailId, link]))
    ids.forEach((trailId) => { if (!links.has(trailId)) links.set(trailId, { trailId, visible: true }) })
    next.academyTrails = [...links.values()]
  }
  return next
}

/** Detaching removes editorial references; hiding only pauses their display. */
export function updateAcademyContentLinks(config: PageConfig, links: AcademyContentLink[]): PageConfig {
  const allowed = links.map((link) => link.contentId)
  const state = config.academyContent ?? {}
  return {
    ...config,
    academyContents: links,
    academyContent: {
      ...state,
      featuredContentIds: state.featuredContentIds?.filter((id) => allowed.includes(id)),
      categoryContentIds: state.categoryContentIds && Object.fromEntries(Object.entries(state.categoryContentIds).map(([key, ids]) => [key, ids.filter((id) => allowed.includes(id))])),
    },
  }
}

/** Same rule for trails: detaching drops editorial references, hiding keeps them. */
export function updateAcademyTrailLinks(config: PageConfig, links: AcademyTrailLink[]): PageConfig {
  const allowed = links.map((link) => link.trailId)
  const state = config.academyContent ?? {}
  return {
    ...config,
    academyTrails: links,
    academyContent: {
      ...state,
      featuredTrailIds: state.featuredTrailIds?.filter((id) => allowed.includes(id)),
      gridTrailIds: state.gridTrailIds?.filter((id) => allowed.includes(id)),
    },
  }
}
