import { Avatar, Badge, Button, Icon, LineChart } from '@smartleader/ui';
import { COMPETENCIES, METRICS } from '../../data/mock';
import type { EvaluationMetrics, Person } from '../../data/types';
import styles from './ResultReport.module.css';

export interface ResultReportProps {
  evaluator: Person;
  evaluated: Person;
  /** Rótulo do badge de status no topo do relatório. */
  badgeLabel: string;
  badgeColor?: 'blue' | 'success' | 'error' | 'purple';
  /** Métricas (nota/percentual/desvios). Default = METRICS. */
  metrics?: EvaluationMetrics;
  /** Oculta identidade do avaliado (avaliação às cegas). */
  anonymized?: boolean;
  /** Mostra ações de utilidade (Gerar análise / Imprimir). */
  showActions?: boolean;
  /** Versão compacta usada no split view (Tela 7). */
  compact?: boolean;
  onGenerateAnalysis?: () => void;
  onPrint?: () => void;
}

const numberBR = (v: number, digits = 2) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });

export function ResultReport({
  evaluator,
  evaluated,
  badgeLabel,
  badgeColor = 'blue',
  metrics = METRICS,
  anonymized = false,
  showActions = false,
  compact = false,
  onGenerateAnalysis,
  onPrint,
}: ResultReportProps) {
  const xLabels = COMPETENCIES.map((c) => c.name);
  const scores = COMPETENCIES.map((c) => c.score);
  const targets = COMPETENCIES.map((c) => c.target);

  const aboveTarget = COMPETENCIES.filter((c) => c.score >= c.target);
  const belowTarget = COMPETENCIES.filter((c) => c.score < c.target);

  return (
    <div className={`${styles.report} ${compact ? styles.compact : ''}`}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Badge className={styles.statusBadge} type="pill-color" color={badgeColor} icon="dot" size="sm">
            {badgeLabel}
          </Badge>
          <h1 className={styles.title}>Resultados da Avaliação</h1>
          <p className={styles.updatedAt}>Última atualização: 29/06/2026 11:56</p>
        </div>
        {showActions && (
          <div className={styles.headerActions}>
            {/* "Gerar análise" só quando há handler · gateado pelo trigger da SIA. */}
            {onGenerateAnalysis && (
              <Button variant="secondary" size="sm" iconLeading={<Icon name="stars-02" size={16} />} onClick={onGenerateAnalysis}>
                Gerar análise
              </Button>
            )}
            <Button variant="secondary" size="sm" iconLeading={<Icon name="printer" size={16} />} onClick={onPrint}>
              Imprimir
            </Button>
          </div>
        )}
      </div>

      <div className={styles.people}>
        <div className={styles.person}>
          <Avatar size="md" src={evaluator.avatarUrl} alt={evaluator.name} />
          <div>
            <p className={styles.personRole}>Avaliador</p>
            <p className={styles.personName}>{evaluator.name}</p>
            <p className={styles.personMeta}>{evaluator.role}</p>
          </div>
        </div>
        {!compact && (
          <div className={styles.person}>
            {anonymized ? (
              <span className={styles.anonAvatar} aria-hidden="true" />
            ) : (
              <Avatar size="md" src={evaluated.avatarUrl} alt={evaluated.name} />
            )}
            <div>
              <p className={styles.personRole}>Avaliado</p>
              <p className={styles.personName}>{anonymized ? 'Avaliado(a)' : evaluated.name}</p>
              <p className={styles.personMeta}>{anonymized ? '••••••••' : evaluated.role}</p>
            </div>
          </div>
        )}
      </div>

      <div className={styles.metrics}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Nota Final</span>
          <span className={styles.metricValue}>{numberBR(metrics.finalScore)}</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Percentual</span>
          <span className={styles.metricValue}>{numberBR(metrics.percent)}%</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Escala</span>
          <span className={styles.metricScale}>{metrics.scaleLabel}</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Desvio</span>
          <div className={styles.deviations}>
            <span className={styles.deviation}>
              <Icon name="arrow-down" size={14} /> {numberBR(metrics.companyDeviation)}%
              <span className={styles.deviationRef}>Média Empresa</span>
            </span>
            <span className={styles.deviation}>
              <Icon name="arrow-down" size={14} /> {numberBR(metrics.teamDeviation)}%
              <span className={styles.deviationRef}>Média Equipe</span>
            </span>
          </div>
        </div>
      </div>

      <div className={styles.chartCard}>
        <LineChart
          series={[
            { name: 'Avaliador', data: scores, color: 'var(--sl-brand-600)' },
            { name: 'Meta', data: targets, color: 'var(--sl-warning-500)' },
          ]}
          xLabels={xLabels}
          legend="top"
          height={compact ? 180 : 260}
          yTickCount={4}
          formatYTick={(v) => numberBR(v, 0)}
          formatTooltipValue={(v) => numberBR(v)}
          ariaLabel="Notas por competência"
        />
      </div>

      <div className={styles.comparisons}>
        <h2 className={styles.comparisonsTitle}>Comparações</h2>
        <div className={styles.comparisonCols}>
          <div className={styles.comparisonCol}>
            <p className={styles.comparisonHeading}>
              Competências acima da meta <Icon name="arrow-up" size={14} />
            </p>
            {aboveTarget.length === 0 ? (
              <p className={styles.comparisonEmpty}>Nenhuma competência acima da meta.</p>
            ) : (
              aboveTarget.map((c) => (
                <div key={c.id} className={styles.comparisonRow}>
                  <span className={styles.comparisonName}>
                    <Icon name="star-01" size={16} /> {c.name}
                  </span>
                  <span className={`${styles.comparisonScore} ${styles.scoreUp}`}>{numberBR(c.score)}</span>
                </div>
              ))
            )}
          </div>
          <div className={styles.comparisonCol}>
            <p className={styles.comparisonHeading}>
              Competências abaixo da meta <Icon name="arrow-down" size={14} />
            </p>
            {belowTarget.length === 0 ? (
              <p className={styles.comparisonEmpty}>Nenhuma competência abaixo da meta.</p>
            ) : (
              belowTarget.map((c) => (
                <div key={c.id} className={styles.comparisonRow}>
                  <span className={styles.comparisonName}>
                    <Icon name="alert-triangle" size={16} /> {c.name}
                  </span>
                  <span className={`${styles.comparisonScore} ${styles.scoreDown}`}>{numberBR(c.score)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
