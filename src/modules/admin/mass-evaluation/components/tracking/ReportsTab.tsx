import { Button, ContentContainer, Icon, Table, type TableColumn } from '@smartleader/ui';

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
 * Aba Relatórios da Massa · ao lado do Dashboard, como o Relatórios ao lado do
 * Overview na Formal. Substitui o botão "Ações" do dashboard da produção: cada
 * relatório vira uma linha com o seu "Gerar". A geração é assíncrona (toast).
 */
export function ReportsTab({ manager }: ReportsTabProps) {
  const toast = useToast();
  const reports = manager ? MANAGER_REPORTS : LEADER_REPORTS;

  const columns: TableColumn<Report>[] = [
    { key: 'name', header: 'Relatório', render: (row) => row.name },
    {
      key: 'generate',
      header: 'Ação',
      align: 'right',
      width: 160,
      render: (row) => (
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="download-01" size={16} />}
          aria-label={`Gerar ${row.name}`}
          onClick={() => toast.show({ message: EXPORT_TOAST })}
        >
          Gerar
        </Button>
      ),
    },
  ];

  return (
    <ContentContainer>
      <section aria-labelledby="mass-reports-title" className={styles.section}>
        <header className={styles.heading}>
          <h2 id="mass-reports-title" className={styles.title}>
            Relatórios
          </h2>
          <p className={styles.subtitle}>
            Gere os relatórios da avaliação. O arquivo fica pronto em segundo plano e você é notificado para o download.
          </p>
        </header>
        <Table size="sm" columns={columns} data={reports} rowKey="id" />
      </section>
    </ContentContainer>
  );
}
