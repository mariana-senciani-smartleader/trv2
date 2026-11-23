import { Button, Sheet } from '@smartleader/ui';
import { useDevMode } from '../../../../../hooks/useDevMode';
import { EVALUATOR, JULIA, LEADER_METRICS, METRICS, TEAM_MEMBER } from '../../data/mock';
import type { PdiRelation } from '../../PdiFlowContext';
import { useToast } from '../../../../../hooks/useToast';
import { ResultReport } from '../ResultReport/ResultReport';
import styles from './ReportDrawer.module.css';

export interface ReportDrawerProps {
  open: boolean;
  onClose: () => void;
  relation: PdiRelation;
  anonymized?: boolean;
}

export function ReportDrawer({ open, onClose, relation, anonymized = false }: ReportDrawerProps) {
  const { siaEnabled } = useDevMode();
  const { show } = useToast();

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
    <Sheet
      open={open}
      onClose={onClose}
      side="right"
      size="lg"
      title="Relatório da avaliação"
      actions={
        <Button variant="secondary" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className={styles.body}>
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
    </Sheet>
  );
}
