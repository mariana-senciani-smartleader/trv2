import { createContext } from 'react';
import type {
  PdiAction,
  SelfAssessmentAnswers,
  SelfAssessmentJustifications,
} from './data/types';

export type PdiStep = 'list' | 'kanban' | 'form' | 'report' | 'finished';

export interface PdiFlowValue {
  step: PdiStep;
  goToList: () => void;
  goToKanban: () => void;
  goToForm: () => void;
  goToReport: () => void;
  finish: () => void;

  answers: SelfAssessmentAnswers;
  setAnswer: (indicatorId: string, value: string) => void;
  justifications: SelfAssessmentJustifications;
  setJustification: (indicatorId: string, value: string) => void;

  pdiActions: PdiAction[];
  addPdiAction: (action: PdiAction) => void;
}

const noop = () => {};

export const PdiFlowContext = createContext<PdiFlowValue>({
  step: 'list',
  goToList: noop,
  goToKanban: noop,
  goToForm: noop,
  goToReport: noop,
  finish: noop,
  answers: {},
  setAnswer: noop,
  justifications: {},
  setJustification: noop,
  pdiActions: [],
  addPdiAction: noop,
});
