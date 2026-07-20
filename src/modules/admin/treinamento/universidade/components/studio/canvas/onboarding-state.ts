const STORAGE_KEY = "studio-onboarding"

export interface OnboardingState {
  themeChosen: boolean
  blockAdded: boolean
  previewOpened: boolean
  published: boolean
  dismissed: boolean
}

export const DEFAULT_STATE: OnboardingState = {
  themeChosen: false,
  blockAdded: false,
  previewOpened: false,
  published: false,
  dismissed: false,
}

export function loadState(): OnboardingState {
  if (typeof window === "undefined") return DEFAULT_STATE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE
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
