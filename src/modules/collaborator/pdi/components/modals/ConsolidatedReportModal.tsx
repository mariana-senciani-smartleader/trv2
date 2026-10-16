import { Modal } from '@smartleader/ui';
import { ResultReport } from '../ResultReport/ResultReport';
import { EVALUATOR, LEADER_METRICS, TEAM_MEMBER } from '../../data/mock';

export interface ConsolidatedReportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConsolidatedReportModal({ open, onClose }: ConsolidatedReportModalProps) {
  return (
    <Modal open={open} onClose={onClose} maxWidth={880} closeButton divider={false} title="Relatório consolidado">
      <ResultReport
        evaluator={EVALUATOR}
        evaluated={TEAM_MEMBER}
        metrics={LEADER_METRICS}
        badgeLabel="Consolidado"
        badgeColor="success"
      />
    </Modal>
  );
}
