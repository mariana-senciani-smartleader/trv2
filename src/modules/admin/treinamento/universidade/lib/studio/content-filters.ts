export function durationMinutes(value: string): number | null {
  const normalized = value.trim().toLowerCase().replace(',', '.')
  if (!normalized || normalized === '-' || normalized === '—') return null
  const match = normalized.match(/^(?:(\d+(?:\.\d+)?)\s*h(?:oras?)?)?\s*(?:(\d+(?:\.\d+)?)\s*(?:min(?:utos?)?|m))?$/)
  if (match && (match[1] || match[2])) return Math.round(Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0))
  return /^\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : null
}

export function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
}

export function mergeFilteredSelection(previous: string[], visible: string[], selected: string[]): string[] {
  const visibleIds = new Set(visible)
  return [...new Set([...previous.filter((id) => !visibleIds.has(id)), ...selected.filter((id) => visibleIds.has(id))])]
}
