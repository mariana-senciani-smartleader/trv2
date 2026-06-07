
import { AcademiesGrid as DSAcademiesGrid, type AcademyGridItem } from "@smartleader/ui"
import type { AcademyDraft, AcademyStatus } from "@/lib/studio/studio-types"

const STATUS_CONFIG: Record<AcademyStatus, { label: string; className: string }> = {
  draft: { label: "Rascunho", className: "bg-gray-500/85 text-gray-100 border-gray-400/40" },
  approval: { label: "Em aprovação", className: "bg-yellow-500/85 text-yellow-950 border-yellow-400/40" },
  approved: { label: "Aprovada", className: "bg-blue-500/85 text-white border-blue-400/40" },
  published: { label: "Publicada", className: "bg-emerald-500/85 text-white border-emerald-400/40" },
  archived: { label: "Arquivada", className: "bg-red-500/85 text-white border-red-400/40" },
}

interface AcademiesGridProps {
  academies: AcademyDraft[]
  confirmDelete: string | null
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onAnalytics: (id: string) => void
  onAskDelete: (id: string) => void
  onCancelDelete: () => void
  onConfirmDelete: (id: string) => void
  onCreate: () => void
}

export function AcademiesGrid({
  academies,
  confirmDelete,
  onEdit,
  onDuplicate,
  onAnalytics,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
  onCreate,
}: AcademiesGridProps) {
  const items: AcademyGridItem[] = academies.map((academy) => {
    const status = STATUS_CONFIG[academy.status]
    return {
      id: academy.id,
      name: academy.name,
      status: academy.status,
      statusLabel: status.label,
      statusClassName: status.className,
      thumbnail: academy.thumbnail,
      updatedAt: academy.updatedAt,
    }
  })

  return (
    <DSAcademiesGrid
      academies={items}
      confirmDeleteId={confirmDelete}
      onEdit={onEdit}
      onDuplicate={onDuplicate}
      onAnalytics={onAnalytics}
      onAskDelete={onAskDelete}
      onCancelDelete={onCancelDelete}
      onConfirmDelete={onConfirmDelete}
      onCreate={onCreate}
    />
  )
}
