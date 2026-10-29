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
import {
  AUDIENCE_LABELS,
  REPORT_ACCESS,
  reportsFor,
  showsAccessTag,
  type ReportAudience,
  type ReportId,
} from '../../rules/reports';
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
  viewer: DashboardProfile;
}

const AUDIENCE_COLORS: Record<ReportAudience, BadgeColor> = {
  master: 'purple',
  common: 'brand',
  leader: 'gray',
};

/** "Quem acessa:" com uma tag por perfil · só o Admin Master vê (`showsAccessTag`). */
function AccessTag({ audience }: { audience: readonly ReportAudience[] }) {
  return (
    <span className={styles.audience}>
      <span className={styles.audienceLabel}>
        <Icon name="shield-tick" size={14} />
        Quem acessa:
      </span>
      {audience.map((item) => (
        <Badge key={item} size="sm" color={AUDIENCE_COLORS[item]}>
          {AUDIENCE_LABELS[item]}
        </Badge>
      ))}
    </span>
  );
}

/**
 * Resultados > Relatórios da Avaliação Formal (`ReportsCatalog.vue`) · o
 * catálogo de relatórios do perfil, com o que cada um contém e quem acessa. O
 * mock vai até aqui: o chevron fica como na produção, mas o card não abre
 * relatório (fora do escopo desta entrega).
 */
export function EvaluationReports({ viewer }: EvaluationReportsProps) {
  /* Mock: o ciclo libera competências para o líder (`leader_can_see_competencies`). */
  const available = reportsFor({ viewer, leaderCanSeeCompetencies: true });
  const showAccessTag = showsAccessTag(viewer);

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
              <li key={id} className={styles.card}>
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
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
