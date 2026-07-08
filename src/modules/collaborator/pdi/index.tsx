import { useCallback, useState } from 'react';
import { PdiFlowProvider } from './PdiFlowProvider';
import type { PdiRelation } from './PdiFlowContext';
import { ToastProvider } from './components/Toast/ToastProvider';
import { EvaluationListView } from './views/EvaluationListView';
import { KanbanView } from './views/KanbanView';
import { SelfEvaluationFormView } from './views/SelfEvaluationFormView';
import { FeedbackView } from './views/FeedbackView';
import { ReportView } from './views/ReportView';
import { ConsensoView } from './views/ConsensoView';
import { SuccessCelebration } from './components/modals/SuccessCelebration';
import { useFlow } from './hooks/useFlow';

function PdiRouter() {
  const { step, finish } = useFlow();
  const [celebrating, setCelebrating] = useState(false);

  const handleConfirmFinish = useCallback(() => {
    setCelebrating(true);
  }, []);

  const handleCelebrationDone = useCallback(() => {
    setCelebrating(false);
    finish();
  }, [finish]);

  return (
    <>
      {step === 'list' && <EvaluationListView />}
      {step === 'kanban' && <KanbanView />}
      {step === 'form' && <SelfEvaluationFormView />}
      {step === 'feedback' && <FeedbackView />}
      {step === 'report' && <ReportView onConfirmFinish={handleConfirmFinish} />}
      {step === 'consenso' && <ConsensoView onConfirmFinish={handleConfirmFinish} />}
      {step === 'finished' && <ReportView readOnly />}

      {celebrating && <SuccessCelebration onDone={handleCelebrationDone} />}
    </>
  );
}

export interface PdiModuleProps {
  relation?: PdiRelation;
}

export default function PdiModule({ relation = 'self' }: PdiModuleProps) {
  return (
    <ToastProvider>
      <PdiFlowProvider relation={relation}>
        <PdiRouter />
      </PdiFlowProvider>
    </ToastProvider>
  );
}
