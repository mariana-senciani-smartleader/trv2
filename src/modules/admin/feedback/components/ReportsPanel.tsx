import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, Icon } from '@smartleader/ui';
import { FEEDBACK_SETUP } from '../data/feedbacks';
import { feedbackLeafPath, feedbackReportPath, type FeedbackReportId } from '../paths';
import { isPendingSignatureReportAvailable } from '../rules';
import { PendingSignaturesReport } from './PendingSignaturesReport';
import styles from './ReportsPanel.module.css';

interface ReportEntry {
  id: string;
  title: string;
  /** Só o relatório novo tem tela no Nutshell · os outros ainda não foram migrados. */
  reportId?: FeedbackReportId;
}

/**
 * Relatórios na ordem do Smartleader atual (`ng-app` · `feedback/reports/Reports.vue`).
 * "Feedbacks pendentes de assinatura" (card 86ak7u735) entra antes de Logs de
 * Auditoria e só aparece com a assinatura de feedbacks ligada na empresa. Os
 * demais são só visuais, como os outros botões de ação do protótipo.
 */
function reportEntries(): ReportEntry[] {
  return [
    { id: 'by-emblem', title: 'Feedbacks por emblema' },
    { id: 'by-employee', title: 'Feedbacks por colaborador' },
    ...(isPendingSignatureReportAvailable(FEEDBACK_SETUP)
      ? [{ id: 'pending-signatures', title: 'Feedbacks pendentes de assinatura', reportId: 'pending-signatures' as const }]
      : []),
    { id: 'audit-logs', title: 'Logs de Auditoria' },
  ];
}

function RowContent({ report }: { report: ReportEntry }): ReactNode {
  return (
    <>
      <span className={styles.rowIcon} aria-hidden="true">
        <Icon name="target-04" variant="duo" size={16} />
      </span>
      <span className={styles.rowLabel}>{report.title}</span>
      <span className={styles.rowChevron} aria-hidden="true">
        <Icon name="chevron-right" size={20} />
      </span>
    </>
  );
}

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
      <ul className={styles.list}>
        {reportEntries().map((report) => (
          <li key={report.id}>
            {report.reportId ? (
              <Link to={feedbackReportPath(report.reportId)} className={styles.row}>
                <RowContent report={report} />
              </Link>
            ) : (
              <button type="button" className={styles.row}>
                <RowContent report={report} />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
