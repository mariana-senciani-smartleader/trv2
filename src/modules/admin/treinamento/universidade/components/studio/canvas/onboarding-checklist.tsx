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
  /** Composição base pronta (wizard / seções). */
  hasPageReady: boolean
  /** Identidade tocada (tema, logo, fonte, cantos). */
  hasIdentity: boolean
  /** Curadoria de seções (ordem, visibilidade, copy). */
  hasCurated: boolean
  hasPublished: boolean
}

const STEP_DEFS: {
  key: keyof Omit<OnboardingState, "dismissed">
  label: string
  description: string
}[] = [
  {
    key: "pageReady",
    label: "Revise a one-page",
    description: "Confira no canvas se a composição faz sentido",
  },
  {
    key: "identityReady",
    label: "Ajuste a identidade",
    description: "Logo, tema, fonte ou cantos da universidade",
  },
  {
    key: "curated",
    label: "Personalize as seções",
    description: "Reordene, oculte ou ajuste o que aparece na página",
  },
  {
    key: "previewOpened",
    label: "Veja o preview",
    description: "Confira como vai aparecer para os usuários",
  },
  {
    key: "published",
    label: "Publique",
    description: "Deixe a universidade visível para convidar pessoas",
  },
]

export function OnboardingChecklist({
  hasPageReady,
  hasIdentity,
  hasCurated,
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
    if (hasPageReady && !state.pageReady) next = { ...(next ?? state), pageReady: true }
    if (hasIdentity && !state.identityReady) next = { ...(next ?? state), identityReady: true }
    if (hasCurated && !state.curated) next = { ...(next ?? state), curated: true }
    if (hasPublished && !state.published) next = { ...(next ?? state), published: true }
    if (next) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- avança os passos do checklist e persiste (saveState) quando as props de progresso mudam; efeito colateral intencional, não derivável em render
      setState(next)
      saveState(next)
    }
  }, [hasPageReady, hasIdentity, hasCurated, hasPublished, state, mounted])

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
