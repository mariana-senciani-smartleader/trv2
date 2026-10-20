import { useNavigate } from 'react-router';
import { Button, Icon } from '@smartleader/ui';
import { ReportList, type ReportListItem } from '../../../../components/reports/ReportList';
import { feedbackLeafPath, feedbackReportPath, type FeedbackReportId } from '../paths';
import { PendingSignaturesReport } from './PendingSignaturesReport';
import styles from './ReportsPanel.module.css';

/**
 * Relatórios na ordem do Smartleader atual (`ng-app` · `feedback/reports/Reports.vue`).
 * "Feedbacks pendentes de assinatura" (card 86ak7u735) entra antes de Logs de
 * Auditoria. Os demais ainda não foram migrados e aparecem como "Em breve".
 */
const REPORTS: ReportListItem[] = [
  { id: 'by-emblem', title: 'Feedbacks por emblema', icon: 'target-04' },
  { id: 'by-employee', title: 'Feedbacks por colaborador', icon: 'target-04' },
  {
    id: 'pending-signatures',
    title: 'Feedbacks pendentes de assinatura',
    icon: 'target-04',
    to: feedbackReportPath('pending-signatures'),
  },
  { id: 'audit-logs', title: 'Logs de Auditoria', icon: 'target-04' },
];

/**
 * Aba Relatórios · a lista ou o relatório aberto. Como no Smartleader atual, o
 * relatório abre DENTRO da aba, no lugar da lista, com "Voltar" · e não numa
 * página própria.
 */
export function ReportsPanel({ reportId }: { reportId?: FeedbackReportId }) {
  const navigate = useNavigate();

  if (reportId) {
    return (
      <div className={styles.report}>
        <div className={styles.back}>
          <Button
            variant="link-gray"
            size="sm"
            underline="hover"
            iconLeading={<Icon name="arrow-left" size={16} />}
            onClick={() => navigate(feedbackLeafPath('fb-relatorios'))}
          >
            Voltar
          </Button>
        </div>
        {reportId === 'pending-signatures' && <PendingSignaturesReport />}
      </div>
    );
  }

  return (
    <section aria-labelledby="feedback-reports-title">
      <h2 id="feedback-reports-title" className={styles.title}>
        Relatórios
      </h2>
      <ReportList items={REPORTS} size="md" className={styles.list} />
    </section>
  );
}
