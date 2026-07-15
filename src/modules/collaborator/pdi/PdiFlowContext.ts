import { createContext } from 'react';
import type {
  PdiAction,
  SelfAssessmentAnswers,
  SelfAssessmentJustifications,
} from './data/types';

export type PdiStep = 'list' | 'kanban' | 'form' | 'feedback' | 'report' | 'consenso' | 'finished';

/** Relação do usuário com a avaliação · define o fluxo (self = autoavaliação, leader = gestor). */
export type PdiRelation = 'self' | 'leader';

export interface PdiFlowValue {
  relation: PdiRelation;
  step: PdiStep;
  goToList: () => void;
  goToKanban: () => void;
  goToForm: () => void;
  goToFeedback: () => void;
  goToReport: () => void;
  goToConsenso: () => void;
  finish: () => void;

  answers: SelfAssessmentAnswers;
  setAnswer: (indicatorId: string, value: string) => void;
  justifications: SelfAssessmentJustifications;
  setJustification: (indicatorId: string, value: string) => void;

  pdiActions: PdiAction[];
  addPdiAction: (action: PdiAction) => void;
  updatePdiAction: (action: PdiAction) => void;
  removePdiAction: (id: string) => void;

  /** Avaliação "às cegas" · esconde foto/nome do avaliado (só relevante no leader). */
  anonymized: boolean;
  toggleAnonymized: () => void;

  /** Estado compartilhado de recolhimento do painel esquerdo. */
  leftCollapsed: boolean;
  setLeftCollapsed: (collapsed: boolean) => void;
}

const noop = () => {};

export const PdiFlowContext = createContext<PdiFlowValue>({
  relation: 'self',
  step: 'list',
  goToList: noop,
  goToKanban: noop,
  goToForm: noop,
  goToFeedback: noop,
  goToReport: noop,
  goToConsenso: noop,
  finish: noop,
  answers: {},
  setAnswer: noop,
  justifications: {},
  setJustification: noop,
  pdiActions: [],
  addPdiAction: noop,
  updatePdiAction: noop,
  removePdiAction: noop,
  anonymized: false,
  toggleAnonymized: noop,
  leftCollapsed: false,
  setLeftCollapsed: noop,
});
