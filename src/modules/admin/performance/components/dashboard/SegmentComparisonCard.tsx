import { Button, Icon, ProgressBar } from '@smartleader/ui';
import type { SegmentComparison, SegmentDimension } from '../../data/dashboard';
import { cycleVariation, formatAveragePercent, formatDelta } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

const TITLE_ID = 'dashboard-segment-comparison';

const DIMENSION_LABELS: Record<SegmentDimension, { label: string; noun: string; plural: string }> = {
  jobRole: { label: 'Média da Função', noun: 'função', plural: 'cargos' },
  area: { label: 'Média da Área', noun: 'área', plural: 'áreas' },
  unit: { label: 'Média da Unidade', noun: 'unidade', plural: 'unidades' },
  board: { label: 'Média da Diretoria', noun: 'diretoria', plural: 'diretorias' },
};

/** "a, b e c" · lista em português. */
function joinList(items: string[]): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;
}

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
    <li
      className={[
        styles.segmentRow,
        company === undefined ? styles.segmentRowReference : '',
        emphasis ? styles.segmentRowEmphasis : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.segmentLabel}>
        <span className={styles.segmentName}>{label}</span>
        {detail && <span className={styles.segmentDetail}>{detail}</span>}
      </div>
      {note ? (
        <span className={styles.segmentNote}>{note}</span>
      ) : (
        <ProgressBar value={percent ?? 0} label={`${label}: ${formatAveragePercent(percent)}`} />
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
            {delta === 0 ? 'Igual à média' : formatDelta(delta)}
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
 *
 * O recorte é o filtro da dashboard, não um filtro do bloco: os botões abrem a
 * mesma gaveta de Filtros do topo. Um filtro local que recalculasse a página
 * inteira surpreenderia quem o usasse.
 */
export function SegmentComparisonCard({
  comparison,
  onOpenFilters,
}: {
  comparison: SegmentComparison;
  onOpenFilters?: () => void;
}) {
  const { segmentLabel, segmentPercent, segmentCount, companyPercent, dimensions } = comparison;
  /* Dimensões em que o segmento abrange mais de um grupo · viram uma nota só em vez de uma linha vazia cada. */
  const spread = dimensions.filter(({ group }) => group === null);
  const averaged = dimensions.filter(({ group }) => group !== null);
  return (
    <BlockCard
      id={TITLE_ID}
      title="Comparativo do segmento"
      subtitle="Resultado do segmento filtrado ao lado da média da empresa. A diferença está em pontos percentuais."
      actions={
        segmentLabel !== null &&
        onOpenFilters && (
          <Button size="sm" variant="secondary" iconLeading={<Icon name="filter-lines" size={16} />} onClick={onOpenFilters}>
            Alterar filtros
          </Button>
        )
      }
    >
      {segmentLabel === null ? (
        <div className={styles.segmentEmpty}>
          <span className={styles.segmentEmptyText}>
            Nenhum segmento selecionado. Filtre um cargo, uma área ou outro recorte para compará-lo com a média da
            empresa.
          </span>
          {onOpenFilters && (
            <Button size="sm" variant="secondary" iconLeading={<Icon name="filter-lines" size={16} />} onClick={onOpenFilters}>
              Filtrar segmento
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul className={styles.segmentRows} aria-labelledby={TITLE_ID}>
            {/* A empresa abre a lista porque é a régua · todas as linhas abaixo comparam contra ela. */}
            <Row label="Média da Empresa" detail="Todos os avaliados da avaliação" percent={companyPercent} />
            <Row
              label="Segmento"
              detail={`${segmentLabel} · ${segmentCount} ${segmentCount === 1 ? 'avaliado' : 'avaliados'}`}
              percent={segmentPercent}
              company={companyPercent}
              emphasis
            />
            {averaged.map(({ dimension, group, averagePercent }) => (
              <Row
                key={dimension}
                label={DIMENSION_LABELS[dimension].label}
                detail={group ?? undefined}
                percent={averagePercent}
                company={companyPercent}
                note={averagePercent === null ? 'Sem resultado' : undefined}
              />
            ))}
          </ul>
          {spread.length > 0 && (
            <p className={styles.segmentFootnote}>
              Sem média por {joinList(spread.map(({ dimension }) => DIMENSION_LABELS[dimension].noun))}: o segmento
              abrange{' '}
              {joinList(spread.map(({ dimension, groupCount }) => `${groupCount} ${DIMENSION_LABELS[dimension].plural}`))}
              . Essas médias aparecem quando o segmento tem um valor só em cada uma.
            </p>
          )}
        </>
      )}
    </BlockCard>
  );
}
