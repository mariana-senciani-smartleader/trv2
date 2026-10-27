import { useSyncExternalStore } from 'react';
import { SEED_FIELDS } from './seed';
import type { CustomField } from './types';

/* Campos personalizados da conta · estado em memória compartilhado entre o
   Setup (onde o admin configura) e o onboarding (onde o colaborador preenche).
   Recarregar a página volta ao seed. */

let fields: CustomField[] = SEED_FIELDS;
const listeners = new Set<() => void>();

export function getCustomFields(): CustomField[] {
  return fields;
}

export function setCustomFields(next: CustomField[] | ((current: CustomField[]) => CustomField[])) {
  fields = typeof next === 'function' ? next(fields) : next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCustomFields(): CustomField[] {
  return useSyncExternalStore(subscribe, getCustomFields);
}
