/**
 * Progresso do colaborador por curso/academia (global, persistido em localStorage).
 * Permite filtrar por "Em andamento" e "Não começados".
 */

const STORAGE_KEY = "smartleader-course-progress"
const FILTER_STORAGE_KEY = "smartleader-course-filter"
const COMPLETED_AT_KEY = "smartleader-course-completed-at"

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
    const next = Math.min(100, Math.max(0, percent))
    map[academyId] = next
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map))
    /* A data de conclusão é a do momento em que o curso fecha · é o que a aba
       "Meus certificados" mostra. Só grava na primeira vez. */
    if (next === 100 && !getCompletedAt(academyId)) {
      const rawDates = localStorage.getItem(COMPLETED_AT_KEY)
      const dates = (rawDates ? JSON.parse(rawDates) : {}) as Record<string, string>
      dates[academyId] = new Date().toISOString()
      localStorage.setItem(COMPLETED_AT_KEY, JSON.stringify(dates))
    }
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

/**
 * Seed da demo · só os cursos listados aqui nascem com progresso. Antes o seed
 * vinha de um hash do id, então curso nenhum começado aparecia como concluído e
 * o conjunto mudava sem motivo. Quem não está aqui começa em 0 · não iniciado,
 * e abre o player em "Iniciar curso".
 *
 * Oito cursos em andamento (1-99) pra "Continue Aprendendo" encher e virar
 * carrossel, mais um já concluído pra alimentar "Cursos concluídos" e os
 * certificados.
 */
const SEED_PROGRESS: Record<string, number> = {
  "1": 30, // Liderança que Inspira
  "2": 15, // Inovação e Transformação Digital
  "3": 50, // Gestão por Competências
  "4": 70, // Gestão de Projetos na Prática
  "6": 45, // Inteligência Emocional no Trabalho
  "t1": 20, // Metodologias Ágeis na Prática
  "t2": 60, // Bem-estar e Saúde no Trabalho
  "t3": 85, // Diversidade e Inclusão
  "5": 100, // Cultura e Propósito Organizacional · concluído
}

/** Data de conclusão dos cursos que já nascem concluídos (certificado emitido). */
const SEED_COMPLETED_AT: Record<string, string> = {
  "5": "2026-11-14T12:00:00.000Z",
}

function getSeedProgress(academyId: string): number {
  return SEED_PROGRESS[academyId] ?? 0
}

/** ISO da conclusão, ou `null` se o curso ainda não foi concluído. */
export function getCompletedAt(academyId: string): string | null {
  if (typeof window === "undefined") return SEED_COMPLETED_AT[academyId] ?? null
  try {
    const raw = localStorage.getItem(COMPLETED_AT_KEY)
    const map = (raw ? JSON.parse(raw) : {}) as Record<string, string>
    return map[academyId] ?? SEED_COMPLETED_AT[academyId] ?? null
  } catch {
    return SEED_COMPLETED_AT[academyId] ?? null
  }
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
