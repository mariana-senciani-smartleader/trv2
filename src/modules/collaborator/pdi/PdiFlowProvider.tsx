import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { PdiFlowContext, type PdiFlowValue, type PdiStep } from './PdiFlowContext';
import type {
  PdiAction,
  SelfAssessmentAnswers,
  SelfAssessmentJustifications,
} from './data/types';

function scrollTop() {
  const content = document.getElementById('sl-module-content');
  content?.scrollTo({ top: 0, behavior: 'auto' });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function PdiFlowProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<PdiStep>('list');
  const [answers, setAnswers] = useState<SelfAssessmentAnswers>({});
  const [justifications, setJustifications] = useState<SelfAssessmentJustifications>({});
  const [pdiActions, setPdiActions] = useState<PdiAction[]>([]);

  const go = useCallback((next: PdiStep) => {
    setStep(next);
    scrollTop();
  }, []);

  const goToList = useCallback(() => go('list'), [go]);
  const goToKanban = useCallback(() => go('kanban'), [go]);
  const goToForm = useCallback(() => go('form'), [go]);
  const goToReport = useCallback(() => go('report'), [go]);
  const finish = useCallback(() => go('finished'), [go]);

  const setAnswer = useCallback((indicatorId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [indicatorId]: value }));
  }, []);

  const setJustification = useCallback((indicatorId: string, value: string) => {
    setJustifications((prev) => ({ ...prev, [indicatorId]: value }));
  }, []);

  const addPdiAction = useCallback((action: PdiAction) => {
    setPdiActions((prev) => [...prev, action]);
  }, []);

  const value = useMemo<PdiFlowValue>(
    () => ({
      step,
      goToList,
      goToKanban,
      goToForm,
      goToReport,
      finish,
      answers,
      setAnswer,
      justifications,
      setJustification,
      pdiActions,
      addPdiAction,
    }),
    [
      step,
      goToList,
      goToKanban,
      goToForm,
      goToReport,
      finish,
      answers,
      setAnswer,
      justifications,
      setJustification,
      pdiActions,
      addPdiAction,
    ],
  );

  return <PdiFlowContext value={value}>{children}</PdiFlowContext>;
}
