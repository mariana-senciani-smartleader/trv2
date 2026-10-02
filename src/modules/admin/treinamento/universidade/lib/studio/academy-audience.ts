import type { AcademyAudience } from "./studio-types"
import {
  MOCK_COLABORADORES,
  SEGMENT_DIMENSIONS,
  type Colaborador,
  type SegmentDimension,
} from "../../../../../../data/orgSegmentation"

/** Audience default quando o draft ainda não tem segmentação salva. */
export const DEFAULT_AUDIENCE: AcademyAudience = { mode: "all", filters: {} }

/** Só as dimensões com ao menos um valor selecionado. */
function activeFilters(audience: AcademyAudience): [SegmentDimension, string[]][] {
  return Object.entries(audience.filters)
    .filter((entry): entry is [SegmentDimension, string[]] => Array.isArray(entry[1]) && entry[1].length > 0)
}

/** Um colaborador é elegível quando bate com >=1 valor de CADA dimensão
 *  preenchida (AND entre dimensões, OR dentro da dimensão). */
export function isEligible(colaborador: Colaborador, audience: AcademyAudience): boolean {
  if (audience.configured === false) return false
  if (audience.mode === "all") return true
  if (audience.includedPersonIds?.includes(colaborador.id)) return true
  return activeFilters(audience).every(([dim, values]) => values.includes(colaborador[dim]))
}

/** Quantos colaboradores veriam a academia com a segmentação atual. */
export function countEligible(audience: AcademyAudience): number {
  return MOCK_COLABORADORES.reduce((acc, c) => acc + (isEligible(c, audience) ? 1 : 0), 0)
}

/** Resumo curto do público pra listagem · "Todos" ou "3 cargos · 2 unidades". */
export function audienceSummary(audience: AcademyAudience | undefined): string {
  if (audience?.configured === false) return "Público pendente"
  if (!audience || audience.mode === "all") return "Todos"
  const parts = activeFilters(audience).map(([dim, values]) => {
    const meta = SEGMENT_DIMENSIONS.find((d) => d.id === dim)
    const noun = values.length === 1 ? meta?.singular ?? dim : meta?.label.toLowerCase() ?? dim
    return `${values.length} ${noun}`
  })
  if (audience.includedPersonIds?.length) parts.push(`${audience.includedPersonIds.length} inclusões individuais`)
  return parts.length > 0 ? parts.join(" · ") : "Segmentado"
}
