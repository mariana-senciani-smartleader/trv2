import { useSyncExternalStore } from 'react';

import { getSnapshot, subscribe } from '../data/store';
import type { MassEvaluation } from '../types';

export function useMassEvaluations(): MassEvaluation[] {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function useMassEvaluation(id: string | undefined): MassEvaluation | undefined {
  return useMassEvaluations().find((e) => e.id === id);
}
