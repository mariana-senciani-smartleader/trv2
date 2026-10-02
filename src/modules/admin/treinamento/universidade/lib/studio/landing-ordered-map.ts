import { academyCategories } from "@/lib/academy-data"
import { getAcademyLibrary } from './academy-library'
import { getContents, getTrails } from './catalog-persistence'
import type { Academy } from "@/lib/academy-data"
import {
  extraContents,
  learningTrails,
  trendingContents,
  videoContents,
} from "@/lib/content-data"
import type { LearningTrail, VideoContent } from "@/lib/content-data"
import { resolveShowcaseSource, SHOWCASE_ITEMS } from './showcase-data'

/**
 * Reconstroi o `orderedMap` (cat -> Academy[]) a partir de IDs persistidos.
 * Com chave presente em `savedIds`, a lista é exata (curadoria). Sem chave,
 * cai no default da categoria.
 */
export function buildLandingOrderedMap(
  savedIds?: Record<string, string[]>,
  academies = getAcademyLibrary(),
): Record<string, Academy[]> {
  const map: Record<string, Academy[]> = {}
  const academyById = new Map(academies.flatMap((a) => [[a.id, a], [a.slug, a]] as const))

  for (const cat of academyCategories) {
    const ids = savedIds?.[cat.id]
    if (ids !== undefined) {
      map[cat.id] = ids
        .map((id) => academyById.get(id))
        .filter((a): a is Academy => Boolean(a))
      continue
    }
    if (cat.id === "recomendada") {
      map["recomendada"] = academies.slice(0, 6)
      continue
    }
    map[cat.id] = academies.filter((a) => a.category === cat.id)
  }
  return map
}

export function academyMapToIds(
  map: Record<string, Academy[]>,
): Record<string, string[]> {
  const ids: Record<string, string[]> = {}
  for (const [catId, list] of Object.entries(map)) {
    ids[catId] = list.map((a) => a.id)
  }
  return ids
}

export function academiesNotInRow(row: Academy[]): Academy[] {
  const academies = getAcademyLibrary()
  const inRow = new Set(row.map((a) => a.id))
  return academies.filter((a) => !inRow.has(a.id))
}

/** IDs default do showcase (alinham com SHOWCASE_ITEMS em university-landing). */
export const DEFAULT_SHOWCASE_ACADEMY_IDS = [
  "lideranca",
  "vendas",
  "tecnologia",
  "pessoas",
  "financas",
  "comunicacao",
  "marketing",
] as const

const SHOWCASE_SLUG_BY_ID: Record<string, string> = {
  lideranca: "lideranca",
  vendas: "vendedores",
  tecnologia: "inovacao",
  pessoas: "recursos-humanos",
  financas: "financas",
  comunicacao: "comunicacao",
  marketing: "marketing",
}

export function academiesFromShowcaseIds(ids?: string[]): Academy[] {
  const academies = getAcademyLibrary()
  const keys =
    ids ?? [...DEFAULT_SHOWCASE_ACADEMY_IDS]
  const result: Academy[] = []
  const seen = new Set<string>()
  for (const key of keys) {
    const slug = resolveShowcaseSource(key)?.slug ?? SHOWCASE_SLUG_BY_ID[key] ?? key
    const academy = academies.find(
      (item) => item.id === key || item.slug === key || item.slug === slug,
    )
    if (!academy || seen.has(academy.id)) continue
    seen.add(academy.id)
    result.push(academy)
  }
  return result
}

export function showcaseIdsFromAcademies(list: Academy[]): string[] {
  return list.map((academy) => SHOWCASE_ITEMS.find((item) => item.slug === academy.slug)?.id ?? `academy:${academy.id}`)
}

/** Slides do carrossel `FeaturedTrailCard` (bloco `featured-trail`). */
const DEFAULT_FEATURED_TRAILS = learningTrails.slice(0, 5)

/**
 * Cards do grid `learning-trails`. Historicamente era `learningTrails.slice(1)`
 * hardcoded na landing · a primeira trilha ficava só no carrossel acima.
 */
const DEFAULT_GRID_TRAILS = learningTrails.slice(1)

function resolveTrails(
  ids: string[] | undefined,
  fallback: LearningTrail[],
): LearningTrail[] {
  const byId = new Map(getTrails().map((trail) => [trail.id, trail]))
  const result: LearningTrail[] = []
  const seen = new Set<string>()
  for (const id of ids ?? fallback.map((trail) => trail.id)) {
    const trail = byId.get(id)
    if (!trail || seen.has(trail.id)) continue
    seen.add(trail.id)
    result.push(trail)
  }
  return result
}

export function trailsFromIds(ids?: string[]): LearningTrail[] {
  return resolveTrails(ids, DEFAULT_FEATURED_TRAILS)
}

export function gridTrailsFromIds(ids?: string[]): LearningTrail[] {
  return resolveTrails(ids, DEFAULT_GRID_TRAILS)
}

export function trailsNotIn(ids: string[]): LearningTrail[] {
  const inList = new Set(ids)
  return getTrails().filter((trail) => !inList.has(trail.id))
}

const FEATURED_CONTENT_POOL: VideoContent[] = (() => {
  const seen = new Set<string>()
  const pool: VideoContent[] = []
  for (const item of [...videoContents, ...trendingContents, ...extraContents]) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    pool.push(item)
  }
  return pool
})()

export const DEFAULT_FEATURED_CONTENT_IDS = FEATURED_CONTENT_POOL.slice(0, 10).map(
  (item) => item.id,
)

export function contentsFromIds(ids?: string[]): VideoContent[] {
  const keys = ids ?? DEFAULT_FEATURED_CONTENT_IDS
  const byId = new Map(getContents().map((item) => [item.id, item]))
  const result: VideoContent[] = []
  const seen = new Set<string>()
  for (const id of keys) {
    const item = byId.get(id)
    if (!item || seen.has(item.id)) continue
    seen.add(item.id)
    result.push(item)
  }
  return result
}

export function contentsNotIn(ids: string[]): VideoContent[] {
  const inList = new Set(ids)
  return getContents().filter((item) => !inList.has(item.id))
}
