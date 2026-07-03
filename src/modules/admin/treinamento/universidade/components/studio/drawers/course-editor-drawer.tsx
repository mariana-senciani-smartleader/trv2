
import { useState, useRef, useEffect } from "react"
import { X, ImagePlus, Upload, Plus, Trash2 } from "lucide-react"
import { useFocusTrap } from "@/lib/use-focus-trap"
import type { PageBlock } from "@/lib/studio/studio-types"

interface CourseItem {
  id: string
  title: string
  duration?: string
  imageUrl?: string
  level?: string
  tags?: string
}

interface CourseEditorDrawerProps {
  open: boolean
  onClose: () => void
  block: PageBlock | null
  onSave: (props: Record<string, unknown>) => void
}

function genId() {
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
}

export function CourseEditorDrawer({ open, onClose, block, onSave }: CourseEditorDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [items, setItems] = useState<CourseItem[]>([])
  const [editingItemId, setEditingItemId] = useState<string | null>(null)

  useFocusTrap(open, dialogRef)

  useEffect(() => {
    if (!open || !block) return
    const props = (block.props as Record<string, unknown>) ?? {}
    /* eslint-disable react-hooks/set-state-in-effect -- hidrata os campos do formulário a partir do `block` selecionado quando o drawer abre (sincroniza state do form com a prop externa); não é cascata evitável */
    setTitle((props.title as string) || "")
    setDescription((props.description as string) || (props.subtitle as string) || "")
    const existing = (props.items as CourseItem[] | undefined) ?? []
    setItems(
      existing.length > 0
        ? existing.map((it) => ({ ...it, id: it.id ?? genId() }))
        : []
    )
    setEditingItemId(existing[0]?.id ?? null)
    /* eslint-enable react-hooks/set-state-in-effect */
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

  const editingItem = items.find((it) => it.id === editingItemId) ?? null

  function updateItem(id: string, patch: Partial<CourseItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  function addItem() {
    const newItem: CourseItem = {
      id: genId(),
      title: "Novo curso",
      duration: "1h",
      level: "Iniciante",
    }
    setItems((prev) => [...prev, newItem])
    setEditingItemId(newItem.id)
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id))
    if (editingItemId === id) setEditingItemId(items[0]?.id ?? null)
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !editingItem) return
    const reader = new FileReader()
    reader.onload = () => {
      updateItem(editingItem.id, { imageUrl: reader.result as string })
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  function handleSave() {
    if (!block) return
    onSave({
      ...(block.props as Record<string, unknown>),
      title,
      description,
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
        aria-label="Editar carrossel de cursos"
        className="fixed top-0 right-0 z-50 h-full w-full sm:w-[440px] bg-card border-l border-border flex flex-col animate-in slide-in-from-right duration-300"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Editar carrossel</h2>
            <p className="text-[11px] text-muted-foreground">
              {items.length} {items.length === 1 ? "curso" : "cursos"}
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
            <label htmlFor="course-row-title" className="text-xs font-medium text-muted-foreground">
              Título da seção
            </label>
            <input
              id="course-row-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Cursos em destaque"
              className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="course-row-description"
              className="text-xs font-medium text-muted-foreground"
            >
              Descrição
            </label>
            <input
              id="course-row-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Subtítulo opcional"
              className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary"
            />
          </div>

          <div className="border-t border-border pt-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">
                Cursos do carrossel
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
                <ImagePlus className="h-6 w-6 text-muted-foreground/60 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">
                  Adicione cursos para exibir no carrossel.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition-colors ${
                      editingItemId === item.id
                        ? "border-violet-500/40 bg-violet-500/5"
                        : "border-border bg-muted/20 hover:bg-muted/40"
                    }`}
                  >
                    <button
                      onClick={() => setEditingItemId(editingItemId === item.id ? null : item.id)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-left"
                    >
                      <div className="h-10 w-14 rounded-md bg-muted overflow-hidden shrink-0">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImagePlus className="h-3.5 w-3.5 text-muted-foreground/60" />
                          </div>
                        )}
                      </div>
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

                    {editingItemId === item.id && (
                      <div className="border-t border-border px-3 py-3 space-y-3 animate-in fade-in duration-150">
                        <div className="aspect-video rounded-lg bg-muted overflow-hidden border border-border">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground/60">
                              <ImagePlus className="h-6 w-6" />
                            </div>
                          )}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-foreground bg-muted border border-border hover:bg-muted/80 transition-colors"
                        >
                          <Upload className="h-3 w-3" />
                          Trocar imagem
                        </button>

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
                              placeholder="Ex: 2h"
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

                        <div>
                          <label className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                            Tags
                          </label>
                          <input
                            type="text"
                            value={item.tags ?? ""}
                            onChange={(e) => updateItem(item.id, { tags: e.target.value })}
                            placeholder="Separar com vírgula"
                            className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-background border border-border text-xs text-foreground focus:outline-none focus:border-primary"
                          />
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
