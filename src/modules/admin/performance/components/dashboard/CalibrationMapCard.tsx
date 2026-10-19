import { useState } from 'react';
import { EmptyState, Icon, Input, Select, Table, type TableColumn } from '@smartleader/ui';
import { CALIBRATION_BANDS, type CalibrationRow } from '../../data/dashboard';
import { calibrationBand, formatDelta, type CalibrationBand } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import { matchesQuery, usePagedRows } from './table-helpers';
import styles from './Dashboard.module.css';

type ViewFilter = 'all' | CalibrationBand;
type SortOrder = 'largest' | 'smallest' | 'volume';

const VIEW_LABELS: Record<ViewFilter, string> = {
  all: 'Todos',
  above: 'Acima da média',
  within: 'Dentro da média',
  below: 'Abaixo da média',
};

const SORT_LABELS: Record<SortOrder, string> = {
  largest: 'Maior desvio',
  smallest: 'Menor desvio',
  volume: 'Volume de avaliações',
};

function parseView(value: string): ViewFilter {
  return (Object.keys(VIEW_LABELS) as ViewFilter[]).find((view) => view === value) ?? 'all';
}

function parseSort(value: string): SortOrder {
  return (Object.keys(SORT_LABELS) as SortOrder[]).find((sort) => sort === value) ?? 'largest';
}

const total = (row: CalibrationRow) => row.bands.reduce((sum, count) => sum + count, 0);

/* Intensidade do mapa de calor · 0, 1, 2-3 e 4+ notas na faixa. */
function heatClass(count: number): string {
  if (count === 0) return styles.heat0;
  if (count === 1) return styles.heat1;
  return count <= 3 ? styles.heat2 : styles.heat3;
}

interface CalibrationMapCardProps {
  cycleAverage: number;
  rows: readonly CalibrationRow[];
}

/** "Mapa de notas por avaliador" (só admin) · onde cada avaliador concentra as notas. */
export function CalibrationMapCard({ cycleAverage, rows }: CalibrationMapCardProps) {
  const [query, setQuery] = useState('');
  const [view, setView] = useState<ViewFilter>('all');
  const [sort, setSort] = useState<SortOrder>('largest');

  const delta = (row: CalibrationRow) => row.givenAverage - cycleAverage;
  const countIn = (band: ViewFilter) =>
    band === 'all' ? rows.length : rows.filter((row) => calibrationBand(row.givenAverage, cycleAverage) === band).length;

  const visible = rows
    .filter((row) => matchesQuery(row.name, query))
    .filter((row) => view === 'all' || calibrationBand(row.givenAverage, cycleAverage) === view)
    .sort((a, b) => {
      if (sort === 'volume') return total(b) - total(a);
      const diff = Math.abs(delta(b)) - Math.abs(delta(a));
      return sort === 'largest' ? diff : -diff;
    });
  const pager = usePagedRows(visible);

  const columns: TableColumn<CalibrationRow>[] = [
    {
      key: 'evaluator',
      header: 'Avaliador',
      render: (row) => (
        <div className={styles.stack}>
          <span className={styles.primaryText}>{row.name}</span>
          <span className={styles.secondaryText}>
            {total(row)} {total(row) === 1 ? 'avaliação' : 'avaliações'}
          </span>
        </div>
      ),
    },
    ...CALIBRATION_BANDS.map((band, index) => ({
      key: `band-${index}`,
      header: band,
      align: 'center' as const,
      render: (row: CalibrationRow) => (
        <span className={[styles.heat, heatClass(row.bands[index] ?? 0)].join(' ')}>{row.bands[index] ?? 0}</span>
      ),
    })),
    {
      key: 'delta',
      header: 'Δ vs. ciclo',
      align: 'right',
      render: (row) => {
        const value = delta(row);
        const tone = value > 0 ? styles.deltaUp : value < 0 ? styles.deltaDown : styles.deltaFlat;
        return (
          <span className={[styles.delta, tone].join(' ')}>
            {value !== 0 && <Icon name={value > 0 ? 'arrow-up' : 'arrow-down'} size={14} />}
            {formatDelta(value)}
          </span>
        );
      },
    },
  ];

  return (
    <BlockCard
      id="dashboard-calibration"
      title="Mapa de notas por avaliador"
      subtitle="Distribuição das notas dadas por cada avaliador, comparada à média do ciclo."
    >
      <div className={styles.toolbar}>
        <div className={styles.toolbarSearch}>
          <Input
            type="search"
            size="sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              pager.resetPage();
            }}
            placeholder="Buscar por avaliador..."
            aria-label="Buscar por avaliador"
            iconLeading={<Icon name="search-lg" size={16} />}
          />
        </div>
        <div className={styles.toolbarSelect}>
          <Select
            id="calibration-view"
            size="sm"
            ariaLabel="Recorte do mapa"
            searchable={false}
            value={view}
            onChange={(value) => {
              setView(parseView(value));
              pager.resetPage();
            }}
            options={(Object.keys(VIEW_LABELS) as ViewFilter[]).map((value) => ({
              value,
              label: `${VIEW_LABELS[value]} · ${countIn(value)}`,
            }))}
          />
        </div>
        <div className={styles.toolbarSelectWide}>
          <Select
            id="calibration-sort"
            size="sm"
            ariaLabel="Ordenar por"
            searchable={false}
            value={sort}
            triggerText={`Ordenar por: ${SORT_LABELS[sort]}`}
            onChange={(value) => setSort(parseSort(value))}
            options={(Object.keys(SORT_LABELS) as SortOrder[]).map((value) => ({ value, label: SORT_LABELS[value] }))}
          />
        </div>
        <span className={styles.toolbarNote}>Média das notas dadas: {cycleAverage.toFixed(1)}%</span>
      </div>

      <Table
        size="sm"
        columns={columns}
        data={pager.pageRows}
        rowKey="id"
        pagination={pager.pagination}
        empty={
          <EmptyState
            icon={<Icon name="search-lg" size={24} />}
            title={rows.length === 0 ? 'Ainda não há avaliações respondidas suficientes para montar o mapa.' : 'Nenhum avaliador neste recorte.'}
          />
        }
      />
    </BlockCard>
  );
}
