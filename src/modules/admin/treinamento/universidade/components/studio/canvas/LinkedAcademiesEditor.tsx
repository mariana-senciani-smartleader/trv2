import type { Academy } from "@/lib/academy-data"
import { academiesNotInRow } from "@/lib/studio/landing-ordered-map"
import { LinkedItemsEditor } from "./LinkedItemsEditor"

export interface LinkedAcademiesEditorProps {
  academiesInRow: Academy[]
  onRemove: (academy: Academy) => void
  onAdd: (academy: Academy) => void
  onEdit: (academy: Academy) => void
  label?: string
  minItems?: number
  onReorder?: (academies: Academy[]) => void
}

export function LinkedAcademiesEditor({
  academiesInRow,
  onRemove,
  onAdd,
  onEdit,
  label = "Academias vinculadas",
  minItems = 0,
  onReorder,
}: LinkedAcademiesEditorProps) {
  const available = academiesNotInRow(academiesInRow)
  const byId = new Map(
    [...academiesInRow, ...available].map((academy) => [academy.id, academy]),
  )

  return (
    <LinkedItemsEditor
      minItems={minItems}
      onReorder={onReorder ? (ids) => onReorder(ids.flatMap((id) => { const academy = byId.get(id); return academy ? [academy] : [] })) : undefined}
      label={label}
      emptyLabel="Nenhuma academia neste bloco."
      addLabel="Adicionar academia"
      searchPlaceholder="Buscar academia..."
      items={academiesInRow.map((academy) => ({
        id: academy.id,
        name: academy.name,
        thumbnail: academy.thumbnail,
      }))}
      available={available.map((academy) => ({
        id: academy.id,
        name: academy.name,
        thumbnail: academy.thumbnail,
      }))}
      onAdd={(id) => {
        const academy = byId.get(id)
        if (academy) onAdd(academy)
      }}
      onRemove={(id) => {
        const academy = byId.get(id)
        if (academy) onRemove(academy)
      }}
      onEdit={(id) => {
        const academy = byId.get(id)
        if (academy) onEdit(academy)
      }}
    />
  )
}
