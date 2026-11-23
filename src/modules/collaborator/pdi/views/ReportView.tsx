import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { ResultReport } from '../components/ResultReport/ResultReport';
import { EVALUATOR, JULIA, LEADER_METRICS, METRICS, TEAM_MEMBER } from '../data/mock';
import { buildSteps } from '../steps';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../../../../hooks/useToast';
import { useDevMode } from '../../../../hooks/useDevMode';
import styles from './ReportView.module.css';

export interface ReportViewProps {
  /** Mantido por compat · o relatório sempre é o read-only finalizado. */
  readOnly?: boolean;
  onConfirmFinish?: () => void;
}

/** Relatório final read-only · exibido na etapa "Finalizadas" (self e líder). */
export function ReportView(_props: ReportViewProps) {
  void _props;
  const { relation, goToList, anonymized } = useFlow();
  const { show } = useToast();
  const { siaEnabled } = useDevMode();

  const isLeader = relation === 'leader';
  const evaluated = isLeader ? TEAM_MEMBER : JULIA;
  const evaluator = isLeader ? EVALUATOR : JULIA;
  const metrics = isLeader ? LEADER_METRICS : METRICS;

  function handlePrint() {
    show({ message: 'Preparando impressão do relatório...', variant: 'info' });
  }

  function handleGenerateAnalysis() {
    show({ message: 'A SIA está gerando a análise do relatório...', variant: 'info' });
  }

  return (
    <EvaluationLayout person={evaluated} steps={buildSteps(relation, 'finished')} onClose={goToList}>
      <div className={styles.single}>
        <ResultReport
          evaluator={evaluator}
          evaluated={evaluated}
          metrics={metrics}
          anonymized={anonymized}
          badgeLabel="Finalizada"
          badgeColor="success"
          showActions
          onPrint={handlePrint}
          onGenerateAnalysis={siaEnabled ? handleGenerateAnalysis : undefined}
        />
      </div>
    </EvaluationLayout>
  );
}
