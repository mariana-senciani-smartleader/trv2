/**
 * Catálogo canônico da Universidade · fonte única de Conteúdo, Categoria e
 * Trilha para o admin (telas globais de gestão) E para o preview learner-facing
 * (`hero-section`, `university-landing`).
 *
 * Antes desta unificação existiam três fontes desconexas:
 *  - `studio-conteudos-data.ts` (admin · 8 itens `c1..c8`, sem categoria)
 *  - `content-data.ts` (learner · 24 itens ricos + `courseCategories` hardcoded)
 *  - `academy-data.ts` (`academyCategories` · categoriza academias)
 *
 * Modelo alvo (conteúdo-centrado): o Conteúdo é o catálogo único e **carrega**
 * suas categorias (`categoryIds`, N:N); a Categoria é um agrupador derivado; a
 * Trilha é entidade separada com `contentIds` ordenados. Membership em academia
 * NÃO vive no conteúdo · continua como `AcademyContentLink[]` em
 * `config.academyContents`.
 *
 * Os 24 itens ricos continuam declarados em `content-data.ts`; aqui eles são
 * enriquecidos (categoryIds + campos admin) via `enrich`, sem duplicar literais.
 */
import {
  videoContents,
  trendingContents,
  extraContents,
  type VideoContent,
  type LearningTrail,
} from "@/lib/content-data"
import { UNIVERSITY_ID } from "./studio-persistence"
import type { ConteudoItem, ConteudoTipo, ConteudoKind } from "./studio-conteudos-data"

/** Categoria de conteúdo · catálogo canônico. */
export interface Category {
  id: string
  name: string
  description: string
}

/** Conteúdo canônico · superset do `VideoContent` (render) + categorização +
 *  campos admin. */
export interface Content extends VideoContent {
  /** Categorias às quais o conteúdo pertence (N:N · conteúdo-centrado). */
  categoryIds: string[]
  type: ConteudoTipo
  contentKind: ConteudoKind
  contentUrl: string
  duration: string
  enrolled: number
  /** Visibilidade default no catálogo. NÃO confundir com visibilidade por
   *  academia (`AcademyContentLink.visible`). */
  visible: boolean
}

/** Trilha · entidade separada com `contentIds` ordenados. */
export type Trail = LearningTrail

/**
 * Catálogo canônico de categorias de conteúdo. Ids e labels vêm do antigo
 * `courseCategories` (content-data) · **manter os ids** porque
 * `AcademyContentState.rowOrders` / `UniversityLandingState.categoryNames` /
 * `categoryDescs` são keyed por `category.<id>`.
 */
export const categories: Category[] = [
  { id: "lideranca", name: "Liderança e Gestão", description: "Formação de líderes, gestão de pessoas e estratégia." },
  { id: "governanca", name: "Governança e Compliance", description: "Ética, conformidade regulatória e gestão de riscos." },
  { id: "comercial", name: "Comercial e Vendas", description: "Técnicas de venda, negociação e relacionamento com o cliente." },
  { id: "comunicacao", name: "Comunicação e Influência", description: "Oratória, storytelling e presença executiva." },
  { id: "dados", name: "People Analytics e Dados", description: "Decisão baseada em dados, indicadores e analytics de pessoas." },
  { id: "cultura", name: "Cultura e Bem-estar", description: "Cultura organizacional, diversidade e saúde mental." },
]

/**
 * Mapa de pertencimento conteúdo → categorias (N:N). Inversão fiel do antigo
 * `courseCategories.contentIds` (content-data), agora com o conteúdo como dono.
 * Cobre todos os 24 itens do catálogo (`1..6`, `t1..t6`, `c1..c12`).
 */
const CONTENT_CATEGORY_IDS: Record<string, string[]> = {
  "1": ["lideranca", "governanca"],
  "2": ["comercial", "dados"],
  "3": ["lideranca", "governanca"],
  "4": ["comercial"],
  "5": ["comunicacao", "cultura"],
  "6": ["lideranca", "comunicacao", "cultura"],
  t1: ["comercial", "cultura"],
  t2: ["cultura"],
  t3: ["governanca"],
  t4: ["dados"],
  t5: ["comunicacao"],
  t6: ["lideranca", "governanca", "dados"],
  c1: ["comercial", "comunicacao"],
  c2: ["lideranca", "governanca"],
  c3: ["lideranca"],
  c4: ["governanca"],
  c5: ["comercial"],
  c6: ["comercial"],
  c7: ["comunicacao"],
  c8: ["comunicacao", "dados"],
  c9: ["dados"],
  c10: ["dados"],
  c11: ["cultura"],
  c12: ["cultura"],
}

/** Soma as durações dos episódios (formato "NNm") num rótulo agregado. */
function aggregateDuration(content: VideoContent): string {
  const totalMin = content.episodes.reduce((acc, ep) => {
    const parsed = Number.parseInt(ep.duration, 10)
    return acc + (Number.isFinite(parsed) ? parsed : 0)
  }, 0)
  if (totalMin <= 0) return "—"
  if (totalMin < 60) return `${totalMin}min`
  const hours = Math.round((totalMin / 60) * 10) / 10
  return `${hours}h`
}

/**
 * Tipo de asset demo por id · o catálogo seed mistura vídeo / PDF / SCORM /
 * artigo pra o wizard e a gestão de conteúdos não parecerem só "cursos-academia".
 */
const CONTENT_KIND_BY_ID: Record<string, ConteudoKind> = {
  "1": "video",
  "2": "scorm",
  "3": "pdf",
  "4": "video",
  "5": "article",
  "6": "video",
  t1: "scorm",
  t2: "article",
  t3: "pdf",
  t4: "video",
  t5: "video",
  t6: "scorm",
  c1: "video",
  c2: "pdf",
  c3: "video",
  c4: "article",
  c5: "video",
  c6: "scorm",
  c7: "video",
  c8: "pdf",
  c9: "video",
  c10: "scorm",
  c11: "article",
  c12: "video",
}

function adminTypeForKind(kind: ConteudoKind): ConteudoTipo {
  return kind === "video" ? "video" : "curso"
}

/** Enriquece um `VideoContent` (render) com categorização + campos admin. */
function enrich(content: VideoContent): Content {
  const contentKind = CONTENT_KIND_BY_ID[content.id] ?? "video"
  return {
    ...content,
    categoryIds: CONTENT_CATEGORY_IDS[content.id] ?? [],
    type: adminTypeForKind(contentKind),
    contentKind,
    contentUrl: "",
    duration: aggregateDuration(content),
    // Proxy de inscritos usado no preview (hero-section usa match * 24).
    enrolled: Math.round(content.match * 24),
    visible: true,
  }
}

/** Catálogo canônico enriquecido (seed estático · os 24 itens ricos). */
export const catalog: Content[] = [
  ...videoContents,
  ...trendingContents,
  ...extraContents,
].map(enrich)

/** Resolve conteúdos por id, preservando a ordem dos ids. */
export function getContentsByIds(ids: string[]): Content[] {
  return ids
    .map((id) => catalog.find((c) => c.id === id))
    .filter((c): c is Content => c !== undefined)
}

/**
 * Deriva a estrutura `{ id, label, contentIds }` (shape antiga do
 * `courseCategories`) agrupando o catálogo por `content.categoryIds`. Consumida
 * pelo `hero-section` (linhas por categoria). A ordem intra-linha é a ordem de
 * declaração do catálogo (conteúdo-centrado).
 */
export function deriveCourseCategories(
  cats: Category[] = categories,
  items: Content[] = catalog,
): { id: string; label: string; contentIds: string[] }[] {
  return cats.map((cat) => ({
    id: cat.id,
    label: cat.name,
    contentIds: items.filter((c) => c.categoryIds.includes(cat.id)).map((c) => c.id),
  }))
}

/**
 * Categorias presentes nos conteúdos atrelados (ids). Usado no wizard depois do
 * passo Catálogo · só entram categorias que realmente aparecem no vínculo.
 * `contentIds` em cada linha fica restrito ao conjunto atrelado.
 */
export function deriveCourseCategoriesForContentIds(
  contentIds: string[],
  cats: Category[] = categories,
  items: Content[] = catalog,
): { id: string; label: string; contentIds: string[] }[] {
  const attached = new Set(contentIds)
  const attachedItems = items.filter((c) => attached.has(c.id))
  if (attachedItems.length === 0) return []
  return deriveCourseCategories(cats, attachedItems).filter(
    (row) => row.contentIds.length > 0,
  )
}

/** Categorias no formato consumido pelo `hero-section` (derivado do catálogo). */
export const courseCategories = deriveCourseCategories()

/** Adapta um `Content` canônico ao `ConteudoItem` do modelo admin legado. */
export function toConteudoItem(content: Content): ConteudoItem {
  return {
    id: content.id,
    name: content.title,
    type: content.type,
    contentKind: content.contentKind,
    contentUrl: content.contentUrl,
    duration: content.duration,
    enrolled: content.enrolled,
    visible: content.visible,
    academyId: UNIVERSITY_ID,
  }
}
