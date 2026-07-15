import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { PdiFlowContext, type PdiFlowValue, type PdiRelation, type PdiStep } from './PdiFlowContext';
import type {
  PdiAction,
  SelfAssessmentAnswers,
  SelfAssessmentJustifications,
} from './data/types';

const COLLAPSE_STORAGE_KEY = 'pdi-panel-collapsed';

function readStoredCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function scrollTop() {
  const content = document.getElementById('sl-module-content');
  content?.scrollTo({ top: 0, behavior: 'auto' });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function PdiFlowProvider({
  relation = 'self',
  children,
}: {
  relation?: PdiRelation;
  children: ReactNode;
}) {
  const [step, setStep] = useState<PdiStep>('list');
  const [answers, setAnswers] = useState<SelfAssessmentAnswers>({});
  const [justifications, setJustifications] = useState<SelfAssessmentJustifications>({});
  const [pdiActions, setPdiActions] = useState<PdiAction[]>([]);
  const [anonymized, setAnonymized] = useState(false);
  const [leftCollapsed, setLeftCollapsedState] = useState(readStoredCollapsed);

  const go = useCallback((next: PdiStep) => {
    setStep(next);
    scrollTop();
  }, []);

  const goToList = useCallback(() => go('list'), [go]);
  const goToKanban = useCallback(() => go('kanban'), [go]);
  const goToForm = useCallback(() => go('form'), [go]);
  const goToFeedback = useCallback(() => go('feedback'), [go]);
  const goToReport = useCallback(() => go('report'), [go]);
  const goToConsenso = useCallback(() => go('consenso'), [go]);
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

  const updatePdiAction = useCallback((action: PdiAction) => {
    setPdiActions((prev) => prev.map((a) => (a.id === action.id ? action : a)));
  }, []);

  const removePdiAction = useCallback((id: string) => {
    setPdiActions((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const toggleAnonymized = useCallback(() => setAnonymized((prev) => !prev), []);

  const setLeftCollapsed = useCallback((collapsed: boolean) => {
    setLeftCollapsedState(collapsed);
    try {
      localStorage.setItem(COLLAPSE_STORAGE_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<PdiFlowValue>(
    () => ({
      relation,
      step,
      goToList,
      goToKanban,
      goToForm,
      goToFeedback,
      goToReport,
      goToConsenso,
      finish,
      answers,
      setAnswer,
      justifications,
      setJustification,
      pdiActions,
      addPdiAction,
      updatePdiAction,
      removePdiAction,
      anonymized,
      toggleAnonymized,
      leftCollapsed,
      setLeftCollapsed,
    }),
    [
      relation,
      step,
      goToList,
      goToKanban,
      goToForm,
      goToFeedback,
      goToReport,
      goToConsenso,
      finish,
      answers,
      setAnswer,
      justifications,
      setJustification,
      pdiActions,
      addPdiAction,
      updatePdiAction,
      removePdiAction,
      anonymized,
      toggleAnonymized,
      leftCollapsed,
      setLeftCollapsed,
    ],
  );

  return <PdiFlowContext value={value}>{children}</PdiFlowContext>;
}
