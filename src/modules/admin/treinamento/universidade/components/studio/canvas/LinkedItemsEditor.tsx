import { useEffect, useMemo, useRef, useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import styles from "./LinkedAcademiesEditor.module.css"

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
  minItems?: number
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
  minItems = 0,
}: LinkedItemsEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [search, setSearch] = useState("")
  const pickerRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return available
    return available.filter((item) => item.name.toLowerCase().includes(q))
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

  return (
    <div className={styles.root}>
      <p className={styles.label}>{label}</p>
      {items.length === 0 ? (
        <p className={styles.empty}>{emptyLabel}</p>
      ) : (
        <ul className={styles.list} aria-label={label}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              {item.thumbnail ? (
                <img src={item.thumbnail} alt="" className={styles.thumb} />
              ) : (
                <span className={styles.thumb} aria-hidden />
              )}
              <span className={styles.name} title={item.name}>
                {item.name}
              </span>
              <div className={styles.actions}>
                {onEdit ? (
                  <button
                    type="button"
                    className={styles.action}
                    onClick={() => onEdit(item.id)}
                    aria-label={`Editar ${item.name}`}
                  >
                    <Pencil size={12} strokeWidth={2} aria-hidden />
                    Editar
                  </button>
                ) : null}
                <button
                  type="button"
                  className={styles.actionDanger}
                  onClick={() => onRemove(item.id)}
                  disabled={!canRemove}
                  aria-label={`Remover ${item.name}`}
                >
                  <Trash2 size={12} strokeWidth={2} aria-hidden />
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {available.length > 0 ? (
        <div className={styles.pickerWrap} ref={pickerRef}>
          <button
            type="button"
            className={styles.addBtn}
            aria-expanded={pickerOpen}
            aria-haspopup="listbox"
            onClick={() => setPickerOpen((open) => !open)}
          >
            <Plus size={14} strokeWidth={2} aria-hidden />
            {addLabel}
          </button>
          {pickerOpen ? (
            <div className={styles.menu} role="listbox">
              <input
                type="text"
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
                      role="option"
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
  )
}
