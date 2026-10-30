import { useSyncExternalStore } from 'react';

/** Resposta de um campo · texto, ou as opções marcadas numa lista de várias respostas. */
export type CustomFieldAnswer = string | string[];
export type CustomFieldAnswers = Record<string, CustomFieldAnswer>;

/* Respostas do colaborador do protótipo (o mesmo do perfil) · algumas vazias
   para mostrar o Não informado. Recarregar a página volta a este seed. */
const SEED_ANSWERS: CustomFieldAnswers = {
  'cf-2': '6',
  'cf-3': 'Entrou como estagiária em 2021.\nEfetivada em 2022.',
  'cf-4': '01/07/2026',
  'cf-7': 'Sim',
  'cf-8': ['Inglês', 'Espanhol'],
};

let answers: CustomFieldAnswers = SEED_ANSWERS;
const listeners = new Set<() => void>();

export function getCustomFieldAnswers() {
  return answers;
}

/** Grava as respostas por cima das atuais · o perfil e o onboarding escrevem aqui. */
export function saveCustomFieldAnswers(next: CustomFieldAnswers) {
  answers = { ...answers, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCustomFieldAnswers() {
  return useSyncExternalStore(subscribe, getCustomFieldAnswers);
}

export function isAnswered(value: CustomFieldAnswer | undefined): boolean {
  if (Array.isArray(value)) return value.length > 0;
  return Boolean(value && value.trim() !== '');
}

/** Valor em leitura · lista de várias respostas vira "Inglês, Espanhol"; vazio volta "". */
export function formatAnswer(value: CustomFieldAnswer | undefined): string {
  if (Array.isArray(value)) return value.join(', ');
  return value?.trim() ?? '';
}
