/**
 * Overlay de persistência (localStorage) sobre o catálogo canônico
 * (`catalog.ts`). As telas globais de gestão (`/studio/conteudos`,
 * `/studio/trilhas`) leem/gravam por aqui; quando não há nada persistido, o seed
 * estático do `catalog.ts` (24 conteúdos ricos) e de `learningTrails` (trilhas)
 * é usado como ponto de partida.
 *
 * O preview (`hero-section`) e os consumidores legados (`MOCK_CONTEUDOS`) leem
 * os snapshots `contents`/`trails`/`courseCategories` deste módulo, computados no
 * load · edições feitas nas telas de gestão refletem no preview após reload.
 */
import { learningTrails } from "@/lib/content-data"
import { notifyStudioDataChange } from './studio-events'
import {
  catalog as SEED_CONTENTS,
  categories,
  deriveCourseCategories,
  type Content,
  type Trail,
} from "./catalog"

/** v2 · títulos sem prefixo "Academia de…" + contentKind diversificado no seed. */
const CONTENTS_KEY = "studio-catalog-contents-v2"
const TRAILS_KEY = "studio-catalog-trails"

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function read<T>(key: string, seed: T[]): T[] {
  if (typeof window === "undefined") return clone(seed)
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T[]) : clone(seed)
  } catch {
    return clone(seed)
  }
}

function write<T>(key: string, value: T[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(value))
  notifyStudioDataChange()
}

/* ── Conteúdos ─────────────────────────────────────────────────────────── */

export function getContents(): Content[] {
  return read(CONTENTS_KEY, SEED_CONTENTS)
}

/**
 * `prepend` põe um conteúdo NOVO no início do catálogo · o curso criado no
 * editor aparece primeiro na lista do admin e nas fileiras do colaborador.
 */
export function saveContent(content: Content, options: { prepend?: boolean } = {}): void {
  const all = getContents()
  const idx = all.findIndex((c) => c.id === content.id)
  if (idx >= 0) all[idx] = content
  else if (options.prepend) all.unshift(content)
  else all.push(content)
  write(CONTENTS_KEY, all)
}

export function createContent(partial: Partial<Content> & { title: string }): Content {
  const content: Content = {
    id: `content_${Date.now()}`,
    subtitle: "",
    thumbnail: "",
    heroImage: "",
    match: 90,
    year: new Date().getFullYear(),
    seasons: 1,
    rating: "L",
    tags: [],
    description: "",
    cast: [],
    genres: [],
    episodes: [],
    learningOutcomes: [],
    performanceStats: [],
    categoryIds: [],
    type: "curso",
    contentKind: "video",
    contentUrl: "",
    duration: "—",
    enrolled: 0,
    visible: true,
    ...partial,
  }
  saveContent(content)
  return content
}

export function deleteContent(id: string): void {
  write(CONTENTS_KEY, getContents().filter((c) => c.id !== id))
}

/* ── Trilhas ───────────────────────────────────────────────────────────── */

export function getTrails(): Trail[] {
  return read(TRAILS_KEY, learningTrails)
}

export function saveTrail(trail: Trail): void {
  const all = getTrails()
  const idx = all.findIndex((t) => t.id === trail.id)
  if (idx >= 0) all[idx] = trail
  else all.push(trail)
  write(TRAILS_KEY, all)
}

export function createTrail(partial: Partial<Trail> & { title: string }): Trail {
  const trail: Trail = {
    id: `trail_${Date.now()}`,
    description: "",
    duration: "—",
    courses: 0,
    enrolled: 0,
    contentIds: [],
    thumbnail: "",
    level: "Iniciante",
    tags: [],
    ...partial,
  }
  saveTrail(trail)
  return trail
}

export function deleteTrail(id: string): void {
  write(TRAILS_KEY, getTrails().filter((t) => t.id !== id))
}

/* ── Snapshots pro preview (computados no load · refletem após reload) ──── */

/** Catálogo com overlay aplicado · fonte de conteúdo do preview. */
export const contents: Content[] = getContents()

/** Categorias derivadas do catálogo com overlay · consumidas pelo `hero-section`. */
export const courseCategories = deriveCourseCategories(categories, contents)
