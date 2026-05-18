import { useContext } from 'react';
import { SmartboardingContext } from './SmartboardingContext';

export function useSmartboarding() {
  return useContext(SmartboardingContext);
}
