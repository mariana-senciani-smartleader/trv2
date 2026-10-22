import { useSyncExternalStore } from 'react';
import { getPresentation, subscribePresentation, type Presentation } from '../data/presentation';

export function usePresentation(): Presentation {
  return useSyncExternalStore(subscribePresentation, getPresentation);
}
