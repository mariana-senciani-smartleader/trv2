import { toConteudoItem } from "./catalog"
import { contents } from "./catalog-persistence"

/** Conteúdo listado na aba Conteúdos do hub (por academia). */
export type ConteudoTipo = "video" | "curso" | "trilha"

/** Tipo do asset interno: vídeo, PDF, SCORM, etc. */
export type ConteudoKind = "video" | "pdf" | "scorm" | "article"

export interface ConteudoItem {
  id: string
  name: string
  type: ConteudoTipo
  /** Tipo do recurso (vídeo, PDF, SCORM...) para exibir no visualizador. */
  contentKind: ConteudoKind
  /** URL do conteúdo (vídeo, PDF, SCORM index, etc.). */
  contentUrl: string
  duration: string
  enrolled: number
  visible: boolean
  academyId: string
}

/**
 * Lista de conteúdos derivada do catálogo canônico (`catalog.ts`). Antes era um
 * literal de 8 itens (`c1..c8`) desconexo do preview · agora é um adapter sobre
 * os 24 itens ricos, todos atribuídos à Universidade (`UNIVERSITY_ID`). Mantido
 * pra não quebrar consumidores legados (`AcademiesManager`, `hub-kpis`) e pra
 * derivar os vínculos iniciais de uma academia ainda não curada. A gestão real
 * vive em `/studio/conteudos`.
 */
export const MOCK_CONTEUDOS: ConteudoItem[] = contents.map(toConteudoItem)

export function getConteudos(academyId: string | null): ConteudoItem[] {
  if (!academyId) return MOCK_CONTEUDOS
  return MOCK_CONTEUDOS.filter((c) => c.academyId === academyId)
}

export function formatEnrolled(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}
