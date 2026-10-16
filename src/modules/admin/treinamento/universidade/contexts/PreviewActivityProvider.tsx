import { useMemo, type ReactNode } from 'react'
import { demoProgress, type PreviewActivity } from '../lib/studio/preview-viewer'
import { getContents, getTrails } from '../lib/studio/catalog-persistence'
import { getAcademyLibrary, getAcademyPages } from '../lib/studio/academy-library'
import { loadPublishedAcademy } from '../lib/studio/studio-persistence'
import { useStudioDataVersion } from '../lib/studio/studio-events'
import { PreviewActivityContext } from './PreviewActivityContext'

interface PreviewActivityProviderProps {
  personId: string
  personName: string
  activity: PreviewActivity
  mode: 'draft' | 'published'
  children: ReactNode
}

export function PreviewActivityProvider({ personId, personName, activity, mode, children }: PreviewActivityProviderProps) {
  const dataVersion = useStudioDataVersion()
  const value = useMemo(() => {
    void dataVersion
    const trails = getTrails()
    const contentIds = new Set(getContents().filter((entry) => entry.visible).map((entry) => entry.id))
    const pages = getAcademyPages().map((page) => mode === 'published' ? loadPublishedAcademy(page.id) : page)
    const library = getAcademyLibrary(mode)
    return {
      personName,
      progressFor: (id: string) => {
        const academy = library.find((entry) => entry.id === id || entry.slug === id)
        const page = academy ? pages.find((entry) => entry?.id === academy.id || entry?.id === academy.slug) : undefined
        const trail = trails.find((entry) => entry.id === id)
        const pageTrailIds = new Set((page?.config.academyTrails ?? []).filter((link) => link.visible).map((link) => link.trailId))
        const linkedIds = academy ? [
          ...(page?.config.academyContents ?? []).filter((link) => link.visible).map((link) => link.contentId),
          ...trails.filter((entry) => pageTrailIds.has(entry.id)).flatMap((entry) => entry.contentIds),
        ] : trail ? trail.contentIds : [id]
        const ids = [...new Set(linkedIds)].filter((contentId) => contentIds.has(contentId))
        return ids.length ? Math.round(ids.reduce((sum, contentId) => sum + demoProgress(personId, contentId, activity), 0) / ids.length) : 0
      },
    }
  }, [personId, personName, activity, mode, dataVersion])
  return <PreviewActivityContext value={value}>{children}</PreviewActivityContext>
}
