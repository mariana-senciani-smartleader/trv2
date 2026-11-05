import { useSyncExternalStore } from 'react';
import { orderFields } from './order';
import { SEED_FIELDS } from './seed';
import type { CustomField } from './types';

/* Campos personalizados da conta · estado em memória compartilhado entre o
   Setup (onde o admin configura), o perfil e o onboarding (onde o colaborador
   preenche). Recarregar a página volta ao seed.
   A lista é guardada já na ordem canônica (`orderFields`), e não na ordem de
   criação: assim as três telas mostram a mesma coisa sem cada uma ordenar por
   conta própria. Ordenar na leitura não serve · o `useSyncExternalStore` exige
   que o snapshot mantenha a referência entre renders. */

let fields: CustomField[] = orderFields(SEED_FIELDS);
const listeners = new Set<() => void>();

export function getCustomFields(): CustomField[] {
  return fields;
}

export function setCustomFields(next: CustomField[] | ((current: CustomField[]) => CustomField[])) {
  fields = orderFields(typeof next === 'function' ? next(fields) : next);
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
