import type { AcademyDraft, AcademyVersion, PageConfig } from "./studio-types"
import { STUDIO_TEMPLATES } from "./studio-templates"
import { academies as catalogAcademies } from "@/lib/academy-data"

const ACADEMIES_KEY = "studio-academies"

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
  return readAcademies().filter((a) => a.id !== UNIVERSITY_ID)
}

export function loadAllAcademies(): AcademyDraft[] {
  return readAcademies()
}

export function loadAcademy(id: string): AcademyDraft | null {
  return readAcademies().find((a) => a.id === id) ?? null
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
  const existing = loadAcademy(idOrSlug)
  if (existing) return existing
  const fromCatalog = catalogAcademies.find(
    (a) => a.slug === idOrSlug || a.id === idOrSlug,
  )
  if (!fromCatalog) return null
  const draft: AcademyDraft = {
    id: idOrSlug,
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
  writeAcademies(readAcademies().filter((a) => a.id !== id))
}

export function duplicateAcademy(id: string): AcademyDraft | null {
  const original = loadAcademy(id)
  if (!original) return null
  const copy: AcademyDraft = {
    ...original,
    id: `academy_${Date.now()}`,
    name: `${original.name} (copia)`,
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    publishedAt: undefined,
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
  localStorage.setItem(`${VERSIONS_KEY_PREFIX}${academyId}`, JSON.stringify(versions))
  return version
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
    config: JSON.parse(JSON.stringify(version.config)),
    updatedAt: new Date().toISOString(),
  }
  saveAcademy(restored)
  return restored
}
