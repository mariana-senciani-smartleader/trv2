import { MOCK_COLABORADORES, SEGMENT_DIMENSIONS, type Colaborador } from './segmentation'
import { DEFAULT_AUDIENCE, isEligible } from './academy-audience'
import type { AcademyAudience } from './studio-types'

export type PreviewActivity = 'new' | 'active'
export type PreviewViewer = { kind: 'editor' } | { kind: 'person'; person: Colaborador } | { kind: 'invalid' }

export function resolvePreviewViewer(value: string | null): PreviewViewer {
  if (!value || value === 'editor') return { kind: 'editor' }
  const person = MOCK_COLABORADORES.find((entry) => entry.id === value)
  return person ? { kind: 'person', person } : { kind: 'invalid' }
}

export function previewUrl(id: string, published: boolean, viewer: string | null, activity: PreviewActivity): string {
  const params = new URLSearchParams()
  if (published) params.set('view', 'published')
  if (viewer && viewer !== 'editor') params.set('viewer', viewer)
  if (activity === 'active') params.set('activity', activity)
  const query = params.toString()
  return `/studio/preview/${encodeURIComponent(id)}${query ? `?${query}` : ''}`
}

export function previewAccess(person: Colaborador, audience: AcademyAudience = DEFAULT_AUDIENCE) {
  const allowed = isEligible(person, audience)
  if (audience.configured === false) return { allowed, reason: 'O público desta academia ainda não foi configurado.' }
  if (audience.mode === 'all') return { allowed, reason: 'Esta academia está disponível para toda a organização.' }
  if (audience.includedPersonIds?.includes(person.id)) return { allowed, reason: 'Esta pessoa foi incluída individualmente no público.' }
  const unmatched = SEGMENT_DIMENSIONS.filter(({ id }) => {
    const values = audience.filters[id]
    return values?.length && !values.includes(person[id])
  }).map(({ label }) => label.toLowerCase())
  return { allowed, reason: allowed ? 'Esta pessoa atende às regras do público.' : `Esta pessoa não atende às regras de ${unmatched.join(', ')}.` }
}

export function previewAudienceExamples(audience: AcademyAudience = DEFAULT_AUDIENCE) {
  return {
    included: MOCK_COLABORADORES.find((person) => isEligible(person, audience)),
    excluded: MOCK_COLABORADORES.find((person) => !isEligible(person, audience)),
  }
}

/** Stable demo activity, isolated from real favorites/progress and editorial choices. */
export function demoProgress(personId: string, contentId: string, activity: PreviewActivity): number {
  if (activity === 'new') return 0
  const hash = `${personId}:${contentId}`.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return hash % 4 === 0 ? 100 : hash % 4 === 1 ? 0 : 20 + (hash % 6) * 10
}

const sessionFavorites = new Map<string, string[]>()
export function getPreviewFavorites(key: string): string[] { return [...(sessionFavorites.get(key) ?? [])] }
export function togglePreviewFavorite(key: string, id: string): string[] {
  const current = getPreviewFavorites(key)
  const next = current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
  sessionFavorites.set(key, next)
  return [...next]
}
