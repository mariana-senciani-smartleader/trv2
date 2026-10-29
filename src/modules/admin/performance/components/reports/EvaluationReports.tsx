import { Link, Navigate, useSearchParams } from 'react-router';
import { EmptyState, FeaturedIcon, Icon, type FeaturedIconVariant, type IconName } from '@smartleader/ui';
import { ToastProvider } from '../../../../../components/Toast/ToastProvider';
import { REPORT_COMPETENCIES, REPORT_EVALUATIONS, REPORT_PEOPLE, REPORT_SIGNATURES } from '../../data/reports';
import { VIEWER_IDS } from '../../data/dashboard';
import { evaluationReportPath, evaluationResultsPath } from '../../paths';
import type { DashboardProfile } from '../../rules/dashboard-visibility';
import { REPORT_ACCESS, inLeaderScope, reportsFor, showsAccessTag, type ReportId } from '../../rules/reports';
import { AuditReport } from './AuditReport';
import { EvaluationsReport } from './EvaluationsReport';
import { AccessTag } from './ReportShell';
import { CompetencyResultsReport, GroupingResultsReport, SignaturesReport } from './ResultsReports';
import styles from './EvaluationReports.module.css';

interface CatalogEntry {
  title: string;
  description: string;
  contents: string;
  icon: IconName;
  /** Na produção: brand, purple, success, warning, blue-light e gray · o FeaturedIcon do DS só tem brand, success, warning e default. */
  tone: FeaturedIconVariant;
}

/* Catálogo da sub-aba Relatórios da produção (`ReportsCatalog.vue`), na ordem e com o texto de lá. */
const CATALOG: Record<ReportId, CatalogEntry> = {
  evaluations: {
    title: 'Relatório de avaliações',
    description:
      'A base nominal do ciclo: cada avaliação com avaliado, avaliador, etapa e notas. No Exportar você escolhe entre resumido (com dados cadastrais opcionais em Configurar colunas) ou completo por competência.',
    contents: 'avaliado, avaliador, relação, etapa, situação, nota, percentual, escala e assinatura.',
    icon: 'file-06',
    tone: 'brand',
  },
  progress: {
    title: 'Progresso por etapa',
    description: 'Onde cada avaliação está no workflow, com as linhas organizadas do jeito que você precisa.',
    contents: 'avaliado, avaliador, líderes, etapa atual, status, datas e nota.',
    icon: 'bar-chart-07',
    tone: 'brand',
  },
  'grouping-results': {
    title: 'Resultados por agrupamento',
    description: 'Nota média, percentual e engajamento consolidados por recorte organizacional.',
    contents: 'nome do grupo, nota média, percentual, escala e engajamento.',
    icon: 'pie-chart-03',
    tone: 'success',
  },
  competencies: {
    title: 'Resultados por competência',
    description: 'Resultado de cada competência no ciclo, da mais crítica para a melhor.',
    contents: 'competência, nota média, percentual, escala, distribuição pela escala e comportamentos.',
    icon: 'target-04',
    tone: 'warning',
  },
  signatures: {
    title: 'Relatório de assinaturas',
    description: 'Quem já assinou a avaliação, com os dados de assinante e avaliado.',
    contents: 'avaliação, assinante e seu líder, avaliado e seu líder, data da assinatura.',
    icon: 'pen-tool-02',
    tone: 'brand',
  },
  audit: {
    title: 'Auditoria',
    description:
      'Os rastros do ciclo: transições de etapa, mudanças de configuração e de participantes. Escolha o tipo dentro do relatório.',
    contents:
      'etapas (quem moveu, quando e por qual origem), configuração (campo a campo) e participantes (inclusões, remoções e transferências).',
    icon: 'clock-rewind',
    tone: 'default',
  },
};

interface EvaluationReportsProps {
  evaluationId: string;
  viewer: DashboardProfile;
  /** Relatório aberto (`…/results/reports/{relatório}`) · sem ele, o catálogo. */
  reportId?: ReportId;
}

/**
 * Resultados > Relatórios da Avaliação Formal (`ReportsCatalog.vue`) · o
 * catálogo de relatórios do perfil e, com um relatório na URL, a página dele
 * (tabela, filtros no topo e Exportar). O relatório tem URL própria porque o
 * roteamento do Nutshell vem da URL; na produção ele troca no mesmo lugar.
 */
export function EvaluationReports({ evaluationId, viewer, reportId }: EvaluationReportsProps) {
  /* Mock: o ciclo libera competências para o líder (`leader_can_see_competencies`). */
  const available = reportsFor({ viewer, leaderCanSeeCompetencies: true });
  const showAccessTag = showsAccessTag(viewer);
  /* Catálogo e relatórios mantêm o "Visualizar como" (`?view`) da página. */
  const [searchParams] = useSearchParams();
  const search = searchParams.toString();
  const backTo = { pathname: evaluationResultsPath(evaluationId, 'reports'), search };

  /* Relatório fora do catálogo do perfil volta para o catálogo, mantendo o "Visualizar como". */
  if (reportId && !available.includes(reportId)) {
    return <Navigate to={backTo} replace />;
  }

  if (reportId) {
    /* O líder vê as avaliações da própria hierarquia (as que fez e as dos liderados). */
    const rows =
      viewer === 'leader'
        ? REPORT_EVALUATIONS.filter(
            (row) =>
              row.evaluator.id === VIEWER_IDS.leader || inLeaderScope(row.evaluated, VIEWER_IDS.leader, REPORT_PEOPLE),
          )
        : REPORT_EVALUATIONS;
    const common = { backTo, showAccessTag };
    return (
      <ToastProvider>
        {(reportId === 'evaluations' || reportId === 'progress') && (
          <EvaluationsReport key={reportId} mode={reportId} rows={rows} isAdmin={viewer === 'admin'} {...common} />
        )}
        {reportId === 'grouping-results' && <GroupingResultsReport rows={rows} {...common} />}
        {reportId === 'competencies' && <CompetencyResultsReport competencies={REPORT_COMPETENCIES} {...common} />}
        {reportId === 'signatures' && (
          <SignaturesReport
            signatures={REPORT_SIGNATURES.filter((row) =>
              rows.some((evaluation) => evaluation.evaluated.id === row.evaluated.id),
            )}
            {...common}
          />
        )}
        {reportId === 'audit' && <AuditReport {...common} />}
      </ToastProvider>
    );
  }

  return (
    <section aria-labelledby="evaluation-reports-title" className={styles.section}>
      <header className={styles.heading}>
        <h2 id="evaluation-reports-title" className={styles.title}>
          Relatórios
        </h2>
        <p className={styles.subtitle}>
          Relatórios do ciclo de avaliação, com opções de geração e download em Excel. Os filtros aplicados no Overview
          são considerados.
        </p>
      </header>

      {available.length === 0 ? (
        <EmptyState
          icon={<Icon name="file-06" size={24} />}
          title="Nenhum relatório disponível"
          subtitle="Este perfil não tem acesso aos relatórios do ciclo."
        />
      ) : (
        <ul className={styles.list}>
          {available.map((id) => {
            const report = CATALOG[id];
            return (
              <li key={id}>
                <Link to={{ pathname: evaluationReportPath(evaluationId, id), search }} className={styles.card}>
                  <FeaturedIcon shape="circle" variant={report.tone}>
                    <Icon name={report.icon} size={20} />
                  </FeaturedIcon>
                  <span className={styles.body}>
                    <span className={styles.cardTitle}>{report.title}</span>
                    <span className={styles.description}>{report.description}</span>
                    <span className={styles.contents}>Contém: {report.contents}</span>
                    {showAccessTag && <AccessTag audience={REPORT_ACCESS[id]} />}
                  </span>
                  <span className={styles.chevron} aria-hidden="true">
                    <Icon name="chevron-right" size={20} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
