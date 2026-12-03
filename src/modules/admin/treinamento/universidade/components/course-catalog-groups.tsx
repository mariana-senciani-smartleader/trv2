import { useState } from 'react'
import { EmptyState } from '@smartleader/ui'
import { getContents } from '../lib/studio/catalog-persistence'
import type { Content } from '../lib/studio/catalog'
import { categoryContents } from '../lib/studio/university-categories'
import type { UniversityCategory } from '../lib/studio/university-categories'
import { getProgress } from '../lib/course-progress'
import { usePreviewActivity } from '../hooks/use-preview-activity'
import { useFavorites } from './favorites-context'
import { CourseCatalogCard } from './course-catalog-card'
import { ContinueLearningCard } from './continue-learning-card'
import { HorizontalCarousel } from './horizontal-carousel'
import { courseFromCatalog, progressFromPercent } from '../../course/data/catalogCourses'
import { progressPercent } from '../../course/rules/progress'
import { VideoDetailModal } from './video-detail-modal'
import type { VideoContent } from '../lib/content-data'

/**
 * Catálogo do colaborador em grid · uma seção por categoria, cards ricos
 * (`CourseCatalogCard`) no lugar das prateleiras horizontais. O detalhe segue
 * no `VideoDetailModal` que já existia.
 */
export function CourseCatalogGroups({
  categories,
  filter,
}: {
  categories: UniversityCategory[]
  /** Busca e filtro de categoria do header · recorta o catálogo antes de agrupar. */
  filter?: (content: Content) => boolean
}) {
  const preview = usePreviewActivity()
  const favorites = useFavorites()
  const [selected, setSelected] = useState<VideoContent | null>(null)
  const contents = filter ? getContents().filter(filter) : getContents()
  const progress = preview?.progressFor ?? getProgress
  const activity = {
    started: contents.filter((c) => progress(c.id) > 0 && progress(c.id) < 100).map((c) => c.id),
    favorites: [...favorites.favoriteIds],
    enrolled: [],
  }


  const groups = categories
    .filter((c) => c.visible)
    .map((c) => ({ category: c, items: categoryContents(c, contents, activity) }))
    .filter((group) => group.items.length > 0)

  return (
    <section
      /* O padding lateral é do container da aba · aqui só o respiro de cima,
         senão o catálogo fica 32px mais pra dentro que o header. */
      style={{ padding: '32px 0 0', display: 'flex', flexDirection: 'column', gap: 40 }}
      aria-label="Categorias de conteúdos da universidade"
    >
      {groups.length === 0 && (
        <EmptyState
          iconName="search-lg"
          title="Nenhum curso encontrado"
          subtitle="Tente outro termo na busca ou limpe o filtro de categorias."
        />
      )}
      {groups.map(({ category: c, items }) => (
            <div key={c.id} className="flex flex-col gap-4">
              <div>
                <h2 className="text-foreground text-xl font-bold">{c.name}</h2>
                {c.description ? (
                  <p className="text-muted-foreground mt-0.5 text-sm">{c.description}</p>
                ) : null}
              </div>
              {c.id === 'continue' ? (
                <HorizontalCarousel ariaLabel={c.name}>
                  {items.map((item) => {
                    /* O percentual do card sai do mesmo curso que abre ao clicar ·
                       arredondado em atividades, senão o card diz 61% e o curso 58%. */
                    const course = courseFromCatalog({ ...item, categoryIds: item.categoryIds })
                    return (
                      <ContinueLearningCard
                        key={item.id}
                        item={item}
                        progress={progressPercent(course, progressFromPercent(course, progress(item.id)))}
                        onOpen={() => setSelected(item)}
                      />
                    )
                  })}
                </HorizontalCarousel>
              ) : (
              <div
                className="grid gap-5"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}
              >
                {items.map((item) => (
                  <CourseCatalogCard
                    key={item.id}
                    item={item}
                    onSelect={() => setSelected(item)}
                    isFavorite={favorites.isFavorite(item.id)}
                    onToggleFavorite={() => favorites.toggleFavorite(item.id)}
                  />
                ))}
              </div>
              )}
            </div>
      ))}
      <VideoDetailModal content={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
