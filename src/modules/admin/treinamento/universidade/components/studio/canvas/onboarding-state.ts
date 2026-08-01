const STORAGE_KEY = "studio-onboarding-v2"
/** Chave legada · lida só para migrar dismiss. */
const LEGACY_STORAGE_KEY = "studio-onboarding"

export interface OnboardingState {
  /** Wizard / composição base já existe. */
  pageReady: boolean
  /** Logo, fonte, cantos ou tema personalizados além do mínimo. */
  identityReady: boolean
  /** Usuário curvou seções (ordem, visibilidade ou copy). */
  curated: boolean
  previewOpened: boolean
  published: boolean
  dismissed: boolean
}

export const DEFAULT_STATE: OnboardingState = {
  pageReady: false,
  identityReady: false,
  curated: false,
  previewOpened: false,
  published: false,
  dismissed: false,
}

function migrateLegacyDismissed(): boolean {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return false
    const legacy = JSON.parse(raw) as { dismissed?: boolean }
    return Boolean(legacy.dismissed)
  } catch {
    return false
  }
}

export function loadState(): OnboardingState {
  if (typeof window === "undefined") return DEFAULT_STATE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) }
    if (migrateLegacyDismissed()) {
      const migrated = { ...DEFAULT_STATE, dismissed: true }
      saveState(migrated)
      return migrated
    }
    return DEFAULT_STATE
  } catch {
    return DEFAULT_STATE
  }
}

export function saveState(state: OnboardingState) {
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

/** Marca o que o wizard já entregou ao concluir. */
export function markWizardCompleted(opts: {
  hasTheme?: boolean
  hasLogo?: boolean
  hasCustomizer?: boolean
  hasSections?: boolean
}) {
  const current = loadState()
  const next: OnboardingState = {
    ...current,
    pageReady: true,
    identityReady:
      current.identityReady ||
      Boolean(opts.hasLogo || opts.hasCustomizer || opts.hasTheme),
    curated: current.curated || Boolean(opts.hasSections),
  }
  saveState(next)
}
