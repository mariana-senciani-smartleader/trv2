import { LANDING_SECTIONS } from "./landing-sections"
import type { PageConfig, UniversityLandingState } from "./studio-types"

/** Categorias de mudança usadas como chips no PublishModal. */
export type PublishChangeKind =
  | "identity"
  | "hero"
  | "sections"
  | "content"
  | "features"
  | "components"
  | "theme"

export interface PublishChangeChip {
  id: PublishChangeKind
  label: string
}

export interface PublishChangeSummary {
  /** Texto pronto pro textarea (versão + bullets). */
  defaultChangelog: string
  /** Chips detectados · todos entram no resumo por default. */
  chips: PublishChangeChip[]
  /** Linhas por categoria · pra remontar o texto ao toggle. */
  linesByKind: Partial<Record<PublishChangeKind, string[]>>
  /** Total de itens detectados. */
  changeCount: number
}

const CHIP_LABELS: Record<PublishChangeKind, string> = {
  identity: "Identidade",
  hero: "Hero",
  sections: "Seções",
  content: "Conteúdo",
  features: "Funcionalidades",
  components: "Componentes",
  theme: "Tema",
}

const SECTION_LABEL = new Map(LANDING_SECTIONS.map((s) => [s.id, s.label]))

function stableStringify(value: unknown): string {
  return JSON.stringify(value ?? null)
}

function landingDiff(
  current: UniversityLandingState | undefined,
  baseline: UniversityLandingState | undefined,
): Partial<Record<PublishChangeKind, string[]>> {
  const cur = current ?? {}
  const base = baseline ?? {}
  const out: Partial<Record<PublishChangeKind, string[]>> = {}

  const push = (kind: PublishChangeKind, line: string) => {
    const list = out[kind] ?? []
    list.push(line)
    out[kind] = list
  }

  if ((cur.customLogoUrl ?? null) !== (base.customLogoUrl ?? null)) {
    push("identity", cur.customLogoUrl ? "Logo personalizado atualizado" : "Logo voltou ao padrão Smartleader")
  }
  if ((cur.customizer?.customFont ?? "") !== (base.customizer?.customFont ?? "")) {
    push("identity", "Tipografia da página alterada")
  }
  if ((cur.customizer?.customRadius ?? null) !== (base.customizer?.customRadius ?? null)) {
    push("identity", "Cantos / radius ajustados")
  }
  if ((cur.customizer?.baseColor ?? "") !== (base.customizer?.baseColor ?? "")) {
    push("identity", "Cor primária do customizer alterada")
  }

  if ((cur.heroTitle ?? "") !== (base.heroTitle ?? "")) {
    push("hero", "Título do hero alterado")
  }
  if ((cur.heroSubtitle ?? "") !== (base.heroSubtitle ?? "")) {
    push("hero", "Subtítulo do hero alterado")
  }
  if ((cur.heroBackgroundImage ?? null) !== (base.heroBackgroundImage ?? null)) {
    push("hero", "Fundo do hero alterado")
  }
  if (stableStringify(cur.heroStats) !== stableStringify(base.heroStats)) {
    push("hero", "KPIs do hero atualizados")
  }

  if (stableStringify(cur.sectionOrder) !== stableStringify(base.sectionOrder)) {
    push("sections", "Ordem das seções reorganizada")
  }
  if (stableStringify(cur.sectionVisibility) !== stableStringify(base.sectionVisibility)) {
    const curVis = cur.sectionVisibility ?? {}
    const baseVis = base.sectionVisibility ?? {}
    const ids = new Set([...Object.keys(curVis), ...Object.keys(baseVis)])
    for (const id of ids) {
      const now = curVis[id] !== false
      const before = baseVis[id] !== false
      if (now === before) continue
      const label = SECTION_LABEL.get(id) ?? id
      push("sections", now ? `Seção "${label}" reativada` : `Seção "${label}" ocultada`)
    }
    if (!(out.sections?.some((l) => l.includes("Seção")))) {
      push("sections", "Visibilidade de seções alterada")
    }
  }

  if (stableStringify(cur.textOverrides) !== stableStringify(base.textOverrides)) {
    push("content", "Textos da página editados")
  }
  if (stableStringify(cur.contentImageOverrides) !== stableStringify(base.contentImageOverrides)) {
    push("content", "Imagens de conteúdos atualizadas")
  }
  if (stableStringify(cur.iconOverrides) !== stableStringify(base.iconOverrides)) {
    push("content", "Ícones da página atualizados")
  }
  if (stableStringify(cur.categoryNames) !== stableStringify(base.categoryNames) ||
      stableStringify(cur.categoryDescs) !== stableStringify(base.categoryDescs)) {
    push("content", "Nomes/descrições de categorias alterados")
  }
  if (stableStringify(cur.orderedMap) !== stableStringify(base.orderedMap)) {
    push("content", "Ordem das academias nas linhas alterada")
  }
  if (stableStringify(cur.featuredTrailIds) !== stableStringify(base.featuredTrailIds)) {
    push("content", "Trilhas em destaque atualizadas")
  }
  if (stableStringify(cur.gridTrailIds) !== stableStringify(base.gridTrailIds)) {
    push("content", "Trilhas do grid atualizadas")
  }
  if (stableStringify(cur.featuredContentIds) !== stableStringify(base.featuredContentIds)) {
    push("content", "Conteúdos em destaque atualizados")
  }

  const curRec = cur.featureFlags?.recommendations !== false
  const baseRec = base.featureFlags?.recommendations !== false
  if (curRec !== baseRec) {
    push("features", curRec ? "Recomendações do time ligadas" : "Recomendações do time desligadas")
  }

  return out
}

function componentsDiff(
  current: PageConfig,
  baseline: PageConfig | null,
): string[] {
  if (!baseline) {
    if (current.components.length === 0) return []
    return [`${current.components.length} componente(s) na página`]
  }
  const baseMap = new Map(baseline.components.map((b) => [b.id, b]))
  const curMap = new Map(current.components.map((b) => [b.id, b]))
  const lines: string[] = []
  let added = 0
  let edited = 0
  let removed = 0
  for (const [id, block] of curMap) {
    const prev = baseMap.get(id)
    if (!prev) added++
    else if (stableStringify(prev.props) !== stableStringify(block.props) || prev.type !== block.type) {
      edited++
    }
  }
  for (const id of baseMap.keys()) {
    if (!curMap.has(id)) removed++
  }
  if (added) lines.push(`${added} componente(s) adicionado(s)`)
  if (edited) lines.push(`${edited} componente(s) editado(s)`)
  if (removed) lines.push(`${removed} componente(s) removido(s)`)
  return lines
}

function academyContentDiff(
  current: PageConfig,
  baseline: PageConfig | null,
): Partial<Record<PublishChangeKind, string[]>> {
  const cur = current.academyContent
  const base = baseline?.academyContent
  if (stableStringify(cur) === stableStringify(base)) return {}
  const out: Partial<Record<PublishChangeKind, string[]>> = {}
  if (stableStringify(cur?.hero) !== stableStringify(base?.hero)) {
    out.hero = ["Hero da academia atualizado"]
  }
  if (
    stableStringify(cur?.textOverrides) !== stableStringify(base?.textOverrides) ||
    stableStringify(cur?.sectionOrder) !== stableStringify(base?.sectionOrder) ||
    stableStringify(cur?.sectionVisibility) !== stableStringify(base?.sectionVisibility)
  ) {
    out.sections = [...(out.sections ?? []), "Seções / textos da academia alterados"]
  }
  if (Object.keys(out).length === 0) {
    out.content = ["Conteúdo da academia atualizado"]
  }
  return out
}

function mergeLines(
  ...parts: Array<Partial<Record<PublishChangeKind, string[]>>>
): Partial<Record<PublishChangeKind, string[]>> {
  const out: Partial<Record<PublishChangeKind, string[]>> = {}
  for (const part of parts) {
    for (const [kind, lines] of Object.entries(part) as [PublishChangeKind, string[]][]) {
      out[kind] = [...(out[kind] ?? []), ...lines]
    }
  }
  return out
}

/** Monta o texto do changelog a partir das categorias selecionadas. */
export function buildChangelogText(
  versionNumber: number,
  linesByKind: Partial<Record<PublishChangeKind, string[]>>,
  selectedKinds: PublishChangeKind[],
  isFirstPublish: boolean,
): string {
  const header = isFirstPublish
    ? `Primeira publicação · v${versionNumber}`
    : `Versão v${versionNumber}`

  const bullets: string[] = []
  for (const kind of selectedKinds) {
    const lines = linesByKind[kind]
    if (!lines?.length) continue
    for (const line of lines) bullets.push(`· ${line}`)
  }

  if (bullets.length === 0) {
    return isFirstPublish
      ? `${header}\n· Página pronta para o público`
      : `${header}\n· Ajustes gerais na página`
  }

  const body = bullets.join("\n")
  const full = `${header}\n${body}`
  return full.length > 280 ? `${full.slice(0, 277)}…` : full
}

/**
 * Diff entre o rascunho atual e a última versão publicada.
 * Usado pra pré-preencher o changelog e montar os chips do PublishModal.
 */
export function describePublishChanges(
  current: PageConfig,
  baseline: PageConfig | null,
  options: {
    versionNumber: number
    isFirstPublish: boolean
  },
): PublishChangeSummary {
  const { versionNumber, isFirstPublish } = options

  let linesByKind = mergeLines(
    landingDiff(current.landing, baseline?.landing),
    academyContentDiff(current, baseline),
  )

  if ((current.themeId ?? null) !== (baseline?.themeId ?? null)) {
    linesByKind = mergeLines(linesByKind, {
      theme: [
        current.themeId
          ? `Tema alterado para "${current.themeId}"`
          : "Tema removido (padrão da página)",
      ],
    })
  }

  const componentLines = componentsDiff(current, baseline)
  if (componentLines.length > 0) {
    linesByKind = mergeLines(linesByKind, { components: componentLines })
  }

  if (isFirstPublish && Object.keys(linesByKind).length === 0) {
    linesByKind = {
      content: ["Página inicial configurada e pronta para publicar"],
    }
  }

  const kindOrder: PublishChangeKind[] = [
    "identity",
    "hero",
    "theme",
    "sections",
    "content",
    "features",
    "components",
  ]

  const chips: PublishChangeChip[] = kindOrder
    .filter((id) => (linesByKind[id]?.length ?? 0) > 0)
    .map((id) => ({ id, label: CHIP_LABELS[id] }))

  const selected = chips.map((c) => c.id)
  const defaultChangelog = buildChangelogText(
    versionNumber,
    linesByKind,
    selected,
    isFirstPublish,
  )

  const changeCount = Object.values(linesByKind).reduce(
    (sum, lines) => sum + (lines?.length ?? 0),
    0,
  )

  return { defaultChangelog, chips, linesByKind, changeCount }
}

/** Contagem usada no banner "N alterações desde a última publicação". */
export function countPublishChanges(
  current: PageConfig,
  baseline: PageConfig | null,
): number {
  return describePublishChanges(current, baseline, {
    versionNumber: 1,
    isFirstPublish: !baseline,
  }).changeCount
}
