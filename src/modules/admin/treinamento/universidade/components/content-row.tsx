
import { useState, useRef, useCallback, useMemo } from "react"
import type { VideoContent } from "@/lib/content-data"
import { getCompanyThumbnail } from "@/lib/academy-data"
import { EditableText } from "@/components/editable-text-context"
import { useEditableImage } from "@/components/editable-image-context"
import { ContentShelf } from "@smartleader/ui"
import { ContentCard as UIContentCard } from './compat/UniversityCards'
import { useSectionEditor } from "./editable-section-context"
import editorStyles from "./studio/canvas/SectionCopyEditor.module.css"

interface ContentRowProps {
  title: string
  /** Subtítulo opcional da prateleira (`row.{rowKey}.subtitle` quando há rowKey). */
  subtitle?: string
  /** Quando `false`, omite o cabeçalho da prateleira (útil se o título vive fora). */
  showTitle?: boolean
  items: VideoContent[]
  onSelect: (content: VideoContent) => void
  onPlay?: (content: VideoContent) => void
  showProgress?: boolean
  isVivaraLight?: boolean
  companyTheme?: string
  isEditMode?: boolean
  /** Exibe coração para favoritar/desfavoritar; requer isFavorite e onToggleFavorite */
  showFavoriteButton?: boolean
  /** Quando true, o coração só aparece ao passar o mouse no card */
  showHeartOnHoverOnly?: boolean
  isFavorite?: (id: string) => boolean
  onToggleFavorite?: (content: VideoContent) => void
  /**
   * Quando `true`, ativa o modo de edição do studio admin: textos do card
   * (título, subtítulo) viram `<EditableText>` e a foto persiste via
   * `EditableImage` (data URL). Independente do `isEditMode` que é o
   * toggle local "Editar ordem" usado em runtime.
   */
  studioEditMode?: boolean
  /**
   * Chave estável da linha usada para persistir a ordem dos cards
   * (ex.: "continue-watching", "category.lideranca"). Quando ausente,
   * a ordem só vive em estado local.
   */
  rowKey?: string
  /**
   * Ordem persistida (array de `content.id`) usada para sortear `items`
   * antes do render. Cards não presentes vão para o fim.
   */
  controlledOrder?: string[]
  /**
   * Handler chamado quando o usuário reordena via drag-and-drop. Recebe a
   * nova lista de IDs. Quando ausente, drag funciona apenas localmente.
   */
  onOrderChange?: (next: string[]) => void
}

/**
 * Aplica `controlledOrder` (lista de IDs) ao array de items, preservando
 * cards que apareceram depois do save no fim.
 */
function applyOrder<T extends { id: string }>(
  items: T[],
  order: string[] | undefined,
): T[] {
  if (!order || order.length === 0) return items
  const byId = new Map(items.map((it) => [it.id, it]))
  const ordered: T[] = []
  for (const id of order) {
    const found = byId.get(id)
    if (found) {
      ordered.push(found)
      byId.delete(id)
    }
  }
  for (const remaining of byId.values()) ordered.push(remaining)
  return ordered
}

export function ContentRow({
  title,
  subtitle,
  showTitle = true,
  items: initialItems,
  onSelect,
  onPlay,
  showProgress = false,
  companyTheme,
  isEditMode = false,
  showFavoriteButton = false,
  showHeartOnHoverOnly = false,
  isFavorite,
  onToggleFavorite,
  studioEditMode = false,
  rowKey,
  controlledOrder,
  onOrderChange,
}: ContentRowProps) {
  // Items ordenados pelo controlledOrder (quando há), senão usa initialItems
  const orderedInitial = useMemo(
    () => applyOrder(initialItems, controlledOrder),
    [initialItems, controlledOrder],
  )

  const [items, setItems] = useState(orderedInitial)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  // Sync items quando initialItems ou controlledOrder mudam (tab switch, persistencia)
  const prevSourceRef = useRef<{ initial: VideoContent[]; ordered: VideoContent[] }>({
    initial: initialItems,
    ordered: orderedInitial,
  })
  /* eslint-disable react-hooks/refs -- padrão React oficial de "ajustar state durante render quando prop muda": guarda a fonte anterior num ref e resincroniza items sem effect. Comportamento intencional, não alterar. */
  if (
    prevSourceRef.current.initial !== initialItems ||
    prevSourceRef.current.ordered !== orderedInitial
  ) {
    prevSourceRef.current = { initial: initialItems, ordered: orderedInitial }
    setItems(orderedInitial)
  }
  /* eslint-enable react-hooks/refs */

  const handleDragStart = (index: number) => {
    setDragIndex(index)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    if (dragIndex === null || dragIndex === index) return
    setOverIndex(index)
    const reordered = [...items]
    const [moved] = reordered.splice(dragIndex, 1)
    reordered.splice(index, 0, moved)
    setItems(reordered)
    setDragIndex(index)
  }

  const handleDragEnd = () => {
    if (dragIndex !== null && onOrderChange) {
      onOrderChange(items.map((it) => it.id))
    }
    setDragIndex(null)
    setOverIndex(null)
  }

  return (
    <ContentShelf
      title={showTitle ? title : ""}
      renderTitle={
        !showTitle
          ? () => null
          : rowKey
            ? () => (
                <span className="flex flex-col gap-0.5">
                  <EditableText textKey={`row.${rowKey}.title`} defaultValue={title} />
                  {typeof subtitle === "string" ? (
                    <EditableText
                      textKey={`row.${rowKey}.subtitle`}
                      defaultValue={subtitle}
                      as="span"
                      className="text-muted-foreground text-sm font-normal"
                    />
                  ) : null}
                </span>
              )
            : undefined
      }
    >
      {items.map((item, index) => (
        <ContentCard
          sectionId={rowKey?.startsWith('category.') ? 'category-rows' : rowKey ?? 'category-rows'}
          key={item.id}
          item={item}
          index={index}
          isEditMode={isEditMode}
          studioEditMode={studioEditMode}
          companyTheme={companyTheme}
          dragIndex={dragIndex}
          overIndex={overIndex}
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragEnd={handleDragEnd}
          onSelect={onSelect}
          onPlay={onPlay}
          showProgress={showProgress}
          showFavoriteButton={showFavoriteButton}
          showHeartOnHoverOnly={showHeartOnHoverOnly}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </ContentShelf>
  )
}

interface ContentCardProps {
  sectionId: string
  item: VideoContent
  index: number
  isEditMode: boolean
  studioEditMode: boolean
  companyTheme?: string
  dragIndex: number | null
  overIndex: number | null
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDragEnd: () => void
  onSelect: (content: VideoContent) => void
  onPlay?: (content: VideoContent) => void
  showProgress: boolean
  showFavoriteButton: boolean
  showHeartOnHoverOnly: boolean
  isFavorite?: (id: string) => boolean
  onToggleFavorite?: (content: VideoContent) => void
}

function ContentCard({
  sectionId,
  item,
  index,
  isEditMode,
  studioEditMode,
  companyTheme,
  dragIndex,
  overIndex,
  onDragStart,
  onDragOver,
  onDragEnd,
  onSelect,
  onPlay,
  showProgress,
  showFavoriteButton,
  showHeartOnHoverOnly,
  isFavorite,
  onToggleFavorite,
}: ContentCardProps) {
  const { edit } = useSectionEditor()
  const openEditor = () => edit?.(`${sectionId}::content/${item.id}`)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [localUrl, setLocalUrl] = useState<string | null>(null)

  // Default thumbnail (sem overrides)
  const defaultThumbnail = useMemo(() => {
    if (companyTheme === "vivara" && item.jewelryThumbnail) return item.jewelryThumbnail
    const companyThumb = getCompanyThumbnail(companyTheme, index)
    if (companyThumb) return companyThumb
    return item.thumbnail || "/placeholder.svg"
  }, [companyTheme, index, item.jewelryThumbnail, item.thumbnail])

  // Override via EditableImage context (persiste em academyContent.contentImageOverrides
  // quando dentro do studio, no-op fora).
  const { url: imageUrl, setUrl: setImageUrl } = useEditableImage(
    `content.${item.id}.image`,
    defaultThumbnail,
  )

  // Em studio mode, o thumbnail vem do override (ou default). Fora, usa o
  // localUrl (URL.createObjectURL — runtime do user) ou default.
  const effectiveThumbnail = studioEditMode
    ? imageUrl
    : localUrl ?? imageUrl

  const isAnyEditMode = isEditMode || studioEditMode

  const handleThumbnailClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (studioEditMode) {
        // Persistir como data URL no override (sobrevive ao reload)
        const reader = new FileReader()
        reader.onload = (ev) => {
          const result = ev.target?.result
          if (typeof result === "string") setImageUrl(result)
        }
        reader.readAsDataURL(file)
      } else {
        // Runtime puro: só preview local (URL temporária)
        const url = URL.createObjectURL(file)
        setLocalUrl(url)
      }
      e.target.value = ""
    },
    [studioEditMode, setImageUrl],
  )

  return (
    <>
      <UIContentCard
        thumbnail={effectiveThumbnail}
        alt={item.title}
        title={item.title}
        subtitle={item.subtitle}
        progress={item.progress}
        showProgress={showProgress}
        showFavoriteButton={showFavoriteButton}
        showHeartOnHoverOnly={showHeartOnHoverOnly}
        isFavorite={isFavorite ? isFavorite(item.id) : false}
        onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
        onSelect={() => edit ? openEditor() : onSelect(item)}
        onPlay={onPlay ? () => edit ? openEditor() : onPlay(item) : undefined}
        editable={isAnyEditMode}
        onPickImage={edit ? openEditor : handleThumbnailClick}
        draggable={isAnyEditMode}
        onDragStart={() => onDragStart()}
        onDragOver={(e) => onDragOver(e)}
        onDragEnd={() => onDragEnd()}
        isDragging={dragIndex === index}
        isDragOver={overIndex === index}
        renderTitle={() => (
          <>
          {edit && <button type="button" className={editorStyles.itemAction} aria-label={`Editar apresentação de ${item.title}`} onClick={(event) => { event.stopPropagation(); openEditor() }}>Editar card</button>}
          <EditableText
            textKey={`content.${item.id}.title`}
            defaultValue={item.title}
            as="h3"
            className="text-foreground text-sm font-semibold leading-tight line-clamp-1"
          /></>
        )}
        renderSubtitle={() => (
          <EditableText
            textKey={`content.${item.id}.subtitle`}
            defaultValue={item.subtitle}
            as="p"
            className="text-muted-foreground text-xs mt-0.5 line-clamp-1"
          />
        )}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </>
  )
}
