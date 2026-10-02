
import { useState } from "react"
import { X, History, RotateCcw, Check, AlertTriangle, FileText } from "lucide-react"
import type { AcademyVersion } from "@/lib/studio/studio-types"

interface VersionHistoryProps {
  open: boolean
  onClose: () => void
  versions: AcademyVersion[]
  /** ID da versão atualmente publicada (highlight). */
  activeVersionId?: string | null
  onRestore: (version: AcademyVersion) => void
}

function formatDate(iso: string): { date: string; time: string } {
  const d = new Date(iso)
  return {
    date: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
  }
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "agora"
  if (mins < 60) return `${mins}min atrás`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h atrás`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d atrás`
  return `${Math.floor(days / 30)}m atrás`
}

export function VersionHistory({
  open,
  onClose,
  versions,
  activeVersionId,
  onRestore,
}: VersionHistoryProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  if (!open) return null

  const sorted = [...versions].sort((a, b) => b.version - a.version)
  const latestId = sorted[0]?.id ?? null
  const effectiveActiveId = activeVersionId ?? latestId

  function handleRestoreClick(version: AcademyVersion) {
    if (confirmingId === version.id) {
      onRestore(version)
      setConfirmingId(null)
    } else {
      setConfirmingId(version.id)
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden
      />

      <aside
        role="dialog"
        aria-label="Histórico de versões"
        aria-modal="true"
        className="fixed top-0 right-0 z-50 h-full w-full sm:w-[420px] bg-card border-l border-border flex flex-col animate-in slide-in-from-right duration-300"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <History className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Histórico de versões</h2>
              <p className="text-[11px] text-muted-foreground">
                {sorted.length} {sorted.length === 1 ? "versão registrada" : "versões registradas"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <History className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-foreground mb-1 font-medium">Nenhuma versão ainda</p>
              <p className="text-xs text-muted-foreground max-w-[260px]">
                A cada publicação criamos um snapshot que pode ser restaurado a qualquer momento.
              </p>
            </div>
          ) : (
            <ol className="space-y-3">
              {sorted.map((version, idx) => {
                const isActive = version.id === effectiveActiveId
                const isConfirming = confirmingId === version.id
                const fmt = formatDate(version.createdAt)
                return (
                  <li
                    key={version.id}
                    className={`relative rounded-xl border p-4 transition-colors ${
                      isActive
                        ? "bg-violet-500/[0.06] border-violet-500/30"
                        : "bg-muted/30 border-border hover:bg-muted/50"
                    }`}
                  >
                    {idx < sorted.length - 1 && (
                      <div
                        className="absolute left-7 top-[calc(100%+1px)] w-px h-3 bg-border"
                        aria-hidden
                      />
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span
                          className={`shrink-0 mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-lg text-[11px] font-bold ${
                            isActive
                              ? "bg-violet-500 text-white"
                              : "bg-violet-500/15 text-violet-400"
                          }`}
                        >
                          v{version.version}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-foreground">
                              Versão {version.version}
                            </p>
                            {isActive && (
                              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                                <Check className="h-2.5 w-2.5" />
                                Ativa
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {fmt.date} às {fmt.time}{" "}
                            <span className="text-muted-foreground/60">· {timeAgo(version.createdAt)}</span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            por <span className="text-foreground/80">{version.author}</span>
                          </p>
                          {version.changelog && (
                            <div className="mt-2 px-2.5 py-1.5 rounded-md bg-background/60 border border-border/60">
                              <p className="text-xs text-foreground/80 leading-relaxed flex items-start gap-1.5">
                                <FileText className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground" />
                                <span className="break-words">{version.changelog}</span>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {!isActive && (
                        <button
                          onClick={() => handleRestoreClick(version)}
                          onBlur={() => setConfirmingId(null)}
                          className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                            isConfirming
                              ? "bg-amber-500/15 text-amber-400 hover:bg-amber-500/25"
                              : "text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                          aria-label={isConfirming ? "Confirmar restauração" : "Restaurar esta versão"}
                          title={
                            isConfirming
                              ? "Clique novamente para confirmar"
                              : "Restaurar esta versão como rascunho"
                          }
                        >
                          {isConfirming ? (
                            <>
                              <AlertTriangle className="h-3 w-3" />
                              Confirmar
                            </>
                          ) : (
                            <>
                              <RotateCcw className="h-3 w-3" />
                              Restaurar
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </div>

        <footer className="shrink-0 px-5 py-3 border-t border-border bg-muted/20">
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            Restaurar uma versão a transforma em rascunho. Você ainda precisa publicá-la para que fique ativa.
          </p>
        </footer>
      </aside>
    </>
  )
}
