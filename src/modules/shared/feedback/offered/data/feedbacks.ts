import { useSyncExternalStore } from 'react';
import { EMPLOYEES } from '../../signatures/data/feedbacks';
import type { Employee, FeedbackKind } from '../../signatures/types';

/**
 * Feedbacks oferecidos · réplica da linha do tempo de Feedback > Feedbacks >
 * Oferecidos do Smartleader atual. Store de módulo, como os emblemas. As pessoas
 * são o `EMPLOYEES` do mock de assinaturas, o mesmo do resto do módulo.
 */

/** Tipos de Oferecidos · os dois do legado que a linha do tempo mostra (`special` fica fora). */
export type FeedbackType = Extract<FeedbackKind, 'favorable' | 'improvement'>;

export const FEEDBACK_TYPES: readonly FeedbackType[] = ['favorable', 'improvement'];

export const FEEDBACK_TYPE_LABELS: Record<FeedbackType, string> = {
  favorable: 'Feedback Positivo',
  improvement: 'Feedback de Melhoria',
};

/** Campos de texto do feedback, na ordem em que a produção exibe. */
export type FeedbackFieldKey = 'guidance' | 'behavior' | 'impact';

export const FEEDBACK_FIELD_LABELS: Record<FeedbackFieldKey, string> = {
  guidance: 'Orientação para melhoria',
  behavior: 'Comportamento observado',
  impact: 'Impacto',
};

/** Campos de cada tipo · Orientação para melhoria só existe no de Melhoria. */
export const FEEDBACK_TYPE_FIELDS: Record<FeedbackType, readonly FeedbackFieldKey[]> = {
  improvement: ['guidance', 'behavior', 'impact'],
  favorable: ['behavior', 'impact'],
};

export interface FeedbackVisibility {
  collaborator: boolean;
  leader: boolean;
}

export interface FeedbackComment {
  id: string;
  text: string;
  date: string;
}

export interface GivenFeedback {
  id: string;
  type: FeedbackType;
  personId: string;
  /** Só os campos preenchidos · campo vazio não aparece no card. */
  fields: Partial<Record<FeedbackFieldKey, string>>;
  badgeId: string | null;
  /** Pontuação do evento · aparece como "Impacto do evento" quando existe. */
  eventImpact?: number;
  visibleTo: FeedbackVisibility;
  comments: FeedbackComment[];
  date: string;
}

let feedbacks: GivenFeedback[] = [
  {
    id: 'f-3',
    type: 'improvement',
    personId: 'e09',
    fields: {
      guidance: 'Antes de abrir a revisão, rode os testes de integração localmente.',
      impact: 'Duas entregas voltaram da homologação nesta semana.',
    },
    badgeId: null,
    eventImpact: -3,
    visibleTo: { collaborator: true, leader: false },
    comments: [],
    date: '2026-07-14',
  },
  {
    id: 'f-2',
    type: 'improvement',
    personId: 'e09',
    fields: {
      guidance: 'Compartilhe o andamento no canal do time ao fim de cada dia.',
      behavior: 'O status da integração só apareceu na reunião de sexta.',
      impact: 'O time de produto replanejou a sprint sem a informação atualizada.',
    },
    badgeId: 'b-ninja',
    visibleTo: { collaborator: false, leader: false },
    comments: [],
    date: '2026-06-24',
  },
  {
    id: 'f-1',
    type: 'favorable',
    personId: 'e02',
    fields: {
      behavior: 'Conduziu a negociação com o cliente com clareza e preparo.',
      impact: 'Fechamos a renovação com ampliação de escopo.',
    },
    badgeId: 'b-looking-after-people',
    visibleTo: { collaborator: true, leader: true },
    comments: [],
    date: '2026-06-10',
  },
];
const listeners = new Set<() => void>();

function emit(next: GivenFeedback[]) {
  feedbacks = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGivenFeedbacks(): GivenFeedback[] {
  return useSyncExternalStore(subscribe, () => feedbacks);
}

const today = () => new Date().toISOString().slice(0, 10);

let sequence = 3;

export function giveFeedback(entry: Omit<GivenFeedback, 'id' | 'date' | 'comments'>) {
  sequence += 1;
  emit([{ ...entry, id: `f-${sequence}`, comments: [], date: today() }, ...feedbacks]);
}

export function setFeedbackVisibility(id: string, visibleTo: FeedbackVisibility) {
  emit(feedbacks.map((item) => (item.id === id ? { ...item, visibleTo } : item)));
}

let commentSequence = 0;

export function addFeedbackComment(id: string, text: string) {
  commentSequence += 1;
  const comment: FeedbackComment = { id: `c-${commentSequence}`, text, date: today() };
  emit(feedbacks.map((item) => (item.id === id ? { ...item, comments: [...item.comments, comment] } : item)));
}

export function personById(id: string): Employee | undefined {
  return EMPLOYEES.find((person) => person.id === id);
}

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/** "14 Jul 2026", como a produção escreve a data do feedback. */
export function formatFeedbackDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
