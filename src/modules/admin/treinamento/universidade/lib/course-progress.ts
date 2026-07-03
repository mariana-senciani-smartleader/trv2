/**
 * Progresso do colaborador por curso/academia (global, persistido em localStorage).
 * Permite filtrar por "Em andamento" e "Não começados".
 */

const STORAGE_KEY = "smartleader-course-progress"
const FILTER_STORAGE_KEY = "smartleader-course-filter"

export type ProgressFilter = "all" | "in_progress" | "not_started"

/** Progresso em % (0 = não começado, 1–99 = em andamento, 100 = concluído) */
export function getProgress(academyId: string): number {
  if (typeof window === "undefined") return 0
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getSeedProgress(academyId)
    const map = JSON.parse(raw) as Record<string, number>
    if (map[academyId] != null) return Math.min(100, Math.max(0, map[academyId]))
    return getSeedProgress(academyId)
  } catch {
    return 0
  }
}

/** Salva progresso (ex.: ao concluir na tela de detalhe). */
export function setProgress(academyId: string, percent: number): void {
  if (typeof window === "undefined") return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const map = (raw ? JSON.parse(raw) : {}) as Record<string, number>
    map[academyId] = Math.min(100, Math.max(0, percent))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

/** Retorna mapa de progresso para todos os ids já salvos (e seed). Usado para filtrar listas. */
export function getAllProgress(academyIds: string[]): Record<string, number> {
  const map: Record<string, number> = {}
  for (const id of academyIds) {
    map[id] = getProgress(id)
  }
  return map
}

/** Seed inicial para demo: alguns concluídos, alguns em andamento, maioria não começados. */
function getSeedProgress(academyId: string): number {
  const hash = academyId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const mod = hash % 10
  if (mod === 0) return 100
  if (mod <= 3) return (hash % 70) + 10
  return 0
}

export function getProgressFilter(): ProgressFilter {
  if (typeof window === "undefined") return "all"
  try {
    const v = localStorage.getItem(FILTER_STORAGE_KEY)
    if (v === "in_progress" || v === "not_started" || v === "all") return v
    return "all"
  } catch {
    return "all"
  }
}

export function setProgressFilter(filter: ProgressFilter): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(FILTER_STORAGE_KEY, filter)
  } catch {
    // ignore
  }
}

export function matchesProgressFilter(progress: number, filter: ProgressFilter): boolean {
  if (filter === "all") return true
  if (filter === "not_started") return progress === 0
  if (filter === "in_progress") return progress > 0 && progress < 100
  return true
}
