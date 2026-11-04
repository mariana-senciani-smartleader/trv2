import { useCallback, useState } from 'react';
import { PdiFlowProvider } from './PdiFlowProvider';
import type { PdiRelation } from './PdiFlowContext';
import { ToastProvider } from '../../../components/Toast/ToastProvider';
import { EvaluationListView } from './views/EvaluationListView';
import { KanbanView } from './views/KanbanView';
import { SelfEvaluationFormView } from './views/SelfEvaluationFormView';
import { FeedbackView } from './views/FeedbackView';
import { PdiView } from './views/PdiView';
import { ReportView } from './views/ReportView';
import { ConsensoView } from './views/ConsensoView';
import { ResultsLoading } from './components/modals/ResultsLoading';
import { useFlow } from './hooks/useFlow';

function PdiRouter() {
  const { step, finish } = useFlow();
  const [loadingResults, setLoadingResults] = useState(false);

  const handleConfirmFinish = useCallback(() => {
    setLoadingResults(true);
  }, []);

  const handleResultsReady = useCallback(() => {
    setLoadingResults(false);
    finish();
  }, [finish]);

  return (
    <>
      {step === 'list' && <EvaluationListView />}
      {step === 'kanban' && <KanbanView />}
      {step === 'form' && <SelfEvaluationFormView />}
      {step === 'feedback' && <FeedbackView />}
      {step === 'report' && <PdiView onConfirmFinish={handleConfirmFinish} />}
      {step === 'consenso' && <ConsensoView onConfirmFinish={handleConfirmFinish} />}
      {step === 'finished' && <ReportView readOnly />}

      {loadingResults && <ResultsLoading onDone={handleResultsReady} />}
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
