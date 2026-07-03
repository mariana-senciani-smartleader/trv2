
import { useEffect, useState } from "react"
import {
  OnboardingChecklist as DSOnboardingChecklist,
  type OnboardingStepItem,
} from "@smartleader/ui"
import {
  DEFAULT_STATE,
  dismissOnboarding,
  loadState,
  saveState,
  type OnboardingState,
} from "./onboarding-state"

interface OnboardingChecklistProps {
  hasTheme: boolean
  hasBlocks: boolean
  hasPublished: boolean
}

const STEP_DEFS: {
  key: keyof Omit<OnboardingState, "dismissed">
  label: string
  description: string
}[] = [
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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hidrata estado a partir do localStorage (loadState) só no client, pós-mount; não é derivável em render (SSR-safe)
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- avança os passos do checklist e persiste (saveState) quando as props de progresso mudam; efeito colateral intencional, não derivável em render
      setState(next)
      saveState(next)
    }
  }, [hasTheme, hasBlocks, hasPublished, state, mounted])

  if (!mounted || state.dismissed) return null

  const steps: OnboardingStepItem[] = STEP_DEFS.map((step) => ({
    key: step.key,
    label: step.label,
    description: step.description,
    done: state[step.key],
  }))

  const completed = steps.filter((s) => s.done).length
  if (completed === steps.length) return null

  return (
    <DSOnboardingChecklist
      steps={steps}
      expanded={expanded}
      onExpandedChange={setExpanded}
      onDismiss={() => {
        setState((prev) => {
          const next = { ...prev, dismissed: true }
          saveState(next)
          return next
        })
        dismissOnboarding()
      }}
      visible
    />
  )
}
