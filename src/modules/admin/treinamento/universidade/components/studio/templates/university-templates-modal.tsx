
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { X, Check, Sparkles, AlertTriangle, Layers } from "lucide-react"
import { useFocusTrap } from "@/lib/use-focus-trap"
import { getUniversityTemplates, type StudioTemplate } from "@/lib/studio/studio-templates"

interface UniversityTemplatesModalProps {
  open: boolean
  onClose: () => void
  /** Aplica o template selecionado (substitui config atual). */
  onApply: (template: StudioTemplate) => void
  /** Quando true, mostra warning extra de "isso vai sobrescrever sua página atual". */
  hasExistingContent?: boolean
}

export function UniversityTemplatesModal({
  open,
  onClose,
  onApply,
  hasExistingContent = false,
}: UniversityTemplatesModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [confirmingApply, setConfirmingApply] = useState(false)

  useFocusTrap(open, dialogRef)

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset de estado do modal ao fechar (sincroniza com a prop externa `open`); mover pra render mudaria o comportamento
      setSelectedId(null)
      setConfirmingApply(false)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const templates = getUniversityTemplates()
  const selected = selectedId ? templates.find((t) => t.id === selectedId) : null

  function handleApplyClick() {
    if (!selected) return
    if (hasExistingContent && !confirmingApply) {
      setConfirmingApply(true)
      return
    }
    onApply(selected)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="university-templates-title"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-5xl bg-card border border-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 fade-in duration-200"
      >
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-border shrink-0">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-violet-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 id="university-templates-title" className="text-lg font-bold text-foreground">
                Templates de Universidade
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Escolha um ponto de partida e personalize. Você pode trocar de template a qualquer momento.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => {
              const isSelected = selectedId === template.id
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setSelectedId(template.id)}
                  onDoubleClick={() => {
                    setSelectedId(template.id)
                    if (!hasExistingContent) {
                      onApply(template)
                      onClose()
                    }
                  }}
                  className={`group relative bg-muted/30 border rounded-xl overflow-hidden text-left transition-all duration-200 ${
                    isSelected
                      ? "border-violet-500 ring-2 ring-violet-500/40 shadow-lg shadow-violet-500/20"
                      : "border-border hover:border-violet-500/40"
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="relative aspect-video bg-background overflow-hidden">
                    <Image
                      src={template.thumbnail}
                      alt={`Preview de ${template.name}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className={`object-cover transition-all ${
                        isSelected ? "opacity-95" : "opacity-70 group-hover:opacity-90"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    {/* Badge layout: tags overlaid */}
                    {template.tags && template.tags.length > 0 && (
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        {template.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {isSelected && (
                      <div className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-violet-500 text-white flex items-center justify-center shadow-lg">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[10px] font-medium text-white">
                        <Layers className="h-2.5 w-2.5" />
                        {template.config.components.length}{" "}
                        {template.config.components.length === 1 ? "bloco" : "blocos"}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-foreground leading-tight">
                      {template.name}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {template.description}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <footer className="shrink-0 border-t border-border bg-muted/20 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {confirmingApply && hasExistingContent ? (
            <>
              <div className="flex items-start gap-2 text-xs text-amber-300 max-w-xl">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold">Atenção:</span> aplicar este template vai{" "}
                  <span className="font-semibold">substituir</span> a estrutura atual da sua
                  página. O conteúdo de hoje não será restaurável (a menos que você publique
                  primeiro). Quer continuar?
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setConfirmingApply(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApplyClick}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 transition-all shadow-md"
                >
                  <Check className="h-3.5 w-3.5" />
                  Sim, substituir
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                {selected ? (
                  <>
                    <span className="font-semibold text-foreground">{selected.name}</span>{" "}
                    selecionado · {selected.config.components.length} blocos serão criados
                  </>
                ) : (
                  <>Selecione um template para continuar. Dica: clique duas vezes para aplicar direto.</>
                )}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleApplyClick}
                  disabled={!selected}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shadow-violet-600/20"
                >
                  <Check className="h-3.5 w-3.5" />
                  Aplicar template
                </button>
              </div>
            </>
          )}
        </footer>
      </div>
    </div>
  )
}
