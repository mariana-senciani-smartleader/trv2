import { ReportList, type ReportListItem } from '../../../../../components/reports/ReportList';
import { useToast } from '../../../../../hooks/useToast';
import styles from './ReportsTab.module.css';

const EXPORT_TOAST = 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.';

interface Report {
  id: string;
  name: string;
}

/* Os relatórios que a produção oferece no menu "Ações" do dashboard
   (`BulkEvaluationDashboardTab`) · o líder recebe o Consolidado no lugar do Completo. */
const MANAGER_REPORTS: Report[] = [
  { id: 'complete', name: 'Relatório Completo' },
  { id: 'simplified', name: 'Relatório Simplificado' },
  { id: 'signatures-individual', name: 'Relatório de Assinaturas Individuais' },
  { id: 'signatures-consolidated', name: 'Relatório de Assinaturas Consolidado' },
];

const LEADER_REPORTS: Report[] = [
  { id: 'simplified', name: 'Relatório Simplificado' },
  { id: 'consolidated', name: 'Relatório Consolidado' },
  { id: 'signatures-individual', name: 'Relatório de Assinaturas Individuais' },
  { id: 'signatures-consolidated', name: 'Relatório de Assinaturas Consolidado' },
];

interface ReportsTabProps {
  manager: boolean;
}

/**
 * Sub-aba Resultados > Relatórios da Massa · no modelo das listas de relatórios
 * do Nutshell (`ReportList`, o mesmo da Universidade e do Feedback): título com
 * divisor e uma linha por relatório. Os da Massa não têm tela, então a linha
 * gera o arquivo direto (assíncrono, aviso de notificação) no lugar do botão
 * "Ações" do dashboard da produção.
 */
export function ReportsTab({ manager }: ReportsTabProps) {
  const toast = useToast();
  const reports = manager ? MANAGER_REPORTS : LEADER_REPORTS;

  const items: ReportListItem[] = reports.map((report) => ({
    id: report.id,
    title: report.name,
    icon: 'target-04',
    onSelect: () => toast.show({ message: EXPORT_TOAST }),
  }));

  return (
    <section aria-labelledby="mass-reports-title">
      <h2 id="mass-reports-title" className={styles.title}>
        Relatórios
      </h2>
      <ReportList items={items} size="md" className={styles.list} />
    </section>
  );
}
