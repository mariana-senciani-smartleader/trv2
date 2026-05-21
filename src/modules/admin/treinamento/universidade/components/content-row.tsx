
import { useState, useRef, useCallback, useMemo } from "react"
import Image from "next/image"
import { Play, CheckCircle2, GripVertical, Camera, Heart } from "lucide-react"
import type { VideoContent } from "@/lib/content-data"
import { getCompanyThumbnail } from "@/lib/academy-data"
import { cn } from "@/lib/utils"
import { EditableText } from "@/components/editable-text-context"
import { useEditableImage } from "@/components/editable-image-context"

interface ContentRowProps {
  title: string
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
  items: initialItems,
  onSelect,
  onPlay,
  showProgress = false,
  isVivaraLight = false,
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
  if (
    prevSourceRef.current.initial !== initialItems ||
    prevSourceRef.current.ordered !== orderedInitial
  ) {
    prevSourceRef.current = { initial: initialItems, ordered: orderedInitial }
    setItems(orderedInitial)
  }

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
    <div className="mb-8 md:mb-10">
      <h2 className="text-foreground font-bold text-lg md:text-xl mb-3 md:mb-4">
        {rowKey ? (
          <EditableText textKey={`row.${rowKey}.title`} defaultValue={title} />
        ) : (
          title
        )}
      </h2>
      <div className="flex gap-2.5 md:gap-3 overflow-x-auto hide-scrollbar pb-2 snap-x snap-mandatory md:snap-none -mx-4 px-4 md:mx-0 md:px-0">
        {items.map((item, index) => (
          <ContentCard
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
      </div>
    </div>
  )
}

interface ContentCardProps {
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

  const isDataUrl = effectiveThumbnail.startsWith("data:")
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
    <div
      draggable={isAnyEditMode}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      className={`flex-shrink-0 w-[38vw] sm:w-[160px] md:w-[calc((100%-4*0.75rem)/5)] min-w-[140px] md:min-w-[180px] max-w-[300px] text-left rounded-lg group transition-all snap-start ${
        isAnyEditMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      } ${dragIndex === index ? "opacity-50 scale-95" : ""} ${
        isAnyEditMode && overIndex === index ? "ring-2 ring-primary" : ""
      }`}
    >
      {/* Thumbnail */}
      <div
        className="relative w-full aspect-video rounded-lg overflow-hidden mb-2"
        onClick={() => {
          if (isAnyEditMode) {
            handleThumbnailClick()
          } else {
            onSelect(item)
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            if (isAnyEditMode) handleThumbnailClick()
            else onSelect(item)
          }
        }}
        role="button"
        tabIndex={0}
      >
        <Image
          key={effectiveThumbnail}
          src={effectiveThumbnail}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 140px, (max-width: 768px) 160px, 230px"
          className="object-cover transition-transform duration-300 group-hover:scale-110"
          unoptimized={isDataUrl}
        />

        {/* Edit mode overlays — drag handle + camera */}
        {isAnyEditMode && (
          <>
            <div className="absolute top-1.5 left-1.5 z-10 flex items-center justify-center h-8 w-8 md:h-6 md:w-6 rounded-lg md:rounded bg-black/60 text-white">
              <GripVertical className="h-4.5 w-4.5 md:h-3.5 md:w-3.5" />
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 active:bg-black/50 md:hover:bg-black/50 transition-colors">
              <Camera className="h-7 w-7 md:h-6 md:w-6 text-white drop-shadow-lg" />
            </div>
          </>
        )}

        {/* Normal hover overlay */}
        {!isAnyEditMode && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
            <div
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation()
                if (onPlay) onPlay(item)
                else onSelect(item)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.stopPropagation()
                  if (onPlay) onPlay(item)
                  else onSelect(item)
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`Reproduzir ${item.title}`}
            >
              <div className="flex items-center justify-center h-12 w-12 rounded-full bg-foreground/90 text-background hover:bg-foreground transition-colors">
                <Play className="h-5 w-5 fill-background ml-0.5" />
              </div>
            </div>
          </div>
        )}

        {/* Favorite heart */}
        {showFavoriteButton && isFavorite && onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(item)
            }}
            className={cn(
              "absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors",
              showHeartOnHoverOnly && "opacity-0 group-hover:opacity-100",
            )}
            aria-label={isFavorite(item.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          >
            <Heart className={cn("h-4 w-4", isFavorite(item.id) && "fill-current text-red-400")} />
          </button>
        )}
        {/* Completed badge */}
        {showProgress && item.progress === 100 && (
          <div
            className={cn(
              "absolute top-2 z-10 flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-1",
              showFavoriteButton ? "right-12" : "right-2",
            )}
          >
            <CheckCircle2 className="h-3 w-3 text-white" />
            <span className="text-white text-[10px] font-bold">Concluido</span>
          </div>
        )}
        {/* Progress bar */}
        {showProgress && item.progress != null && item.progress < 100 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted-foreground/30">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${item.progress}%` }}
            />
          </div>
        )}
        {showProgress && item.progress === 100 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500" />
        )}
      </div>

      {/* Title + Subtitle (editáveis em studio mode) */}
      <EditableText
        textKey={`content.${item.id}.title`}
        defaultValue={item.title}
        as="h3"
        className="text-foreground text-sm font-semibold leading-tight line-clamp-1"
      />
      <EditableText
        textKey={`content.${item.id}.subtitle`}
        defaultValue={item.subtitle}
        as="p"
        className="text-muted-foreground text-xs mt-0.5 line-clamp-1"
      />
      {showProgress && item.progress != null && (
        <p
          className={`text-[11px] mt-1 ${
            item.progress === 100 ? "text-emerald-400 font-semibold" : "text-muted-foreground"
          }`}
        >
          {item.progress === 100 ? "Concluido!" : `${item.progress}% concluido`}
        </p>
      )}

      {/* Hidden file input dedicado a este card */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
