import { getAcademyPages } from './academy-library'
import { getContents, getTrails } from './catalog-persistence'
import { MOCK_COLABORADORES } from './segmentation'
import { DEFAULT_AUDIENCE, isEligible } from './academy-audience'
import { academies as seeds } from '../academy-data'
import type { LearningAssignment, LearningData } from './learning-analytics'

/** Mix the final bits so sequential catalogue/person IDs do not create identical cohorts. */
export const demoHash = (text: string) => {
  const value = [...text].reduce(
    (n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0,
    7
  )
  const mixed = Math.imul(value ^ (value >>> 16), 0x45d9f3b)
  return (mixed ^ (mixed >>> 16)) >>> 0
}
const hash = demoHash
const dateBefore = (end: string, days: number) => {
  const date = new Date(`${end}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

/** Read-only fixtures over the current library. Missing seed associations are
 * completed in memory only. Explicit empty lists and saved audiences are respected. */
export function loadLearningDemo(end: string): LearningData {
  const contents = getContents()
  const trails = getTrails()
  const validContents = new Set(
    contents.filter((c) => c.visible).map((c) => c.id)
  )
  const academies = getAcademyPages().map((a) => ({
    id: a.id,
    name: a.name,
    status: a.status,
    eligiblePersonIds: MOCK_COLABORADORES.filter((p) =>
      a.audience
        ? isEligible(p, a.audience ?? DEFAULT_AUDIENCE)
        : hash(a.id + p.id) % 4 !== 0
    ).map((p) => p.id),
    contentIds: [
      ...new Set([
        ...(a.config.academyContents === undefined
          ? contents.filter((c) => hash(a.id + c.id) % 3 === 0).map((c) => c.id)
          : a.config.academyContents
              .filter((c) => c.visible)
              .map((c) => c.contentId)),
        ...trails
          .filter((t) =>
            a.config.academyTrails?.some(
              (link) => link.visible && link.trailId === t.id
            )
          )
          .flatMap((t) => t.contentIds),
      ]),
    ].filter((id) => validContents.has(id)),
  }))
  const seeded = new Set(seeds.flatMap((a) => [a.id, a.slug]))
  const records = new Map<string, LearningAssignment>()
  for (const academy of academies) {
    if (!seeded.has(academy.id)) continue
    for (const personId of academy.eligiblePersonIds)
      for (const contentId of academy.contentIds) {
        const id = `${personId}:${contentId}`
        if (hash('enrollment:' + id) % 6 === 0) continue
        const existing = records.get(id)
        if (existing) {
          existing.academyIds.push(academy.id)
          continue
        }
        const seed = hash(id)
        const age = seed % Math.max(1, (hash(contentId) % 85) + 1)
        const assignedAt = dateBefore(end, age)
        const active =
          hash('readiness:' + personId) % 100 <
          40 + (hash('activity:' + contentId) % 51)
        const completed = active && seed % 5 !== 0 && age > 5
        records.set(id, {
          id,
          personId,
          contentId,
          academyIds: [academy.id],
          assignedAt,
          completedAt: completed ? dateBefore(end, age - 4) : undefined,
          sessions: active
            ? [1, 2, 4]
                .filter((offset) => offset <= age)
                .map((offset, i) => ({
                  id: `${id}:${i}`,
                  at: dateBefore(end, age - offset),
                  seconds: 600 + (hash(`${id}:${i}`) % 2400),
                }))
            : [],
        })
      }
  }
  return {
    academies,
    people: MOCK_COLABORADORES.map((p) => ({
      id: p.id,
      name: p.name,
      area: p.area,
    })),
    contents: contents.map((c) => ({ id: c.id, name: c.title })),
    assignments: [...records.values()],
  }
}
