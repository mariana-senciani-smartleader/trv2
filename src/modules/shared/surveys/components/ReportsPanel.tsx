import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, Icon, type IconName } from '@smartleader/ui';
import { surveyReportPath, surveyResultsPath, type ReportId } from '../paths';
import { NpsCommentsReport } from './NpsCommentsReport';
import styles from './ReportsPanel.module.css';

interface ReportEntry {
  id: string;
  title: string;
  icon: IconName;
  /** Só o relatório novo tem tela no Nutshell · os outros ainda não foram migrados. */
  reportId?: ReportId;
}

/**
 * "Resultados com comentários" (card 86ajjk90g) entra no TOPO da lista. Os demais
 * são os relatórios que o produto já tem, na ordem do Smartleader atual · aqui são
 * só visuais, como os outros botões de ação do protótipo.
 */
const REPORTS: ReportEntry[] = [
  {
    id: 'enps-comments',
    title: 'Resultados com comentários',
    icon: 'message-text-square-02',
    reportId: 'enps-comments',
  },
  { id: 'by-area', title: 'Resultado de eNPS por Área', icon: 'bar-chart-square-02' },
  { id: 'by-unit', title: 'Resultado de eNPS por Unidade', icon: 'bar-chart-square-02' },
  { id: 'by-board', title: 'Resultado de eNPS por Diretoria', icon: 'bar-chart-square-02' },
  { id: 'by-region', title: 'Resultado de eNPS por Regional', icon: 'bar-chart-square-02' },
  { id: 'by-leader', title: 'Resultado de eNPS por Líder', icon: 'bar-chart-square-02' },
  { id: 'comparison', title: 'Relatório de comparação', icon: 'target-04' },
];

function RowContent({ report }: { report: ReportEntry }): ReactNode {
  return (
    <>
      <span className={styles.rowIcon} aria-hidden="true">
        <Icon name={report.icon} variant="duo" size={16} />
      </span>
      <span className={styles.rowLabel}>{report.title}</span>
      <span className={styles.rowIcon} aria-hidden="true">
        <Icon name="chevron-right" size={20} />
      </span>
    </>
  );
}

/**
 * Painel da aba Relatórios · cabeçalho fixo (ícone, título, Filtro Smart) e, abaixo,
 * a lista ou o relatório aberto. Como no Smartleader atual, o relatório abre DENTRO
 * do painel, com "Voltar" pra lista, e não numa página própria.
 */
export function ReportsPanel({ surveyId, reportId }: { surveyId: string; reportId?: ReportId }) {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="survey-reports-title">
      <div className={styles.header}>
        <span className={styles.featuredIcon} aria-hidden="true">
          <Icon name="presentation-chart-01" variant="duo" size={20} />
        </span>
        <h2 id="survey-reports-title" className={styles.title}>
          Relatórios
        </h2>
        <div className={styles.headerActions}>
          <Button variant="secondary" size="sm" iconLeading={<Icon name="filter-lines" size={20} />}>
            Filtro Smart
          </Button>
        </div>
      </div>

      {reportId ? (
        <div className={styles.report}>
          <div className={styles.back}>
            <Button
              variant="link-gray"
              size="sm"
              underline="hover"
              iconLeading={<Icon name="arrow-left" size={16} />}
              onClick={() => navigate(surveyResultsPath(surveyId, 'reports'))}
            >
              Voltar
            </Button>
          </div>
          {reportId === 'enps-comments' && <NpsCommentsReport surveyId={surveyId} />}
        </div>
      ) : (
        <ul className={styles.list}>
          {REPORTS.map((report) => (
            <li key={report.id}>
              {report.reportId ? (
                <Link to={surveyReportPath(surveyId, report.reportId)} className={styles.row}>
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
      )}
    </section>
  );
}
