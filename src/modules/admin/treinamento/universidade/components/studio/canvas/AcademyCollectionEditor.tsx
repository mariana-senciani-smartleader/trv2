import { getContents, getTrails } from '@/lib/studio/catalog-persistence'
import type { AcademyCollectionKey } from '@/lib/studio/academy-collections'
import { getAcademyCollections } from '@/lib/studio/academy-collections'
import { deriveCourseCategories } from '@/lib/studio/catalog'
import type { PageConfig } from '@/lib/studio/studio-types'
import { LinkedItemsEditor } from './LinkedItemsEditor'
import styles from './AcademyCollectionEditor.module.css'

/** Editorial selection is independent from the academy library and learner activity. */
export function AcademyCollectionEditor({ config, collectionKey, onChange, onEdit }: {
  config: PageConfig
  collectionKey: AcademyCollectionKey
  onChange: (key: AcademyCollectionKey, ids: string[]) => void
  onEdit?: (id: string) => void
}) {
  const isContent = collectionKey === 'featuredContentIds' || collectionKey.startsWith('category.')
  const state = config.academyContent ?? {}
  const links = isContent
    ? (config.academyContents ?? []).map((link) => ({ id: link.contentId, visible: link.visible }))
    : (config.academyTrails ?? []).map((link) => ({ id: link.trailId, visible: link.visible }))
  const records = isContent ? getContents() : getTrails()
  const resolved = getAcademyCollections(state, config.academyContents?.filter((link) => link.visible).map((link) => link.contentId), config.academyTrails?.filter((link) => link.visible).map((link) => link.trailId))
  const category = collectionKey.startsWith('category.') ? deriveCourseCategories(undefined, getContents()).find((item) => item.id === collectionKey.slice(9)) : undefined
  const selected = collectionKey.startsWith('category.')
    ? state.categoryContentIds?.[collectionKey.slice(9)] ?? resolved.categoryContentIds[collectionKey.slice(9)] ?? []
    : collectionKey === 'featuredContentIds' ? state.featuredContentIds ?? []
      : collectionKey === 'featuredTrailIds' ? state.featuredTrailIds ?? [] : state.gridTrailIds ?? resolved.gridTrailIds
  const ids = selected.filter((id) => records.some((record) => record.id === id))
  const label = collectionKey === 'featuredContentIds' ? 'Conteúdos em destaque'
    : collectionKey === 'featuredTrailIds' ? 'Trilhas em destaque'
      : collectionKey === 'gridTrailIds' ? 'Trilhas desta seção' : 'Conteúdos desta categoria'
  const items = records.map((record) => ({ id: record.id, name: record.title, thumbnail: record.thumbnail }))
  const visibleCatalogIds = isContent ? getContents().filter((item) => item.visible).map((item) => item.id) : records.map((item) => item.id)
  const hidden = ids.filter((id) => !visibleCatalogIds.includes(id) || links.some((link) => link.id === id && !link.visible))
  return <div className={styles.root}>
    <LinkedItemsEditor
      label={`${label} (${ids.length})`}
      emptyLabel="Nenhum item selecionado."
      hint="A ordem da lista define a exibição. Adicionar também vincula à academia; remover daqui mantém o vínculo. A seção vazia fica oculta para o aluno."
      addLabel={isContent ? 'Adicionar conteúdo à seção' : 'Adicionar trilha à seção'}
      searchPlaceholder={isContent ? 'Buscar conteúdo no catálogo' : 'Buscar trilha no catálogo'}
      items={ids.flatMap((id) => items.filter((item) => item.id === id))}
      available={items.filter((item) => visibleCatalogIds.includes(item.id) && !ids.includes(item.id) && (!category || category.contentIds.includes(item.id)))}
      onAdd={(id) => onChange(collectionKey, [...ids, id])}
      onRemove={(id) => onChange(collectionKey, ids.filter((current) => current !== id))}
      onReorder={(next) => onChange(collectionKey, next)}
      onEdit={onEdit}
    />
    {hidden.length > 0 && <p className={styles.hint} role="status">{hidden.length} item(ns) estão ocultos na biblioteca e não aparecem na página. Altere a exibição em Conteúdos para mostrá-los.</p>}
  </div>
}
