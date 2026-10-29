import {
  Badge,
  EmptyState,
  FeaturedIcon,
  Icon,
  type BadgeColor,
  type FeaturedIconVariant,
  type IconName,
} from '@smartleader/ui';
import type { DashboardProfile } from '../../rules/dashboard-visibility';
import styles from './EvaluationReports.module.css';

type ReportAudience = 'adminMaster' | 'adminCommon' | 'leader';

const AUDIENCE_LABELS: Record<ReportAudience, string> = {
  adminMaster: 'Admin Master',
  adminCommon: 'Admin Comum',
  leader: 'Líder',
};

const AUDIENCE_COLORS: Record<ReportAudience, BadgeColor> = {
  adminMaster: 'purple',
  adminCommon: 'blue',
  leader: 'gray',
};

interface EvaluationReport {
  id: string;
  title: string;
  description: string;
  contents: string;
  icon: IconName;
  tone: FeaturedIconVariant;
  audience: readonly ReportAudience[];
}

/* Catálogo da sub-aba Relatórios da produção (Formal), na ordem e com o texto de lá. */
const REPORTS: readonly EvaluationReport[] = [
  {
    id: 'evaluations',
    title: 'Relatório de avaliações',
    description:
      'A base nominal do ciclo: cada avaliação com avaliado, avaliador, etapa e notas. No Exportar você escolhe entre resumido (com dados cadastrais opcionais em Configurar colunas) ou completo por competência.',
    contents: 'avaliado, avaliador, relação, etapa, situação, nota, percentual, escala e assinatura.',
    icon: 'file-06',
    tone: 'brand',
    audience: ['adminMaster', 'adminCommon', 'leader'],
  },
  {
    id: 'step-progress',
    title: 'Progresso por etapa',
    description: 'Onde cada avaliação está no workflow, com as linhas organizadas do jeito que você precisa.',
    contents: 'avaliado, avaliador, líderes, etapa atual, status, datas e nota.',
    icon: 'bar-chart-07',
    tone: 'brand',
    audience: ['adminMaster', 'adminCommon', 'leader'],
  },
  {
    id: 'group-results',
    title: 'Resultados por agrupamento',
    description: 'Nota média, percentual e engajamento consolidados por recorte organizacional.',
    contents: 'nome do grupo, nota média, percentual, escala e engajamento.',
    icon: 'pie-chart-03',
    tone: 'success',
    audience: ['adminMaster', 'adminCommon'],
  },
  {
    id: 'competence-results',
    title: 'Resultados por competência',
    description: 'Resultado de cada competência no ciclo, da mais crítica para a melhor.',
    contents: 'competência, nota média, percentual, escala, distribuição pela escala e comportamentos.',
    icon: 'target-04',
    tone: 'warning',
    audience: ['adminMaster', 'adminCommon', 'leader'],
  },
  {
    id: 'signatures',
    title: 'Relatório de assinaturas',
    description: 'Quem já assinou a avaliação, com os dados de assinante e avaliado.',
    contents: 'avaliação, assinante e seu líder, avaliado e seu líder, data da assinatura.',
    icon: 'pen-tool-02',
    tone: 'brand',
    audience: ['adminMaster', 'adminCommon', 'leader'],
  },
  {
    id: 'audit',
    title: 'Auditoria',
    description:
      'Os rastros do ciclo: transições de etapa, mudanças de configuração e de participantes. Escolha o tipo dentro do relatório.',
    contents:
      'etapas (quem moveu, quando e por qual origem), configuração (campo a campo) e participantes (inclusões, remoções e transferências).',
    icon: 'clock-rewind',
    tone: 'default',
    audience: ['adminMaster'],
  },
];

/** O perfil de "Visualizar como" vê só os relatórios a que tem acesso · o admin vê todos. */
function visibleFor(viewer: DashboardProfile): readonly EvaluationReport[] {
  if (viewer === 'admin') return REPORTS;
  if (viewer === 'leader') return REPORTS.filter((report) => report.audience.includes('leader'));
  return [];
}

interface EvaluationReportsProps {
  viewer: DashboardProfile;
}

/**
 * Resultados > Relatórios da Avaliação Formal · mock da sub-aba da produção: um
 * card por relatório com o que contém e quem acessa. Abrir cada relatório (a
 * tabela com o Exportar) ainda não foi migrado: no lugar do chevron da produção
 * vai o "Em breve", como no `ReportList` das Pesquisas e do Feedback.
 */
export function EvaluationReports({ viewer }: EvaluationReportsProps) {
  const reports = visibleFor(viewer);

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

      {reports.length === 0 ? (
        <EmptyState
          icon={<Icon name="file-06" size={24} />}
          title="Nenhum relatório disponível"
          subtitle="Este perfil não tem acesso aos relatórios do ciclo."
        />
      ) : (
        <ul className={styles.list}>
          {reports.map((report) => (
            <li key={report.id} className={styles.card}>
              <FeaturedIcon shape="circle" variant={report.tone}>
                <Icon name={report.icon} size={20} />
              </FeaturedIcon>
              <div className={styles.body}>
                <h3 className={styles.cardTitle}>{report.title}</h3>
                <p className={styles.description}>{report.description}</p>
                <p className={styles.contents}>Contém: {report.contents}</p>
                <div className={styles.audience}>
                  <span className={styles.audienceLabel}>
                    <Icon name="shield-tick" size={14} />
                    Quem acessa:
                  </span>
                  {report.audience.map((audience) => (
                    <Badge key={audience} size="sm" color={AUDIENCE_COLORS[audience]}>
                      {AUDIENCE_LABELS[audience]}
                    </Badge>
                  ))}
                </div>
              </div>
              <Badge color="gray" type="pill-color" size="sm">
                Em breve
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
