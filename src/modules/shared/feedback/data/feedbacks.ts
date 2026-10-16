import { useSyncExternalStore } from 'react';

/** Feedbacks oferecidos · só o necessário pra mostrar o emblema sendo concedido. */

export interface Person {
  id: string;
  name: string;
  role: string;
}

export const PEOPLE: readonly Person[] = [
  { id: 'p-ana', name: 'Ana Souza', role: 'Analista de Marketing' },
  { id: 'p-bruno', name: 'Bruno Lima', role: 'Desenvolvedor' },
  { id: 'p-carla', name: 'Carla Mendes', role: 'Coordenadora Comercial' },
  { id: 'p-diego', name: 'Diego Rocha', role: 'Analista Financeiro' },
  { id: 'p-elisa', name: 'Elisa Martins', role: 'Designer de Produto' },
];

export interface GivenFeedback {
  id: string;
  personId: string;
  message: string;
  badgeId: string | null;
  date: string;
}

let feedbacks: GivenFeedback[] = [
  {
    id: 'f-1',
    personId: 'p-bruno',
    message: 'A entrega da integração saiu antes do prazo e com testes. Excelente trabalho.',
    badgeId: 'b-ninja',
    date: '2026-10-14',
  },
];
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGivenFeedbacks(): GivenFeedback[] {
  return useSyncExternalStore(subscribe, () => feedbacks);
}

let sequence = 1;

export function giveFeedback(entry: Omit<GivenFeedback, 'id' | 'date'>) {
  sequence += 1;
  const date = new Date().toISOString().slice(0, 10);
  feedbacks = [{ ...entry, id: `f-${sequence}`, date }, ...feedbacks];
  listeners.forEach((listener) => listener());
}

export function personById(id: string): Person | undefined {
  return PEOPLE.find((person) => person.id === id);
}
