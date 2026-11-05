import { useState } from 'react';
import { Button, Icon, ProgressBar, Select } from '@smartleader/ui';
import { MIN_GROUP_SIZE, type ComparisonDimension, type SegmentComparison, type SegmentDimension } from '../../data/dashboard';
import { cycleVariation, formatAveragePercent, formatDelta } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

const TITLE_ID = 'dashboard-segment-comparison';

const DIMENSION_LABELS: Record<SegmentDimension, { label: string; noun: string; plural: string }> = {
  jobRole: { label: 'Média do Cargo', noun: 'cargo', plural: 'cargos' },
  area: { label: 'Média da Área', noun: 'área', plural: 'áreas' },
  unit: { label: 'Média da Unidade', noun: 'unidade', plural: 'unidades' },
  board: { label: 'Média da Diretoria', noun: 'diretoria', plural: 'diretorias' },
};

const COMPARISON_LABELS: Record<ComparisonDimension, { label: string; plural: string }> = {
  area: { label: 'Área', plural: 'áreas' },
  jobRole: { label: 'Cargo', plural: 'cargos' },
  unit: { label: 'Unidade', plural: 'unidades' },
  board: { label: 'Diretoria', plural: 'diretorias' },
  regional: { label: 'Regional', plural: 'regionais' },
  leader: { label: 'Líder', plural: 'líderes' },
};

const COMPARISON_OPTIONS = (Object.keys(COMPARISON_LABELS) as ComparisonDimension[]).map((value) => ({
  value,
  label: COMPARISON_LABELS[value].label,
}));

function isComparisonDimension(value: string): value is ComparisonDimension {
  return value in COMPARISON_LABELS;
}

/** Quantos grupos o ranking mostra antes do "Mostrar todos". */
const VISIBLE_GROUPS = 8;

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

function Row({ label, detail, percent, company, note: noteProp, emphasis }: RowProps) {
  /* Sem média, o texto vai junto da barra, em uma linha só · na coluna do valor (72px) ele quebrava. */
  const note = noteProp ?? (percent === null ? 'Sem resultado' : undefined);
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
            {delta !== 0 && <Icon name={delta > 0 ? 'arrow-up' : 'arrow-down'} size={16} />}
            {delta === 0 ? 'Igual à média' : formatDelta(delta)}
          </span>
        )}
      </span>
    </li>
  );
}

/**
 * Comparativo entre segmentos (US-04/06). A média da empresa abre a lista como
 * régua; com filtro, o segmento filtrado e as médias das dimensões em que ele
 * cabe num valor só, como no PDF consolidado. Abaixo, o ranking dos grupos da
 * dimensão escolhida em "Comparar por", dentro do recorte e do melhor ao pior.
 *
 * O recorte é o filtro da dashboard, não um filtro do bloco: o botão abre a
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
  const { segmentLabel, segmentPercent, segmentCount, companyPercent, dimensions, groups } = comparison;
  const [dimension, setDimension] = useState<ComparisonDimension>('area');
  const [showAll, setShowAll] = useState(false);
  /* Dimensões em que o segmento abrange mais de um grupo · viram uma nota só em vez de uma linha vazia cada. */
  const spread = dimensions.filter(({ group }) => group === null);
  const averaged = dimensions.filter(({ group }) => group !== null);
  /* Grupos pequenos não entram no ranking · viram uma nota só, senão uma dimensão
     como Cargo vira uma lista de linhas ocultas. Do melhor ao pior; sem resultado no fim. */
  const small = groups[dimension].filter(({ count }) => count < MIN_GROUP_SIZE);
  const ranking = groups[dimension]
    .filter(({ count }) => count >= MIN_GROUP_SIZE)
    .sort((a, b) => (b.averagePercent ?? -1) - (a.averagePercent ?? -1) || a.group.localeCompare(b.group));
  const shown = showAll ? ranking : ranking.slice(0, VISIBLE_GROUPS);
  const { label: dimensionLabel, plural } = COMPARISON_LABELS[dimension];
  return (
    <BlockCard
      id={TITLE_ID}
      title="Comparativo entre segmentos"
      subtitle="Resultado de cada grupo ao lado da média da empresa, com os filtros aplicados. A diferença está em pontos percentuais."
      actions={
        <>
          <div className={styles.toolbarSelect}>
            <Select
              id="segment-comparison-dimension"
              size="sm"
              ariaLabel="Comparar por"
              searchable={false}
              options={COMPARISON_OPTIONS}
              value={dimension}
              triggerText={`Comparar por: ${dimensionLabel}`}
              onChange={(value) => {
                if (isComparisonDimension(value)) setDimension(value);
                setShowAll(false);
              }}
            />
          </div>
          {onOpenFilters && (
            <Button size="sm" variant="secondary" iconLeading={<Icon name="filter-lines" size={16} />} onClick={onOpenFilters}>
              {segmentLabel === null ? 'Filtrar segmento' : 'Alterar filtros'}
            </Button>
          )}
        </>
      }
    >
      <ul className={styles.segmentRows} aria-labelledby={TITLE_ID}>
        {/* A empresa abre a lista porque é a régua · todas as linhas abaixo comparam contra ela. */}
        <Row label="Média da Empresa" detail="Todos os avaliados da avaliação" percent={companyPercent} />
        {segmentLabel !== null && (
          <>
            <Row
              label="Segmento"
              detail={`${segmentLabel} · ${segmentCount} ${segmentCount === 1 ? 'avaliado' : 'avaliados'}`}
              percent={segmentPercent}
              company={companyPercent}
              emphasis
            />
            {averaged.map(({ dimension: averagedDimension, group, averagePercent }) => (
              <Row
                key={averagedDimension}
                label={DIMENSION_LABELS[averagedDimension].label}
                detail={group ?? undefined}
                percent={averagePercent}
                company={companyPercent}
              />
            ))}
          </>
        )}
      </ul>
      {segmentLabel !== null && spread.length > 0 && (
        <p className={styles.segmentFootnote}>
          Sem média por {joinList(spread.map(({ dimension: d }) => DIMENSION_LABELS[d].noun))}: o segmento abrange{' '}
          {joinList(spread.map(({ dimension: d, groupCount }) => `${groupCount} ${DIMENSION_LABELS[d].plural}`))}. Essas
          médias aparecem quando o segmento tem um valor só em cada uma.
        </p>
      )}

      <div className={styles.segmentRanking}>
        <h4 className={styles.segmentRankingTitle}>
          Por {dimensionLabel.toLowerCase()} · {ranking.length}{' '}
          {ranking.length === 1 ? dimensionLabel.toLowerCase() : plural}
        </h4>
        <ul className={styles.segmentRows}>
          {shown.map(({ group, count, averagePercent }) => (
            <Row
              key={group}
              label={group}
              detail={`${count} ${count === 1 ? 'avaliado' : 'avaliados'}`}
              percent={averagePercent}
              company={companyPercent}
              note={averagePercent === null ? 'Sem resultado' : undefined}
            />
          ))}
        </ul>
        {ranking.length > VISIBLE_GROUPS && (
          <div className={styles.segmentMore}>
            <Button size="sm" variant="link-gray" onClick={() => setShowAll((value) => !value)}>
              {showAll ? 'Mostrar menos' : `Mostrar todos os ${ranking.length} grupos`}
            </Button>
          </div>
        )}
        {small.length > 0 && (
          <p className={styles.segmentFootnote}>
            {small.length === 1
              ? `1 ${dimensionLabel.toLowerCase()} tem`
              : `${small.length} ${plural} têm`}{' '}
            menos de {MIN_GROUP_SIZE} avaliados e não {small.length === 1 ? 'aparece' : 'aparecem'} no ranking, para
            preservar o anonimato.
          </p>
        )}
      </div>
    </BlockCard>
  );
}
