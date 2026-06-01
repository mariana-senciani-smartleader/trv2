import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useContext,
  type ReactNode,
} from 'react';
import { OnboardingContext } from './OnboardingContext';
import { ProfileContext } from './ProfileContext';
import { CANONICAL_STEPS } from '../modules/shared/onboarding/registry';
import { buildFlowFromProcess } from '../modules/shared/onboarding/flow/buildFlowFromProcess';
import {
  loadOrInitSmartboarding,
  loadProgress,
  saveProgress,
  clearProgress,
  SMARTBOARDING_CHANGED_EVENT,
  SMARTBOARDING_KEY,
  OVERRIDES_CHANGED_EVENT,
} from '../modules/shared/onboarding/utils/storage';
import type {
  OnboardingProcess,
  OnboardingProgress,
  OnboardingStepId,
  SmartboardingState,
} from '../modules/shared/onboarding/types';

function emptyProgress(): OnboardingProgress {
  return {
    currentStepId: null,
    completedSteps: [],
    data: {},
    startedAt: new Date().toISOString(),
    completedAt: null,
  };
}

/* Resolve qual processo o role atual deve rodar ·
   1. Match exato em assignedRoles (não `*`)
   2. Fallback pra processo universal ['*']
   3. Apenas processos enabled
   Retorna null se nada bate (player não consegue iniciar). */
function resolveProcessForRole(
  state: SmartboardingState,
  role: string,
): OnboardingProcess | null {
  const enabled = state.processes.filter((p) => p.enabled);
  const exact = enabled.find((p) =>
    p.assignedRoles.some((r) => r === role),
  );
  if (exact) return exact;
  const universal = enabled.find((p) => p.assignedRoles.includes('*'));
  return universal ?? null;
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { currentProfile } = useContext(ProfileContext);

  /* State do Smartboarding (catálogo + processos) · reativo via CustomEvent
     do configurador admin + storage event nativo (cross-tab). */
  const [state, setState] = useState<SmartboardingState>(() =>
    loadOrInitSmartboarding(CANONICAL_STEPS),
  );

  useEffect(() => {
    function reload() {
      setState(loadOrInitSmartboarding(CANONICAL_STEPS));
    }
    function onStorage(e: StorageEvent) {
      if (e.key === SMARTBOARDING_KEY) reload();
    }
    window.addEventListener(SMARTBOARDING_CHANGED_EVENT, reload);
    /* Legacy compat · primeiro acesso do configurador antigo ainda dispara
       sl-onboarding-overrides-changed; nesse caso re-rodamos o migrador. */
    window.addEventListener(OVERRIDES_CHANGED_EVENT, reload);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SMARTBOARDING_CHANGED_EVENT, reload);
      window.removeEventListener(OVERRIDES_CHANGED_EVENT, reload);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  /* Flow do role atual · resolve processo + builda fluxo derivado do state. */
  const flow = useMemo(() => {
    const process = resolveProcessForRole(state, currentProfile);
    if (!process) return { steps: [] };
    return buildFlowFromProcess(state.items, process);
  }, [state, currentProfile]);

  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);

  /* Derived inline · cálculo barato. */
  const currentIndex = (() => {
    if (!progress?.currentStepId) return 0;
    const idx = flow.steps.findIndex((s) => s.id === progress.currentStepId);
    return idx < 0 ? 0 : idx;
  })();

  useEffect(() => {
    if (!progress) return;
    saveProgress(currentProfile, progress);
  }, [progress, currentProfile]);

  /* Profile switch fecha onboarding sem perder progresso. */
  const prevProfileRef = useRef(currentProfile);
  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      setActive(false);
      setProgress(null);
    }
  }, [currentProfile]);

  const start = useCallback(() => {
    const stored = loadProgress(currentProfile);
    if (stored && !stored.completedAt) {
      setProgress(stored);
    } else {
      const fresh = emptyProgress();
      fresh.currentStepId = flow.steps[0]?.id ?? null;
      setProgress(fresh);
    }
    setActive(true);
  }, [currentProfile, flow.steps]);

  const exit = useCallback(() => {
    setActive(false);
  }, []);

  const complete = useCallback(() => {
    setProgress((prev) =>
      prev
        ? { ...prev, completedAt: new Date().toISOString() }
        : prev,
    );
    setActive(false);
    clearProgress(currentProfile);
  }, [currentProfile]);

  const goTo = useCallback(
    (idx: number) => {
      const safe = Math.max(0, Math.min(flow.steps.length - 1, idx));
      const target = flow.steps[safe];
      if (!target) return;
      setProgress((prev) =>
        prev ? { ...prev, currentStepId: target.id } : prev,
      );
    },
    [flow.steps],
  );

  const next = useCallback(() => {
    goTo(currentIndex + 1);
  }, [goTo, currentIndex]);

  const prev = useCallback(() => {
    goTo(currentIndex - 1);
  }, [goTo, currentIndex]);

  const setStepData = useCallback(
    <T,>(stepId: OnboardingStepId, data: T) => {
      setProgress((p) =>
        p
          ? {
              ...p,
              data: { ...p.data, [stepId]: data },
            }
          : p,
      );
    },
    [],
  );

  const markCompleted = useCallback((stepId: OnboardingStepId) => {
    setProgress((p) => {
      if (!p) return p;
      if (p.completedSteps.includes(stepId)) return p;
      return { ...p, completedSteps: [...p.completedSteps, stepId] };
    });
  }, []);

  const value = useMemo(
    () => ({
      active,
      flow,
      progress,
      currentIndex,
      start,
      exit,
      complete,
      next,
      prev,
      setStepData,
      markCompleted,
    }),
    [active, flow, progress, currentIndex, start, exit, complete, next, prev, setStepData, markCompleted],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}
