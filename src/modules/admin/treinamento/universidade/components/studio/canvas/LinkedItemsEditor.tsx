import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowUp, ArrowDown, Pencil, Plus, Trash2, MoreHorizontal } from "lucide-react"
import { DropdownMenu } from '@smartleader/ui'
import { InspectorSection } from './InspectorSection'
import type { ReactNode } from 'react'
import styles from "./LinkedAcademiesEditor.module.css"
import { normalizeSearch } from '@/lib/studio/content-filters'

export interface LinkedListItem {
  id: string
  name: string
  thumbnail?: string
}

export interface LinkedItemsEditorProps {
  label: string
  emptyLabel: string
  addLabel: string
  searchPlaceholder?: string
  items: LinkedListItem[]
  available: LinkedListItem[]
  onAdd: (id: string) => void
  onRemove: (id: string) => void
  onEdit?: (id: string) => void
  onReorder?: (ids: string[]) => void
  minItems?: number
  hint?: ReactNode
}

export function LinkedItemsEditor({
  label,
  emptyLabel,
  addLabel,
  searchPlaceholder = "Buscar…",
  items,
  available,
  onAdd,
  onRemove,
  onEdit,
  onReorder,
  minItems = 0,
  hint,
}: LinkedItemsEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [search, setSearch] = useState("")
  const pickerRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const q = normalizeSearch(search.trim())
    if (!q) return available
    return available.filter((item) => normalizeSearch(item.name).includes(q))
  }, [available, search])

  useEffect(() => {
    if (!pickerOpen) return
    function onDocClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [pickerOpen])

  const canRemove = items.length > minItems
  function move(index: number, offset: number) {
    const ids = items.map((item) => item.id)
    const target = index + offset
    if (target < 0 || target >= ids.length) return
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    onReorder?.(ids)
  }

  return (
    <InspectorSection title={label} hint={hint}>
    <div className={styles.root}>
      {items.length === 0 ? (
        <p className={styles.empty}>{emptyLabel}</p>
      ) : (
        <ul className={styles.list} aria-label={label}>
          {items.map((item, index) => (
            <li key={item.id} className={styles.row}>
              {item.thumbnail ? (
                <img src={item.thumbnail} alt="" className={styles.thumb} />
              ) : (
                <span className={styles.thumb} aria-hidden />
              )}
              <span className={styles.name} title={item.name}>
                {item.name}
              </span>
              <DropdownMenu trigger={<button type="button" className={styles.action} aria-label={`Ações de ${item.name}`}><MoreHorizontal size={16} aria-hidden /></button>}
                items={[
                  ...(onEdit ? [{ id: 'edit', label: 'Editar apresentação', icon: <Pencil size={14} />, onSelect: () => onEdit(item.id) }] : []),
                  ...(onReorder ? [
                    { id: 'up', label: 'Mover para cima', icon: <ArrowUp size={14} />, disabled: index === 0, onSelect: () => move(index, -1) },
                    { id: 'down', label: 'Mover para baixo', icon: <ArrowDown size={14} />, disabled: index === items.length - 1, onSelect: () => move(index, 1) },
                  ] : []),
                  { id: 'remove', label: 'Remover da seção', icon: <Trash2 size={14} />, disabled: !canRemove, onSelect: () => onRemove(item.id) },
                ]}
              />
            </li>
          ))}
        </ul>
      )}

      {available.length > 0 ? (
        <div className={styles.pickerWrap} ref={pickerRef} onKeyDown={(event) => { if (event.key === 'Escape' && pickerOpen) { event.stopPropagation(); setPickerOpen(false); pickerRef.current?.querySelector('button')?.focus() } }}>
          <button
            type="button"
            className={styles.addBtn}
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((open) => !open)}
          >
            <Plus size={14} strokeWidth={2} aria-hidden />
            {addLabel}
          </button>
          {pickerOpen ? (
            <div className={styles.menu}>
              <input
                type="text"
                name="linked-item-search"
                className={styles.search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                autoFocus
              />
              <div className={styles.menuList}>
                {filtered.length === 0 ? (
                  <p className={styles.empty}>Nenhum resultado.</p>
                ) : (
                  filtered.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.menuItem}
                      onClick={() => {
                        onAdd(item.id)
                        setPickerOpen(false)
                        setSearch("")
                      }}
                    >
                      {item.thumbnail ? (
                        <img src={item.thumbnail} alt="" className={styles.thumb} />
                      ) : (
                        <span className={styles.thumb} aria-hidden />
                      )}
                      <span className={styles.name}>{item.name}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
    </InspectorSection>
  )
}
