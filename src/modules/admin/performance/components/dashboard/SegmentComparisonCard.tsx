import { EmptyState, Icon, ProgressBar } from '@smartleader/ui';
import type { SegmentComparison, SegmentDimension } from '../../data/dashboard';
import { cycleVariation, formatAveragePercent, formatDelta } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

const TITLE_ID = 'dashboard-segment-comparison';

const DIMENSION_LABELS: Record<SegmentDimension, { label: string; plural: string }> = {
  jobRole: { label: 'Média da Função', plural: 'cargos' },
  area: { label: 'Média da Área', plural: 'áreas' },
  unit: { label: 'Média da Unidade', plural: 'unidades' },
  board: { label: 'Média da Diretoria', plural: 'diretorias' },
};

interface RowProps {
  label: string;
  detail?: string;
  percent: number | null;
  /** Referência da diferença · ausente na própria linha da empresa. */
  company?: number | null;
  /** Texto no lugar da barra quando não há média única. */
  note?: string;
  emphasis?: boolean;
}

function Row({ label, detail, percent, company, note, emphasis }: RowProps) {
  const delta = company === undefined ? null : cycleVariation(percent, company);
  const tone = delta === null ? '' : delta > 0 ? styles.deltaUp : delta < 0 ? styles.deltaDown : styles.deltaFlat;
  return (
    <li className={[styles.segmentRow, emphasis ? styles.segmentRowEmphasis : ''].filter(Boolean).join(' ')}>
      <div className={styles.segmentLabel}>
        <span className={styles.segmentName}>{label}</span>
        {detail && <span className={styles.segmentDetail}>{detail}</span>}
      </div>
      {note ? (
        <span className={styles.segmentNote}>{note}</span>
      ) : (
        <ProgressBar value={percent ?? 0} size="sm" label={`${label}: ${formatAveragePercent(percent)}`} />
      )}
      <span className={styles.segmentValue}>{note ? '' : formatAveragePercent(percent)}</span>
      <span className={styles.segmentDelta}>
        {company === undefined ? (
          'Referência'
        ) : delta === null ? (
          ''
        ) : (
          <span className={[styles.delta, tone].join(' ')}>
            {delta !== 0 && <Icon name={delta > 0 ? 'arrow-up' : 'arrow-down'} size={14} />}
            {formatDelta(delta)}
          </span>
        )}
      </span>
    </li>
  );
}

/**
 * Comparativo do segmento (US-06) · o resultado do segmento filtrado ao lado da
 * média da empresa (sempre a avaliação inteira) e das médias das dimensões em
 * que o segmento cabe num valor só, como no PDF consolidado.
 */
export function SegmentComparisonCard({ comparison }: { comparison: SegmentComparison }) {
  const { segmentLabel, segmentPercent, segmentCount, companyPercent, dimensions } = comparison;
  return (
    <BlockCard
      id={TITLE_ID}
      title="Comparativo do segmento"
      subtitle="Resultado do segmento filtrado ao lado da média da empresa. A diferença está em pontos percentuais."
    >
      {segmentLabel === null ? (
        <EmptyState
          icon={<Icon name="filter-lines" size={24} />}
          title="Nenhum segmento selecionado"
          subtitle="Use Filtros para escolher um cargo, uma área ou outro recorte e compará-lo com a média da empresa."
        />
      ) : (
        <ul className={styles.segmentRows} aria-labelledby={TITLE_ID}>
          <Row
            label="Segmento"
            detail={`${segmentLabel} · ${segmentCount} ${segmentCount === 1 ? 'avaliado' : 'avaliados'}`}
            percent={segmentPercent}
            company={companyPercent}
            emphasis
          />
          <Row label="Média da Empresa" detail="Todos os avaliados da avaliação" percent={companyPercent} />
          {dimensions.map(({ dimension, group, groupCount, averagePercent }) => {
            const { label, plural } = DIMENSION_LABELS[dimension];
            return (
              <Row
                key={dimension}
                label={label}
                detail={group ?? undefined}
                percent={averagePercent}
                company={companyPercent}
                note={
                  group === null
                    ? `O segmento abrange ${groupCount} ${plural}`
                    : averagePercent === null
                      ? 'Sem resultado'
                      : undefined
                }
              />
            );
          })}
        </ul>
      )}
    </BlockCard>
  );
}
