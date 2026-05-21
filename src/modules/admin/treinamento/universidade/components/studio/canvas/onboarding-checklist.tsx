
import { useEffect, useState } from "react"
import { Check, ChevronDown, Sparkles, X } from "lucide-react"

const STORAGE_KEY = "studio-onboarding"

export interface OnboardingState {
  themeChosen: boolean
  blockAdded: boolean
  previewOpened: boolean
  published: boolean
  dismissed: boolean
}

const DEFAULT_STATE: OnboardingState = {
  themeChosen: false,
  blockAdded: false,
  previewOpened: false,
  published: false,
  dismissed: false,
}

function loadState(): OnboardingState {
  if (typeof window === "undefined") return DEFAULT_STATE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE
  } catch {
    return DEFAULT_STATE
  }
}

function saveState(state: OnboardingState) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function markOnboardingStep(step: keyof Omit<OnboardingState, "dismissed">) {
  const current = loadState()
  if (current[step]) return
  saveState({ ...current, [step]: true })
}

export function dismissOnboarding() {
  saveState({ ...loadState(), dismissed: true })
}

export function resetOnboarding() {
  saveState(DEFAULT_STATE)
}

interface OnboardingChecklistProps {
  /** Estado externo para detecção (ex: themeId !== null). */
  hasTheme: boolean
  hasBlocks: boolean
  hasPublished: boolean
}

const STEPS: { key: keyof Omit<OnboardingState, "dismissed">; label: string; description: string }[] = [
  { key: "themeChosen", label: "Escolha um tema", description: "Defina cores e tipografia da sua universidade" },
  { key: "blockAdded", label: "Adicione um bloco", description: "Arraste do painel esquerdo ou clique" },
  { key: "previewOpened", label: "Veja o preview", description: "Confira como vai aparecer para os usuários" },
  { key: "published", label: "Publique", description: "Deixe sua universidade visível para convidar pessoas" },
]

export function OnboardingChecklist({
  hasTheme,
  hasBlocks,
  hasPublished,
}: OnboardingChecklistProps) {
  const [state, setState] = useState<OnboardingState>(DEFAULT_STATE)
  const [expanded, setExpanded] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setState(loadState())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    let next: OnboardingState | null = null
    if (hasTheme && !state.themeChosen) next = { ...(next ?? state), themeChosen: true }
    if (hasBlocks && !state.blockAdded) next = { ...(next ?? state), blockAdded: true }
    if (hasPublished && !state.published) next = { ...(next ?? state), published: true }
    if (next) {
      setState(next)
      saveState(next)
    }
  }, [hasTheme, hasBlocks, hasPublished, state, mounted])

  if (!mounted || state.dismissed) return null

  const completed = STEPS.filter((s) => state[s.key]).length
  const total = STEPS.length

  if (completed === total) {
    return null
  }

  function handleDismiss() {
    setState((prev) => {
      const next = { ...prev, dismissed: true }
      saveState(next)
      return next
    })
  }

  if (!expanded) {
    return (
      <div
        role="region"
        aria-label="Primeiros passos"
        className="fixed bottom-4 right-[88px] sm:right-[336px] z-40 animate-in fade-in slide-in-from-bottom-4 duration-300"
      >
        <button
          onClick={() => setExpanded(true)}
          className="group inline-flex items-center gap-2 pl-2 pr-3 py-2 rounded-full bg-card border border-border shadow-xl hover:border-violet-500/40 hover:shadow-violet-500/10 transition-all"
          aria-expanded={false}
        >
          <span className="h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-violet-500/30">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="flex flex-col items-start gap-0.5">
            <span className="text-[11px] font-semibold text-foreground">Primeiros passos</span>
            <span
              className="relative h-1 w-20 rounded-full bg-muted overflow-hidden"
              role="progressbar"
              aria-valuenow={completed}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label={`${completed} de ${total} passos concluídos`}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all"
                style={{ width: `${(completed / total) * 100}%` }}
              />
            </span>
          </span>
          <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
            {completed}/{total}
          </span>
        </button>
      </div>
    )
  }

  return (
    <div
      role="region"
      aria-label="Primeiros passos"
      className="fixed bottom-4 right-[88px] sm:right-[336px] z-40 w-[320px] rounded-2xl bg-card border border-border shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      <button
        onClick={() => setExpanded(false)}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 hover:bg-muted/30 transition-colors"
        aria-expanded={true}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-violet-500/30">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs font-semibold text-foreground">Primeiros passos</p>
            <p className="text-[10px] text-muted-foreground">
              {completed} de {total} concluídos
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="relative h-1.5 w-14 rounded-full bg-muted overflow-hidden"
            role="progressbar"
            aria-valuenow={completed}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={`${completed} de ${total} passos concluídos`}
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all"
              style={{ width: `${(completed / total) * 100}%` }}
            />
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </button>

      <div className="border-t border-border">
        <ol className="py-2">
          {STEPS.map((step, idx) => {
            const done = state[step.key]
            return (
              <li key={step.key} className="px-4 py-2 flex items-start gap-3">
                <span
                  className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    done
                      ? "bg-emerald-500 text-white"
                      : "border-2 border-border text-muted-foreground"
                  }`}
                  aria-hidden
                >
                  {done ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <span className="text-[10px] font-semibold">{idx + 1}</span>
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs font-medium ${
                      done ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                  {!done && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">{step.description}</p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
        <div className="border-t border-border px-4 py-2 flex justify-between items-center">
          <span className="text-[10px] text-muted-foreground">Você pode dispensar a qualquer momento</span>
          <button
            onClick={handleDismiss}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-3 w-3" />
            Dispensar
          </button>
        </div>
      </div>
    </div>
  )
}
