/**
 * Favoritos do colaborador (conteúdos) — persistidos em localStorage.
 */

const STORAGE_KEY = "smartleader-favorites"

export function getFavorites(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as unknown
    return Array.isArray(arr) ? arr.filter((id): id is string => typeof id === "string") : []
  } catch {
    return []
  }
}

export function setFavorites(ids: string[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]))
  } catch {
    // ignore
  }
}

export function isFavorite(id: string): boolean {
  return getFavorites().includes(id)
}

export function toggleFavorite(id: string): string[] {
  const current = getFavorites()
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
  setFavorites(next)
  return next
}
