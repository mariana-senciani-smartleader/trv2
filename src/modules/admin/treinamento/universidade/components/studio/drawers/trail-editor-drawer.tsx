
import { useEffect, useRef, useState } from "react"
import { X, Plus, Trash2, GripVertical } from "lucide-react"
import { useFocusTrap } from "@/lib/use-focus-trap"
import type { PageBlock } from "@/lib/studio/studio-types"

interface TrailItem {
  id: string
  title: string
  description?: string
  duration?: string
  level?: string
}

interface TrailEditorDrawerProps {
  open: boolean
  onClose: () => void
  block: PageBlock | null
  onSave: (props: Record<string, unknown>) => void
}

function genId() {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export function TrailEditorDrawer({ open, onClose, block, onSave }: TrailEditorDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [columns, setColumns] = useState(3)
  const [items, setItems] = useState<TrailItem[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)

  useFocusTrap(open, dialogRef)

  useEffect(() => {
    if (!open || !block) return
    const props = (block.props as Record<string, unknown>) ?? {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- popula o formulário a partir do bloco selecionado (fonte externa) ao abrir/trocar de block; não é derivável em render
    setTitle((props.title as string) || "")
    setDescription((props.description as string) || (props.subtitle as string) || "")
    setColumns(typeof props.columns === "number" ? (props.columns as number) : 3)
    const existing = (props.items as TrailItem[] | undefined) ?? []
    setItems(existing.map((it) => ({ ...it, id: it.id ?? genId() })))
    setEditingId(existing[0]?.id ?? null)
  }, [open, block])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open || !block) return null

  function updateItem(id: string, patch: Partial<TrailItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  function addItem() {
    const newItem: TrailItem = {
      id: genId(),
      title: "Nova trilha",
      description: "",
      duration: "10h",
      level: "Iniciante",
    }
    setItems((prev) => [...prev, newItem])
    setEditingId(newItem.id)
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id))
    if (editingId === id) setEditingId(items[0]?.id ?? null)
  }

  function handleSave() {
    if (!block) return
    onSave({
      ...(block.props as Record<string, unknown>),
      title,
      description,
      columns,
      items,
    })
    onClose()
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden
      />

      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Editar grade de trilhas"
        className="fixed top-0 right-0 z-50 h-full w-full sm:w-[440px] bg-card border-l border-border flex flex-col animate-in slide-in-from-right duration-300"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Editar grade de trilhas</h2>
            <p className="text-[11px] text-muted-foreground">
              {items.length} {items.length === 1 ? "trilha" : "trilhas"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="trail-title" className="text-xs font-medium text-muted-foreground">
              Título da seção
            </label>
            <input
              id="trail-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Trilhas de aprendizagem"
              className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="trail-description"
              className="text-xs font-medium text-muted-foreground"
            >
              Descrição
            </label>
            <input
              id="trail-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subtítulo opcional"
              className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Colunas</label>
            <div className="mt-1.5 flex gap-2">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => setColumns(n)}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                    columns === n
                      ? "bg-violet-500/15 text-violet-300 border border-violet-500/30"
                      : "bg-muted border border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {n} colunas
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Trilhas
              </h3>
              <button
                onClick={addItem}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 transition-colors"
              >
                <Plus className="h-3 w-3" />
                Adicionar
              </button>
            </div>

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <p className="text-xs text-muted-foreground">
                  Adicione trilhas para exibir na grade.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition-colors ${
                      editingId === item.id
                        ? "border-violet-500/40 bg-violet-500/5"
                        : "border-border bg-muted/20 hover:bg-muted/40"
                    }`}
                  >
                    <button
                      onClick={() => setEditingId(editingId === item.id ? null : item.id)}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-left"
                    >
                      <GripVertical className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {item.title || "Sem título"}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {item.duration ?? "—"}
                          {item.level ? ` · ${item.level}` : ""}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeItem(item.id)
                        }}
                        className="shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        aria-label={`Remover ${item.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </button>

                    {editingId === item.id && (
                      <div className="border-t border-border px-3 py-3 space-y-3 animate-in fade-in duration-150">
                        <div>
                          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                            Título
                          </label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateItem(item.id, { title: e.target.value })}
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                            Descrição
                          </label>
                          <textarea
                            rows={2}
                            value={item.description ?? ""}
                            onChange={(e) =>
                              updateItem(item.id, { description: e.target.value })
                            }
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:border-primary resize-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                              Duração
                            </label>
                            <input
                              type="text"
                              value={item.duration ?? ""}
                              onChange={(e) =>
                                updateItem(item.id, { duration: e.target.value })
                              }
                              placeholder="Ex: 8h"
                              className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:border-primary"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                              Nível
                            </label>
                            <select
                              value={item.level ?? "Iniciante"}
                              onChange={(e) => updateItem(item.id, { level: e.target.value })}
                              className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:border-primary appearance-none"
                            >
                              <option value="Iniciante">Iniciante</option>
                              <option value="Intermediário">Intermediário</option>
                              <option value="Avançado">Avançado</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="shrink-0 px-5 py-4 border-t border-border flex items-center gap-3 bg-muted/20">
          <button
            onClick={onClose}
            className="px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-md shadow-violet-600/20"
          >
            Salvar alterações
          </button>
        </footer>
      </aside>
    </>
  )
}
