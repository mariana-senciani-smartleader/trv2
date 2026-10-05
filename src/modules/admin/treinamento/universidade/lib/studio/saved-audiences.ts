import type { AcademyAudience } from './studio-types'
import { SEGMENT_DIMENSIONS } from './segmentation'
import { normalizeSearch } from './content-filters'
import { notifyStudioDataChange, STUDIO_SAVED_AUDIENCES_KEY } from './studio-events'

export interface SavedAudience {
  id: string
  name: string
  audience: AcademyAudience
  createdAt: string
  updatedAt: string
  archivedAt?: string
}

const STORAGE_KEY = STUDIO_SAVED_AUDIENCES_KEY
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isStrings = (value: unknown): value is string[] => Array.isArray(value) && value.every((entry) => typeof entry === 'string')

function parseAudience(value: unknown): AcademyAudience | null {
  if (!isRecord(value) || (value.mode !== 'all' && value.mode !== 'segmented') || !isRecord(value.filters)) return null
  const filters: AcademyAudience['filters'] = {}
  for (const { id } of SEGMENT_DIMENSIONS) {
    const values = value.filters[id]
    if (values !== undefined && !isStrings(values)) return null
    if (isStrings(values) && values.length) filters[id] = [...new Set(values)]
  }
  if (value.includedPersonIds !== undefined && !isStrings(value.includedPersonIds)) return null
  return { mode: value.mode, filters, configured: true, ...(isStrings(value.includedPersonIds) ? { includedPersonIds: [...new Set(value.includedPersonIds)] } : {}) }
}

function readAll(): SavedAudience[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  // Do not overwrite an unreadable library with an empty successful save.
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new Error('Não foi possível ler os públicos salvos. Os dados existentes foram preservados.')
  return parsed.map((entry: unknown) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.name !== 'string' || typeof entry.createdAt !== 'string' || typeof entry.updatedAt !== 'string') throw new Error('Há um público salvo em formato inválido. Os dados existentes foram preservados.')
    const audience = parseAudience(entry.audience)
    if (!audience) throw new Error('Não foi possível ler as regras de um público salvo.')
    return { id: entry.id, name: entry.name, audience, createdAt: entry.createdAt, updatedAt: entry.updatedAt, ...(typeof entry.archivedAt === 'string' ? { archivedAt: entry.archivedAt } : {}) }
  })
}

export function getSavedAudiences(): SavedAudience[] {
  return readAll().filter((entry) => !entry.archivedAt).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
}

export function audienceRulesEqual(a: AcademyAudience, b: AcademyAudience): boolean {
  const key = (audience: AcademyAudience) => JSON.stringify({
    mode: audience.mode,
    filters: audience.mode === 'all' ? [] : SEGMENT_DIMENSIONS.flatMap(({ id }) => audience.filters[id]?.length ? [[id, [...new Set(audience.filters[id])].sort()]] : []),
    people: audience.mode === 'all' ? [] : [...new Set(audience.includedPersonIds ?? [])].sort(),
  })
  return key(a) === key(b)
}

export function saveReusableAudience(name: string, audience: AcademyAudience, id?: string): SavedAudience {
  const cleanName = name.trim().replace(/\s+/g, ' ')
  if (cleanName.length < 3 || cleanName.length > 60) throw new Error('Use um nome entre 3 e 60 caracteres.')
  if (audience.configured === false) throw new Error('Defina o público antes de salvá-lo.')
  const parsed = parseAudience(audience)
  if (!parsed) throw new Error('Confira as regras deste público.')
  const all = readAll()
  if (all.some((entry) => !entry.archivedAt && entry.id !== id && normalizeSearch(entry.name) === normalizeSearch(cleanName))) throw new Error('Já existe um público com esse nome. Escolha outro nome ou atualize o público existente.')
  const existing = id ? all.find((entry) => entry.id === id && !entry.archivedAt) : undefined
  if (id && !existing) throw new Error('Este público não está mais disponível. Salve como novo.')
  const now = new Date().toISOString()
  const saved: SavedAudience = { id: existing?.id ?? `audience_${crypto.randomUUID()}`, name: cleanName, audience: parsed, createdAt: existing?.createdAt ?? now, updatedAt: now }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing ? all.map((entry) => entry.id === id ? saved : entry) : [...all, saved]))
  notifyStudioDataChange()
  return structuredClone(saved)
}

export function archiveReusableAudience(id: string): void {
  const all = readAll()
  if (!all.some((entry) => entry.id === id && !entry.archivedAt)) throw new Error('Este público não está mais disponível.')
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all.map((entry) => entry.id === id ? { ...entry, archivedAt: new Date().toISOString() } : entry)))
  notifyStudioDataChange()
}
