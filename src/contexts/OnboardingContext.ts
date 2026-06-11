import { createContext } from 'react';
import type {
  OnboardingFlow,
  OnboardingProgress,
  OnboardingStepId,
} from '../modules/shared/onboarding/types';

export interface OnboardingContextValue {
  active: boolean;
  flow: OnboardingFlow | null;
  progress: OnboardingProgress | null;
  currentIndex: number;
  start: () => void;
  exit: () => void;
  complete: () => void;
  next: () => void;
  prev: () => void;
  setStepData: <T>(stepId: OnboardingStepId, data: T) => void;
  markCompleted: (stepId: OnboardingStepId) => void;
}

export const OnboardingContext = createContext<OnboardingContextValue>({
  active: false,
  flow: null,
  progress: null,
  currentIndex: 0,
  start: () => {},
  exit: () => {},
  complete: () => {},
  next: () => {},
  prev: () => {},
  setStepData: () => {},
  markCompleted: () => {},
});
