import { useState } from 'react';
import { Button, Icon } from '@smartleader/ui';
import { EvaluationLayout } from '../components/EvaluationLayout/EvaluationLayout';
import { ResultReport } from '../components/ResultReport/ResultReport';
import { RegistrarFeedbackModal } from '../components/modals/RegistrarFeedbackModal';
import { EVALUATOR, LEADER_METRICS, TEAM_MEMBER } from '../data/mock';
import { buildSteps } from '../steps';
import { useFlow } from '../hooks/useFlow';
import { useToast } from '../../../../hooks/useToast';
import styles from './FeedbackView.module.css';

export function FeedbackView() {
  const { relation, goToList, goToForm, goToReport, anonymized } = useFlow();
  const { show } = useToast();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  return (
    <EvaluationLayout
      person={TEAM_MEMBER}
      steps={buildSteps(relation, 'feedback')}
      onClose={goToList}
      footer={
        <>
          <Button
            variant="secondary"
            iconLeading={<Icon name="message-heart-circle" size={16} />}
            onClick={() => setFeedbackOpen(true)}
          >
            Registrar Feedback
          </Button>
          <Button variant="secondary" onClick={goToForm}>
            Voltar
          </Button>
          <Button variant="primary" onClick={goToReport}>
            Próxima Etapa
          </Button>
        </>
      }
    >
      <div className={styles.content}>
        <ResultReport
          evaluator={EVALUATOR}
          evaluated={TEAM_MEMBER}
          metrics={LEADER_METRICS}
          anonymized={anonymized}
          badgeLabel="Feedback"
          badgeColor="error"
          showActions
        />
      </div>

      <RegistrarFeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onSaved={(label) => {
          setFeedbackOpen(false);
          show({ message: `Feedback de ${label} registrado!`, variant: 'success' });
        }}
      />
    </EvaluationLayout>
  );
}
