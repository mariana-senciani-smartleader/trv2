
import React from "react"

import { GripVertical } from "lucide-react"
import { AcademyCard as DSAcademyCard } from './compat/UniversityCards'
import type { Academy } from "@/lib/academy-data"

interface AcademyCardProps {
  academy: Academy
  index: number
  isEditMode: boolean
  isDragging: boolean
  onDragStart: (index: number) => void
  onDragOver: (e: React.DragEvent, index: number) => void
  onDragEnd: () => void
  onClick: (academy: Academy) => void
  priorityImage?: boolean
  /** Progresso em % (0–100). Quando 100, exibe badge "Concluído". */
  progress?: number
  /** Se definido, sobrescreve `academy.isMandatory` para a badge "Obrigatório". */
  isMandatory?: boolean
}

/* Mapeia o id da categoria do academy-data para um label legivel em caps.
   Mesmo mapping usado no TallAcademyCard inline em university-landing.tsx. */
function getCategoryLabel(categoryId: string | undefined): string {
  if (!categoryId) return ""
  return categoryId
    .replace("lideranca-gestao", "Liderança")
    .replace("comercial", "Comercial")
    .replace("tech-inovacao", "Tecnologia")
    .replace("pessoas-cultura", "Pessoas")
    .replace("operacoes", "Operações")
    .replace("recomendada", "Para você")
    .replace("continue", "Em andamento")
    .replace("obrigatorio-home", "Obrigatório")
    .replace(/-/g, " ")
    .toUpperCase()
}

/**
 * Wrapper que combina o AcademyCard canonical de `@smartleader/ui` com as
 * concerns app-only deste modulo · drag-and-drop e visual de edit mode.
 * Toda a apresentacao (hero, badges, tags, stats) e responsabilidade do
 * componente do design system.
 */
export function AcademyCard({
  academy,
  index,
  isEditMode,
  isDragging,
  onDragStart,
  onDragOver,
  onDragEnd,
  onClick,
  priorityImage = false,
  progress = 0,
  isMandatory: isMandatoryProp,
}: AcademyCardProps) {
  const isCompleted = progress >= 100
  const showMandatory = isMandatoryProp ?? academy.isMandatory ?? false
  const categoryLabel = getCategoryLabel(academy.category)

  return (
    <div
      draggable={isEditMode}
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      className={`relative transition-all duration-300 ${
        isDragging ? "opacity-40 scale-95" : "opacity-100"
      } ${isEditMode ? "ring-2 ring-dashed ring-primary/40 hover:ring-primary rounded-2xl" : ""}`}
    >
      <DSAcademyCard
        thumbnail={academy.thumbnail || "/placeholder.svg"}
        name={academy.name}
        description={academy.shortDescription}
        category={categoryLabel}
        tags={academy.tags}
        courseCount={academy.courseCount}
        totalHours={academy.totalHours}
        enrolledCount={academy.enrolledCount}
        isCompleted={isCompleted}
        isMandatory={showMandatory}
        priorityImage={priorityImage}
        index={index}
        onClick={() => !isEditMode && onClick(academy)}
      />

      {/* Drag handle · sobreposto pela posicao absoluta. Permanece concern
          app-only (edit mode), por isso fica fora do DS component. */}
      {isEditMode && (
        <div
          className="absolute top-2 left-2 z-30 flex h-10 w-10 cursor-grab items-center justify-center rounded-xl border border-white/20 bg-black/60 backdrop-blur-sm active:cursor-grabbing md:h-8 md:w-8 md:rounded-lg"
          aria-label="Arraste para reordenar"
        >
          <GripVertical className="h-5 w-5 text-white md:h-4 md:w-4" />
        </div>
      )}
    </div>
  )
}
