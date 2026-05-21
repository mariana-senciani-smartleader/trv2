
import { useState, useEffect, useCallback, useRef } from "react"
import { X, Rocket, Check, AlertTriangle, FileText, Layers, History as HistoryIcon } from "lucide-react"
import { useFocusTrap } from "@/lib/use-focus-trap"

interface PublishModalProps {
  open: boolean
  onClose: () => void
  /** Chamado quando o usuário confirma. Recebe um changelog opcional. */
  onPublish: (changelog?: string) => void
  academyName: string
  componentCount: number
  /** Indicador de quantos blocos foram alterados desde a última publicação. */
  changedSinceLastPublish?: number
  /** Versão atual (próxima a ser criada). Ex: 4 para "v4". */
  nextVersionNumber?: number
  /** Se a academia nunca foi publicada antes. */
  isFirstPublish?: boolean
}

export function PublishModal({
  open,
  onClose,
  onPublish,
  academyName,
  componentCount,
  changedSinceLastPublish,
  nextVersionNumber,
  isFirstPublish,
}: PublishModalProps) {
  const [publishing, setPublishing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [changelog, setChangelog] = useState("")
  const dialogRef = useRef<HTMLDivElement>(null)
  const firstFocusableRef = useRef<HTMLButtonElement>(null)

  useFocusTrap(open, dialogRef)

  const reset = useCallback(() => {
    setPublishing(false)
    setSuccess(false)
    setChangelog("")
  }, [])

  useEffect(() => {
    if (!open) reset()
  }, [open, reset])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !publishing && !success) {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, publishing, success, onClose])

  useEffect(() => {
    if (open && !success) {
      requestAnimationFrame(() => firstFocusableRef.current?.focus())
    }
  }, [open, success])

  function handlePublish() {
    setPublishing(true)
    const trimmed = changelog.trim()
    setTimeout(() => {
      setPublishing(false)
      setSuccess(true)
      setTimeout(() => {
        onPublish(trimmed || undefined)
        onClose()
      }, 1300)
    }, 600)
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={publishing || success ? undefined : onClose}
        aria-hidden
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-md mx-4 bg-card border border-border rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {!publishing && !success && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="flex flex-col items-center px-8 pt-8 pb-7">
          {success ? (
            <>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-5 animate-in zoom-in-50 duration-300">
                <Check className="h-8 w-8 text-white" />
              </div>
              <h3 id="publish-modal-title" className="text-lg font-bold text-foreground mb-2">
                {isFirstPublish ? "Universidade publicada!" : "Nova versão publicada!"}
              </h3>
              <p className="text-sm text-muted-foreground text-center">
                {isFirstPublish
                  ? "Agora você pode convidar pessoas para acessar."
                  : "As alterações já estão visíveis para todos os usuários."}
              </p>
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center mb-4 shadow-lg shadow-violet-600/30">
                <Rocket className="h-7 w-7 text-white" />
              </div>

              <h3 id="publish-modal-title" className="text-lg font-bold text-foreground mb-1">
                {isFirstPublish ? "Publicar pela primeira vez" : "Publicar nova versão"}
              </h3>
              <p className="text-xs text-muted-foreground text-center mb-5">
                {academyName}
              </p>

              <div className="w-full grid grid-cols-2 gap-2 mb-5">
                <div className="rounded-xl bg-muted/50 border border-border px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
                    <Layers className="h-3 w-3" />
                    Componentes
                  </div>
                  <div className="text-base font-bold text-foreground">{componentCount}</div>
                </div>
                <div className="rounded-xl bg-muted/50 border border-border px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
                    <HistoryIcon className="h-3 w-3" />
                    Versão
                  </div>
                  <div className="text-base font-bold text-foreground">
                    v{nextVersionNumber ?? 1}
                  </div>
                </div>
              </div>

              {!isFirstPublish && typeof changedSinceLastPublish === "number" && changedSinceLastPublish > 0 && (
                <div className="w-full px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 mb-4 flex items-center gap-2">
                  <FileText className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                  <p className="text-xs text-violet-300">
                    {changedSinceLastPublish} {changedSinceLastPublish === 1 ? "alteração" : "alterações"} desde a última publicação
                  </p>
                </div>
              )}

              <div className="w-full mb-4">
                <label
                  htmlFor="publish-changelog"
                  className="block text-xs font-medium text-muted-foreground mb-1.5"
                >
                  O que mudou nesta versão? <span className="text-muted-foreground/60">(opcional)</span>
                </label>
                <textarea
                  id="publish-changelog"
                  value={changelog}
                  onChange={(e) => setChangelog(e.target.value)}
                  placeholder="Ex: Atualizei o banner, adicionei nova seção de cursos..."
                  rows={3}
                  maxLength={280}
                  className="w-full px-3 py-2 rounded-lg bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex justify-end mt-1">
                  <span className="text-[10px] text-muted-foreground">
                    {changelog.length}/280
                  </span>
                </div>
              </div>

              {isFirstPublish && (
                <div className="w-full px-3 py-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 mb-5 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-300/90 leading-relaxed">
                    Após publicar, a universidade ficará acessível para usuários convidados.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 w-full">
                <button
                  ref={firstFocusableRef}
                  onClick={onClose}
                  disabled={publishing}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handlePublish}
                  disabled={publishing}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-all shadow-md shadow-violet-600/20"
                >
                  {publishing ? (
                    <>
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Publicando
                    </>
                  ) : (
                    <>
                      <Rocket className="h-3.5 w-3.5" />
                      Publicar agora
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
