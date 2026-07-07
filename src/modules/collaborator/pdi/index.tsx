import { useCallback, useState } from 'react';
import { PdiFlowProvider } from './PdiFlowProvider';
import { ToastProvider } from './components/Toast/ToastProvider';
import { EvaluationListView } from './views/EvaluationListView';
import { KanbanView } from './views/KanbanView';
import { SelfEvaluationFormView } from './views/SelfEvaluationFormView';
import { ReportView } from './views/ReportView';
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
      {step === 'report' && <ReportView onConfirmFinish={handleConfirmFinish} />}
      {step === 'finished' && <ReportView readOnly />}

      {celebrating && <SuccessCelebration onDone={handleCelebrationDone} />}
    </>
  );
}

export default function PdiModule() {
  return (
    <ToastProvider>
      <PdiFlowProvider>
        <PdiRouter />
      </PdiFlowProvider>
    </ToastProvider>
  );
}
