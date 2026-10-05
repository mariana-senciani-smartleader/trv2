import type { AcademyAudience, AcademyDraft, AcademyVersion, PageConfig } from './studio-types'
import { ACADEMY_SECTIONS } from './academy-sections'
import { LANDING_SECTIONS } from './landing-sections'
import { audienceSummary, countEligible, DEFAULT_AUDIENCE } from './academy-audience'

export function hasUnpublishedChanges(draft: AcademyDraft, version?: AcademyVersion, config = draft.config): boolean {
  if (!version) return false
  const identity = { name: draft.name, description: draft.description, thumbnail: draft.thumbnail, audience: draft.audience }
  return JSON.stringify(config) !== JSON.stringify(version.config) || JSON.stringify(identity) !== JSON.stringify(version.identity)
}

export function getPublishReview(config: PageConfig, isUniversity: boolean, audience?: AcademyAudience) {
  const sections = isUniversity ? LANDING_SECTIONS : ACADEMY_SECTIONS
  const visibility = isUniversity ? config.landing?.sectionVisibility : config.academyContent?.sectionVisibility
  const sectionCount = sections.filter((section) => section.pinned || visibility?.[section.id] !== false).length
  const contentCount = (config.academyContents ?? []).filter((link) => link.visible).length
  const trailCount = (config.academyTrails ?? []).filter((link) => link.visible).length
  const notices: string[] = []
  if (!isUniversity && contentCount + trailCount === 0) notices.push('Sem conteúdos ou trilhas visíveis. Você pode publicar a página, mas as seções vazias não aparecem para o aluno.')
  if (isUniversity) notices.push('A página inicial e cada academia têm publicações independentes. Academias ainda em rascunho não aparecem na versão publicada.')
  return {
    sectionCount, notices,
    audienceLabel: isUniversity ? 'Público definido em Acesso à universidade' : `${audienceSummary(audience)} · ${countEligible(audience ?? DEFAULT_AUDIENCE)} pessoas na simulação`,
    blocked: audience?.configured === false,
  }
}
