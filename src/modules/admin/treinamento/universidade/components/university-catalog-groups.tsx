import { useState } from 'react'
import { getContents } from '../lib/studio/catalog-persistence'
import { categoryContents } from '../lib/studio/university-categories'
import type { UniversityCategory } from '../lib/studio/university-categories'
import { getProgress } from '../lib/course-progress'
import { usePreviewActivity } from '../hooks/use-preview-activity'
import { useFavorites } from './favorites-context'
import { ContentRow } from './content-row'
import { VideoDetailModal } from './video-detail-modal'
import type { VideoContent } from '../lib/content-data'
import { loadOperations } from '../lib/studio/university-operations'

/** Receives the selected draft or published snapshot, never live admin state. */
export function UniversityCatalogGroups({
  categories,
  allowedContentIds,
  viewerId,
}: {
  categories: UniversityCategory[]
  allowedContentIds?: Set<string>
  viewerId?: string
}) {
  const preview = usePreviewActivity(),
    favorites = useFavorites()
  const [selected, setSelected] = useState<VideoContent | null>(null)
  const contents = getContents().filter(
    (c) => !allowedContentIds || allowedContentIds.has(c.id)
  )
  const progress = preview?.progressFor ?? getProgress
  const enrolled = viewerId
    ? loadOperations(new Date().toISOString().slice(0, 10))
        .classes.filter((c) => c.people.includes(viewerId))
        .flatMap((c) => c.contents)
    : []
  const activity = {
    started: contents
      .filter((c) => progress(c.id) > 0 && progress(c.id) < 100)
      .map((c) => c.id),
    favorites: [...favorites.favoriteIds],
    enrolled,
  }
  return (
    <section
      style={{
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
      }}
      aria-label="Categorias de conteúdos da universidade"
    >
      {categories
        .filter((c) => c.visible)
        .map((c) => {
          const items = categoryContents(c, contents, activity)
          return items.length ? (
            <ContentRow
              key={c.id}
              title={c.name}
              subtitle={c.description}
              items={items}
              onSelect={setSelected}
              showFavoriteButton
              isFavorite={favorites.isFavorite}
              onToggleFavorite={(v) => favorites.toggleFavorite(v.id)}
            />
          ) : null
        })}
      <VideoDetailModal content={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
