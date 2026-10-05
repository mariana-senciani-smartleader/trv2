import { LANDING_SECTIONS } from "@/lib/studio/landing-sections"
import type { PageConfig } from "@/lib/studio/studio-types"

export interface BuildPlanItem {
  id: string
  label: string
}

/** Seções visíveis na ordem final · plano da animação de construção. */
export function getBuildPlan(config: PageConfig): BuildPlanItem[] {
  const landing = config.landing ?? {}
  const visibility = landing.sectionVisibility
  const order = landing.sectionOrder

  const byId = new Map(LANDING_SECTIONS.map((s) => [s.id, s]))
  const pinned = LANDING_SECTIONS.filter((s) => s.pinned).map((s) => s.id)
  const base =
    order && order.length > 0 ? [...order] : LANDING_SECTIONS.map((s) => s.id)
  const rest = base.filter((id) => !pinned.includes(id))
  const missing = LANDING_SECTIONS.map((s) => s.id).filter(
    (id) => !pinned.includes(id) && !rest.includes(id),
  )
  const full = [...pinned, ...rest, ...missing]

  return full
    .map((id) => byId.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .filter((s) => s.pinned || visibility?.[s.id] !== false)
    .map((s) => ({ id: s.id, label: s.label }))
}

export const BUILD_LOG_PREAMBLE = [
  "Aplicando template selecionado",
  "Configurando paleta de cores",
  "Montando composição da one-page",
]

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export type BuildEvent =
  | { type: "log"; message: string }
  | { type: "section"; id: string }
  | { type: "done"; durationMs: number }

/** Simula a construção · mesmo espírito do runRedesign do onboarding wb-updated. */
export async function* runUniversityBuild(
  plan: BuildPlanItem[],
  signal?: AbortSignal,
): AsyncGenerator<BuildEvent> {
  const startedAt = Date.now()
  const aborted = () => signal?.aborted === true

  for (const message of BUILD_LOG_PREAMBLE) {
    if (aborted()) return
    yield { type: "log", message }
    await wait(320 + Math.random() * 220)
  }

  for (const item of plan) {
    if (aborted()) return
    yield { type: "log", message: `Compondo ${item.label}` }
    await wait(260 + Math.random() * 240)
    if (aborted()) return
    yield { type: "section", id: item.id }
  }

  if (aborted()) return
  yield { type: "log", message: "Universidade pronta" }
  await wait(280)
  if (aborted()) return
  yield { type: "done", durationMs: Date.now() - startedAt }
}
