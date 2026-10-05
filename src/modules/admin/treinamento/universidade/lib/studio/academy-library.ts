import { academies as seeds, type Academy } from '../academy-data'
import { loadAllAcademies, loadPublishedAcademy, UNIVERSITY_ID } from './studio-persistence'
import type { AcademyDraft } from './studio-types'
import type { Colaborador } from './segmentation'
import { DEFAULT_AUDIENCE, isEligible } from './academy-audience'

/** Seeds are read-only templates; resolving navigation never creates a draft. */
export function getAcademyPages(): AcademyDraft[] {
  const drafts = loadAllAcademies().filter((draft) => draft.id !== UNIVERSITY_ID)
  const seedIds = new Set(seeds.flatMap((seed) => [seed.id, seed.slug]))
  const pages = seeds.map((seed): AcademyDraft => {
    const candidates = drafts.filter((draft) => draft.id === seed.id || draft.id === seed.slug)
    const saved = candidates.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
    return saved ?? {
      id: seed.slug, name: seed.name, description: seed.description,
      thumbnail: seed.thumbnail, status: 'draft', createdAt: '', updatedAt: '',
      config: { components: [] },
    }
  })
  return [...pages, ...drafts.filter((draft) => !seedIds.has(draft.id))].filter((draft) => !draft.deletedAt)
}

export function getAcademyLibrary(mode: 'draft' | 'published' = 'draft', viewer?: Colaborador): Academy[] {
  const pages = getAcademyPages()
  const resolved = mode === 'published' ? pages.map((page) => loadPublishedAcademy(page.id)).filter((page): page is AcademyDraft => page !== null) : pages
  return resolved.filter((draft) => draft.status !== 'archived' && (!viewer || isEligible(viewer, draft.audience ?? DEFAULT_AUDIENCE))).map((draft) => {
    const seed = seeds.find((item) => item.id === draft.id || item.slug === draft.id)
    return {
      id: seed?.id ?? draft.id,
      slug: seed?.slug ?? draft.id,
      name: draft.name,
      shortDescription: draft.description && draft.description !== seed?.description ? draft.description : seed?.shortDescription ?? '',
      description: draft.description ?? seed?.description ?? '',
      thumbnail: draft.thumbnail ?? seed?.thumbnail ?? '/images/academy-lideranca.jpg',
      courseCount: draft.config.academyContents?.filter((link) => link.visible).length ?? seed?.courseCount ?? 0,
      totalHours: seed?.totalHours ?? 0,
      enrolledCount: seed?.enrolledCount ?? 0,
      color: seed?.color ?? 'from-orange-500/80 to-amber-600/80',
      icon: seed?.icon ?? 'BookOpen',
      tags: seed?.tags ?? [],
      category: seed?.category ?? 'recomendada',
      isMandatory: seed?.isMandatory,
    }
  })
}
