import { useState } from 'react';
import { BarChart, EmptyState, Icon, MultiSelect } from '@smartleader/ui';
import { loadHistorySelection, saveHistorySelection } from '../../data/cycle-history-selection';
import type { CycleHistory, CycleSnapshot, HistoryCycle } from '../../data/dashboard';
import { cyclePeriodLabel, formatDecimal } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

const TITLE_ID = 'dashboard-cycle-history';

/** Ciclos já escolhidos quando a seleção nunca foi tocada · só o imediatamente anterior ao atual. */
const DEFAULT_SELECTED = 1;

/** Indicadores do gráfico, na ordem da HU (resultado geral, competências, engajamento). */
const METRICS: { label: string; pick: (snapshot: CycleSnapshot) => number | null }[] = [
  { label: 'Resultado geral', pick: (snapshot) => snapshot.averagePercent },
  { label: 'Competências', pick: (snapshot) => snapshot.competencePercent },
  { label: 'Engajamento', pick: (snapshot) => snapshot.finishedPercent },
];

/* O ciclo atual é sempre o forte (`brand-600`), como no Ritmo do ciclo; os finalizados usam tons
   claros que continuam distintos entre si no claro e no escuro. */
const CURRENT_COLOR = 'var(--sl-brand-600)';
const PAST_COLORS = ['var(--sl-brand-200)', 'var(--sl-gray-400)', 'var(--sl-gray-300)', 'var(--sl-brand-300)'];

const percent = (value: number) => `${formatDecimal(value, 1)}%`;

interface CycleHistoryCardProps {
  history: CycleHistory;
  /** Recorte do perfil (e do seletor do gestor) já resolvido · o mesmo do resto da dashboard. */
  snapshotOf: (cycle: HistoryCycle) => CycleSnapshot;
}

/**
 * Histórico entre ciclos (US-07/08) · o ciclo atual ao lado dos ciclos
 * finalizados escolhidos, em barras agrupadas por indicador. O seletor lista só
 * ciclos finalizados, com nome e período; a escolha vale pela sessão.
 */
export function CycleHistoryCard({ history, snapshotOf }: CycleHistoryCardProps) {
  const { current, finished } = history;
  const [selected, setSelected] = useState<readonly string[]>(
    () => loadHistorySelection(current.id) ?? finished.slice(0, DEFAULT_SELECTED).map((cycle) => cycle.id),
  );

  function select(next: string[]) {
    setSelected(next);
    saveHistorySelection(current.id, next);
  }

  /* Do mais antigo ao atual, para a leitura da esquerda para a direita ser a do tempo. */
  const cycles = [...finished.filter((cycle) => selected.includes(cycle.id)).reverse(), current];

  return (
    <BlockCard
      id={TITLE_ID}
      title="Histórico entre ciclos"
      subtitle="Ciclo atual ao lado dos ciclos finalizados escolhidos, com os filtros aplicados."
      actions={
        finished.length > 0 && (
          <div className={styles.historySelect}>
            <MultiSelect
              id="dashboard-history-cycles"
              label="Ciclos finalizados"
              placeholder="Escolha os ciclos"
              emptyMessage="Nenhum ciclo encontrado."
              chipOverflow="inline"
              selectAll
              options={finished.map((cycle) => ({
                value: cycle.id,
                label: `${cycle.name} · ${cyclePeriodLabel(cycle.startDate, cycle.endDate)}`,
              }))}
              value={[...selected]}
              onChange={select}
            />
          </div>
        )
      }
    >
      {finished.length === 0 ? (
        <EmptyState
          icon={<Icon name="clock-rewind" size={24} />}
          title="Ainda não há ciclos finalizados para comparar"
          subtitle="O histórico aparece quando outra avaliação deste módulo for finalizada."
        />
      ) : cycles.length < 2 ? (
        <EmptyState
          icon={<Icon name="bar-chart-10" size={24} />}
          title="Selecione ciclos finalizados para comparar"
          subtitle="Escolha um ou mais ciclos no seletor para ver a evolução em relação ao ciclo atual."
        />
      ) : (
        <BarChart
          ariaLabel="Histórico entre ciclos"
          legend="top"
          height={240}
          showValues
          formatValue={percent}
          formatTooltipValue={percent}
          formatYTick={(value) => `${value}%`}
          xLabels={METRICS.map((metric) => metric.label)}
          series={cycles.map((cycle, index) => ({
            name: cycle === current ? `${cycle.name} (atual)` : cycle.name,
            color: cycle === current ? CURRENT_COLOR : PAST_COLORS[index % PAST_COLORS.length],
            data: METRICS.map((metric) => metric.pick(snapshotOf(cycle))),
          }))}
        />
      )}
    </BlockCard>
  );
}
