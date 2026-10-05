import type { AcademyDraft, AcademyVersion, PageConfig } from "./studio-types"
import { academies as catalogAcademies } from "@/lib/academy-data"
import { notifyStudioDataChange, STUDIO_ACADEMIES_KEY } from './studio-events'

const ACADEMIES_KEY = STUDIO_ACADEMIES_KEY

/** ID fixo da única universidade (página inicial). As demais entradas são academias. */
export const UNIVERSITY_ID = "studio-university"

function readAcademies(): AcademyDraft[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(ACADEMIES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function writeAcademies(academies: AcademyDraft[]): void {
  if (typeof window === "undefined") return
  localStorage.setItem(ACADEMIES_KEY, JSON.stringify(academies))
  notifyStudioDataChange()
}

/** Retorna a única universidade (página inicial). */
export function loadUniversity(): AcademyDraft | null {
  return readAcademies().find((a) => a.id === UNIVERSITY_ID) ?? null
}

/** Garante que existe uma universidade. Migra automaticamente para o novo
 *  formato baseado em `landing` (renderiza UniversityLanding direto) quando
 *  detecta dados antigos baseados em blocos.
 */
export function ensureUniversityExists(): AcademyDraft {
  const u = loadUniversity()
  if (u) {
    const hasLanding = u.config?.landing !== undefined
    const hasOldBlocks = (u.config?.components?.length ?? 0) > 0
    // Universidades pré-migração têm `components` mas não têm `landing`.
    // Descartamos os blocos antigos (eles eram placeholder/réplica) e
    // setamos landing vazia (defaults da UniversityLanding real).
    if (!hasLanding) {
      const upgraded: AcademyDraft = {
        ...u,
        config: {
          ...u.config,
          components: [],
          landing: {},
        },
        updatedAt: new Date().toISOString(),
      }
      saveAcademy(upgraded)
      // Sinal para o editor mostrar um toast informativo. Usamos sessionStorage
      // para que o toast apareça apenas uma vez, na próxima abertura.
      if (typeof window !== "undefined" && hasOldBlocks) {
        try {
          sessionStorage.setItem("studio-university-migrated", "1")
        } catch {
          /* noop */
        }
      }
      return upgraded
    }
    return u
  }
  // Não existe ainda: cria com landing vazia (defaults da landing real).
  const draft: AcademyDraft = {
    id: UNIVERSITY_ID,
    name: "Universidade Corporativa",
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: { components: [], landing: {} },
  }
  saveAcademy(draft)
  return draft
}

/**
 * Lê (e consome) a flag de migração. Usado pelo editor para mostrar um toast
 * único após detectar a migração automática.
 */
export function consumeUniversityMigrationFlag(): boolean {
  if (typeof window === "undefined") return false
  try {
    const v = sessionStorage.getItem("studio-university-migrated")
    if (v === "1") {
      sessionStorage.removeItem("studio-university-migrated")
      return true
    }
  } catch {
    /* noop */
  }
  return false
}

/** Retorna apenas as academias (exclui a universidade). */
export function getAcademies(): AcademyDraft[] {
  return readAcademies().filter((a) => a.id !== UNIVERSITY_ID && !a.deletedAt)
}

export function loadAllAcademies(): AcademyDraft[] {
  return readAcademies()
}

export function loadAcademy(id: string): AcademyDraft | null {
  const seed = catalogAcademies.find((a) => a.id === id || a.slug === id)
  const latest = readAcademies().filter((a) => a.id === id || (seed && (a.id === seed.id || a.id === seed.slug)))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
  return latest && !latest.deletedAt ? latest : null
}

/**
 * Garante que existe um AcademyDraft para um id que corresponde a uma academia
 * do catálogo público (`lib/academy-data.ts`). Quando o usuário navega para
 * `/studio/academy/<slug>` pela primeira vez via o painel "Páginas", o draft
 * ainda não existe em localStorage — esta função o cria com `id = slug`,
 * pré-populando `name` e `thumbnail` a partir do catálogo. Se o id não bater
 * com nenhuma academia do catálogo, retorna `null` (deixa o caller tratar).
 */
export function ensureAcademyFromCatalog(idOrSlug: string): AcademyDraft | null {
  if (idOrSlug === UNIVERSITY_ID) return null
  const deleted = readAcademies().some((a) => a.deletedAt && (a.id === idOrSlug || catalogAcademies.some((seed) => (seed.id === idOrSlug || seed.slug === idOrSlug) && (seed.id === a.id || seed.slug === a.id))))
  if (deleted) return null
  const existing = loadAcademy(idOrSlug)
  if (existing) return existing
  const fromCatalog = catalogAcademies.find(
    (a) => a.slug === idOrSlug || a.id === idOrSlug,
  )
  if (!fromCatalog) return null
  const draft: AcademyDraft = {
    id: fromCatalog.slug,
    name: fromCatalog.name,
    thumbnail: fromCatalog.thumbnail,
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: { components: [] },
  }
  saveAcademy(draft)
  return draft
}

export function saveAcademy(draft: AcademyDraft): void {
  const all = readAcademies()
  const idx = all.findIndex((a) => a.id === draft.id)
  const updated = { ...draft, updatedAt: new Date().toISOString() }
  if (idx >= 0) all[idx] = updated; else all.push(updated)
  writeAcademies(all)
}

export function deleteAcademy(id: string): void {
  if (id === UNIVERSITY_ID) return
  const draft = loadAcademy(id) ?? ensureAcademyFromCatalog(id)
  if (!draft) return
  // Recoverable tombstone also prevents a seed from reappearing after removal.
  saveAcademy({ ...draft, status: 'archived', deletedAt: new Date().toISOString() })
}

export function duplicateAcademy(id: string, options: { copyAudience: boolean } = { copyAudience: false }): AcademyDraft | null {
  const original = loadAcademy(id) ?? ensureAcademyFromCatalog(id)
  if (!original) return null
  const copy: AcademyDraft = {
    ...structuredClone(original),
    id: `academy_${crypto.randomUUID()}`,
    name: `${original.name} (copia)`,
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedAt: undefined,
    versions: [],
    audience: options.copyAudience ? structuredClone(original.audience ?? { mode: 'all', filters: {} }) : { mode: 'segmented', filters: {}, configured: false },
  }
  saveAcademy(copy)
  return copy
}

export function createAcademy(name: string, config: PageConfig): AcademyDraft {
  const draft: AcademyDraft = {
    id: `academy_${Date.now()}`,
    name,
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config,
  }
  saveAcademy(draft)
  return draft
}

const VERSIONS_KEY_PREFIX = "studio-versions-"

export function loadVersions(academyId: string): AcademyVersion[] {
  if (typeof window === "undefined") return []
  const embedded = loadAcademy(academyId)?.versions
  if (embedded) return embedded
  try {
    const raw = localStorage.getItem(`${VERSIONS_KEY_PREFIX}${academyId}`)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

export function saveVersion(
  academyId: string,
  config: PageConfig,
  options?: { changelog?: string; author?: string }
): AcademyVersion {
  const versions = loadVersions(academyId)
  const version: AcademyVersion = {
    id: `ver_${Date.now()}`,
    academyId,
    version: versions.length + 1,
    config: JSON.parse(JSON.stringify(config)),
    createdAt: new Date().toISOString(),
    author: options?.author ?? "Admin",
    changelog: options?.changelog,
  }
  versions.push(version)
  const academy = loadAcademy(academyId)
  if (!academy) throw new Error('Academia não encontrada')
  saveAcademy({ ...academy, versions })
  return version
}

/** One storage write commits both the draft metadata and its published version. */
export function publishAcademy(draft: AcademyDraft, changelog?: string): AcademyVersion {
  if (draft.audience?.configured === false) throw new Error('Defina o público antes de publicar.')
  const versions = loadVersions(draft.id)
  const version: AcademyVersion = {
    id: `ver_${crypto.randomUUID()}`, academyId: draft.id, version: versions.length + 1,
    config: structuredClone(draft.config),
    identity: structuredClone({ name: draft.name, description: draft.description, thumbnail: draft.thumbnail, audience: draft.audience }),
    createdAt: new Date().toISOString(), author: 'Admin', changelog,
  }
  saveAcademy({ ...draft, status: 'published', publishedAt: version.createdAt, versions: [...versions, version] })
  return version
}

export function loadPublishedAcademy(id: string): AcademyDraft | null {
  const draft = loadAcademy(id)
  if (!draft || draft.status === 'archived') return null
  const version = loadVersions(draft.id).at(-1)
  // Legacy versions did not capture identity. Require republishing rather than
  // leaking a newer draft name, cover or audience into a historical version.
  return version?.identity ? { ...draft, ...version.identity, config: version.config, status: 'published' } : null
}

/** Restaura a configuração de uma versão específica como rascunho ativo. */
export function restoreVersion(academyId: string, versionId: string): AcademyDraft | null {
  const academy = loadAcademy(academyId)
  if (!academy) return null
  const versions = loadVersions(academyId)
  const version = versions.find((v) => v.id === versionId)
  if (!version) return null
  const restored: AcademyDraft = {
    ...academy,
    ...version.identity,
    status: 'draft',
    config: JSON.parse(JSON.stringify(version.config)),
    updatedAt: new Date().toISOString(),
  }
  saveAcademy(restored)
  return restored
}
