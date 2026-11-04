import { EmptyState, Icon, type BadgeColor, type FeaturedIconVariant, type IconName } from '@smartleader/ui';
import { ReportList, type ReportListItem } from '../../../../../components/reports/ReportList';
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

/**
 * Resultados > Relatórios da Avaliação Formal (`ReportsCatalog.vue`) · o
 * catálogo de relatórios do perfil, com o que cada um contém e quem acessa.
 *
 * As linhas são o `ReportList` compartilhado, na variante `card` · o mesmo
 * componente da Massa, das Pesquisas e do Feedback. Esta tela tinha uma
 * implementação própria, e as duas listas de relatório do módulo divergiam.
 *
 * O mock vai até aqui: o chevron fica como na produção (`inactive: 'chevron'`),
 * mas o card não abre relatório · fora do escopo desta entrega.
 */
export function EvaluationReports({ viewer }: EvaluationReportsProps) {
  /* Mock: o ciclo libera competências para o líder (`leader_can_see_competencies`). */
  const available = reportsFor({ viewer, leaderCanSeeCompetencies: true });
  const showAccessTag = showsAccessTag(viewer);

  const items: ReportListItem[] = available.map((id) => {
    const report = CATALOG[id];
    return {
      id,
      title: report.title,
      icon: report.icon,
      tone: report.tone,
      description: report.description,
      contents: report.contents,
      inactive: 'chevron',
      access: showAccessTag
        ? REPORT_ACCESS[id].map((audience) => ({
            label: AUDIENCE_LABELS[audience],
            color: AUDIENCE_COLORS[audience],
          }))
        : undefined,
    };
  });

  return (
    <section aria-labelledby="evaluation-reports-title" className={styles.section}>
      <header className={styles.heading}>
        <h2 id="evaluation-reports-title" className={styles.title}>
          Relatórios
        </h2>
        <p className={styles.subtitle}>Relatórios do ciclo de avaliação, com opções de geração e download em Excel.</p>
      </header>

      {available.length === 0 ? (
        <EmptyState
          icon={<Icon name="file-06" size={24} />}
          title="Nenhum relatório disponível"
          subtitle="Este perfil não tem acesso aos relatórios do ciclo."
        />
      ) : (
        <ReportList variant="card" items={items} />
      )}
    </section>
  );
}
