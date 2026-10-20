import type { ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Button, EmptyState, Icon } from '@smartleader/ui';
import { ReportList, type ReportListItem } from '../../../../components/reports/ReportList';
import { useProfile } from '../../../../hooks/useProfile';
import { feedbackLeafPath, feedbackReportPath } from '../paths';
import { PendingSignaturesReport } from '../signatures/components/PendingSignaturesReport';
import { reportsForProfile, type FeedbackReportId } from './catalog';
import styles from './ReportsPanel.module.css';

/**
 * Relatórios com tela no Nutshell · cada assunto do módulo encaixa o seu aqui.
 * Os outros do catálogo aparecem na lista como "Em breve".
 */
const REPORT_SCREENS: Partial<Record<FeedbackReportId, () => ReactNode>> = {
  'pending-signatures': () => <PendingSignaturesReport />,
};

/**
 * Aba Relatórios · a lista ou o relatório aberto (`reports/:reportId`). Como no
 * Smartleader atual, o relatório abre DENTRO da aba, no lugar da lista, com
 * "Voltar" · e não numa página própria. A lista é a do perfil (`catalog.ts`).
 */
export function ReportsPanel() {
  const navigate = useNavigate();
  const { reportId } = useParams();
  const { currentProfile } = useProfile();
  const reports = reportsForProfile(currentProfile);

  if (reportId !== undefined) {
    const report = reports.find((item) => item.id === reportId);
    const screen = report ? REPORT_SCREENS[report.id] : undefined;
    /* Relatório que não existe, sem tela ou de outro perfil volta pra lista. */
    if (!screen) return <Navigate to={feedbackLeafPath('fb-relatorios')} replace />;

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
        {screen()}
      </div>
    );
  }

  const items: ReportListItem[] = reports.map((report) => ({
    id: report.id,
    title: report.title,
    icon: report.icon,
    to: REPORT_SCREENS[report.id] ? feedbackReportPath(report.id) : undefined,
  }));

  return (
    <section aria-labelledby="feedback-reports-title">
      <h2 id="feedback-reports-title" className={styles.title}>
        Relatórios
      </h2>
      {items.length > 0 ? (
        <ReportList items={items} size="md" className={styles.list} />
      ) : (
        <EmptyState
          icon={<Icon name="file-02" size={24} />}
          title="Nenhum relatório disponível"
          subtitle="Os relatórios deste perfil ainda não estão no Nutshell."
        />
      )}
    </section>
  );
}
