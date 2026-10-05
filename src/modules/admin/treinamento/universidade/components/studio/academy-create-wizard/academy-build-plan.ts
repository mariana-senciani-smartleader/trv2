import { ACADEMY_SECTIONS } from "@/lib/studio/academy-sections"
import type { PageConfig } from "@/lib/studio/studio-types"
import type { BuildEvent, BuildPlanItem } from "../create-wizard/build-plan"

export function getAcademyBuildPlan(config: PageConfig): BuildPlanItem[] {
  const ac = config.academyContent ?? {}
  const visibility = ac.sectionVisibility
  const order = ac.sectionOrder

  const byId = new Map(ACADEMY_SECTIONS.map((s) => [s.id, s]))
  const pinned = ACADEMY_SECTIONS.filter((s) => s.pinned).map((s) => s.id)
  const base =
    order && order.length > 0 ? [...order] : ACADEMY_SECTIONS.map((s) => s.id)
  const rest = base.filter((id) => !pinned.includes(id))
  const missing = ACADEMY_SECTIONS.map((s) => s.id).filter(
    (id) => !pinned.includes(id) && !rest.includes(id),
  )
  const full = [...pinned, ...rest, ...missing]

  return full
    .map((id) => byId.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .filter((s) => s.pinned || visibility?.[s.id] !== false)
    .map((s) => ({ id: s.id, label: s.label }))
}

const PREAMBLE = [
  "Aplicando template da academia",
  "Personalizando nome e identidade",
  "Atrelando conteúdos e público",
]

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export async function* runAcademyBuild(
  plan: BuildPlanItem[],
  signal?: AbortSignal,
): AsyncGenerator<BuildEvent> {
  const startedAt = Date.now()
  const aborted = () => Boolean(signal?.aborted)

  for (const message of PREAMBLE) {
    if (aborted()) return
    yield { type: "log", message }
    await wait(280 + Math.random() * 200)
  }

  for (const item of plan) {
    if (aborted()) return
    yield { type: "log", message: `Compondo ${item.label}` }
    await wait(240 + Math.random() * 220)
    if (aborted()) return
    yield { type: "section", id: item.id }
  }

  if (aborted()) return
  yield { type: "log", message: "Academia pronta" }
  await wait(260)
  if (aborted()) return
  yield { type: "done", durationMs: Date.now() - startedAt }
}
