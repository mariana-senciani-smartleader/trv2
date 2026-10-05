/**
 * Global search API for Smart Leader.
 * Replace the implementation with your Elasticsearch/backend endpoint when ready.
 */

import { academies } from "@/lib/academy-data"

export type SearchFilterType = "all" | "conteudo" | "trilhas" | "pessoas" | "documentos"

export interface SearchResultItem {
  id: string
  type: "curso" | "trilha" | "pessoa" | "documento"
  title: string
  snippet: string
  metadata: string
  href: string
  /** URL da imagem para identificar o conteúdo/trilha na busca */
  thumbnail?: string
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
}

function matchQuery(text: string, query: string): boolean {
  if (!query.trim()) return false
  const nText = normalize(text)
  const nQuery = normalize(query.trim())
  return nText.includes(nQuery)
}

/** Simulated delay for loading state (remove when using real API) */
const MOCK_DELAY_MS = 400

/** Trilhas fixas para listagem e detalhe */
export const TRILHAS_LIST: { id: string; title: string; snippet: string; meta: string; thumbnail?: string }[] = [
  { id: "t1", title: "Trilha de Liderança", snippet: "Desenvolva competências de liderança e gestão de equipes.", meta: "6 módulos", thumbnail: "/images/academy-lideranca.jpg" },
  { id: "t2", title: "Trilha de Vendas", snippet: "Técnicas de vendas, prospecção e fechamento.", meta: "8 módulos", thumbnail: "/images/academy-vendas.jpg" },
  { id: "t3", title: "Trilha de Inovação", snippet: "Inovação e transformação digital.", meta: "5 módulos", thumbnail: "/images/academy-inovacao.jpg" },
  { id: "t4", title: "Trilha de Comunicação", snippet: "Comunicação assertiva e apresentações.", meta: "4 módulos", thumbnail: "/images/academy-comunicacao.jpg" },
]

/** Resultados iniciais ao abrir a busca (sem termo digitado) */
export async function getInitialResults(filter: SearchFilterType): Promise<SearchResultItem[]> {
  await new Promise((r) => setTimeout(r, 200))
  const results: SearchResultItem[] = []

  if (filter === "all" || filter === "conteudo") {
    for (const a of academies.slice(0, 8)) {
      results.push({
        id: `curso-${a.id}`,
        type: "curso",
        title: a.name,
        snippet: a.shortDescription || a.description.slice(0, 120) + "...",
        metadata: `${a.courseCount} episódios`,
        href: `/?academy=${a.slug}`,
        thumbnail: a.thumbnail,
      })
    }
  }
  if (filter === "all" || filter === "trilhas") {
    for (const t of TRILHAS_LIST) {
      results.push({
        id: `trilha-${t.id}`,
        type: "trilha",
        title: t.title,
        snippet: t.snippet,
        metadata: t.meta,
        href: `/trilhas/${t.id}`,
        thumbnail: t.thumbnail,
      })
    }
  }
  if (filter === "all" || filter === "pessoas") {
    const pessoas = [
      { id: "p1", title: "Maria Silva", snippet: "Instrutora de Liderança e Gestão.", meta: "Ativa" },
      { id: "p2", title: "João Santos", snippet: "Especialista em Vendas e Performance.", meta: "Ativo" },
      { id: "p3", title: "Ana Costa", snippet: "Consultora de Inovação e Tecnologia.", meta: "Ativa" },
    ]
    for (const p of pessoas) {
      results.push({ id: `pessoa-${p.id}`, type: "pessoa", title: p.title, snippet: p.snippet, metadata: p.meta, href: "#" })
    }
  }
  if (filter === "all" || filter === "documentos") {
    const docs = [
      { id: "d1", title: "Guia de Liderança", snippet: "Manual de boas práticas de liderança.", meta: "1d" },
      { id: "d2", title: "Política de Vendas", snippet: "Documento interno de políticas de vendas.", meta: "13d" },
      { id: "d3", title: "Relatório de Inovação", snippet: "Resumo das iniciativas de inovação.", meta: "4mo" },
    ]
    for (const d of docs) {
      results.push({ id: `doc-${d.id}`, type: "documento", title: d.title, snippet: d.snippet, metadata: d.meta, href: "#" })
    }
  }
  return results
}

/**
 * Performs a global search. In production, replace with:
 * fetch(`/api/search?q=${encodeURIComponent(query)}&filter=${filter}`)
 */
export async function searchGlobal(
  query: string,
  filter: SearchFilterType
): Promise<SearchResultItem[]> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS))

  const q = query.trim().toLowerCase()
  if (!q) return []

  const results: SearchResultItem[] = []

  // Conteúdo (academias como cursos)
  if (filter === "all" || filter === "conteudo") {
    const matched = academies.filter(
      (a) =>
        matchQuery(a.name, query) ||
        matchQuery(a.shortDescription, query) ||
        matchQuery(a.description, query) ||
        a.tags.some((t) => matchQuery(t, query))
    )
    for (const a of matched) {
      results.push({
        id: `curso-${a.id}`,
        type: "curso",
        title: a.name,
        snippet: a.shortDescription || a.description.slice(0, 120) + "...",
        metadata: `${a.courseCount} episódios`,
        href: `/?academy=${a.slug}`,
        thumbnail: a.thumbnail,
      })
    }
  }

  if (filter === "all" || filter === "trilhas") {
    for (const t of TRILHAS_LIST) {
      if (matchQuery(t.title, query) || matchQuery(t.snippet, query)) {
        results.push({
          id: `trilha-${t.id}`,
          type: "trilha",
          title: t.title,
          snippet: t.snippet,
          metadata: t.meta,
          href: `/trilhas/${t.id}`,
          thumbnail: t.thumbnail,
        })
      }
    }
  }

  // Pessoas (mock)
  if (filter === "all" || filter === "pessoas") {
    const pessoas = [
      { id: "p1", title: "Maria Silva", snippet: "Instrutora de Liderança e Gestão.", meta: "Ativa" },
      { id: "p2", title: "João Santos", snippet: "Especialista em Vendas e Performance.", meta: "Ativo" },
      { id: "p3", title: "Ana Costa", snippet: "Consultora de Inovação e Tecnologia.", meta: "Ativa" },
    ]
    for (const p of pessoas) {
      if (matchQuery(p.title, query) || matchQuery(p.snippet, query)) {
        results.push({
          id: `pessoa-${p.id}`,
          type: "pessoa",
          title: p.title,
          snippet: p.snippet,
          metadata: p.meta,
          href: "#",
        })
      }
    }
  }

  // Documentos (mock)
  if (filter === "all" || filter === "documentos") {
    const docs = [
      { id: "d1", title: "Guia de Liderança", snippet: "Manual de boas práticas de liderança.", meta: "1d" },
      { id: "d2", title: "Política de Vendas", snippet: "Documento interno de políticas de vendas.", meta: "13d" },
      { id: "d3", title: "Relatório de Inovação", snippet: "Resumo das iniciativas de inovação.", meta: "4mo" },
    ]
    for (const d of docs) {
      if (matchQuery(d.title, query) || matchQuery(d.snippet, query)) {
        results.push({
          id: `doc-${d.id}`,
          type: "documento",
          title: d.title,
          snippet: d.snippet,
          metadata: d.meta,
          href: "#",
        })
      }
    }
  }

  return results
}
