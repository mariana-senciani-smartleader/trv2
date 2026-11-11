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

/* O ciclo atual é sempre o forte (`brand-600`), como no Ritmo do ciclo; os finalizados ficam
   abaixo dele.

   Os três tons não são escolha de gosto: são os que de fato VIRAM com o tema. Medido no app,
   `brand-300/400/500` resolvem o mesmo valor nos dois temas (`brand-300` é `#84caff` no claro e
   no escuro), então no escuro ficavam mais luminosos que o próprio ciclo atual, que lá é
   `#4b93e6` · o finalizado gritava mais alto que o atual. Quem vira é `brand-200`
   (`#b2ddff` → `#234060`) e a escala de cinza. Daí a lista abaixo.

   O teto de três vem junto e pelo mesmo motivo: com `index % PAST_COLORS.length` o quinto ciclo
   repetia a cor do primeiro, e duas séries da mesma cor num gráfico de barras agrupadas não são
   duas séries. Mais tons não resolveria · doze barras por indicador já não se leem, e a pergunta
   da tela ("como o ciclo atual se compara") não melhora com mais barras pálidas. Então o seletor
   trava em três e diz por quê, em vez de aceitar e desenhar errado. */
const CURRENT_COLOR = 'var(--sl-brand-600)';
const PAST_COLORS = ['var(--sl-brand-200)', 'var(--sl-gray-400)', 'var(--sl-gray-500)'];
const MAX_FINISHED = PAST_COLORS.length;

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
    /* O `slice` também protege a escolha guardada: uma sessão anterior pode ter salvado mais do
       que o teto de hoje, e a lista que vem do storage não é confiável. */
    () =>
      (loadHistorySelection(current.id) ?? finished.slice(0, DEFAULT_SELECTED).map((cycle) => cycle.id)).slice(
        0,
        MAX_FINISHED,
      ),
  );

  function select(next: string[]) {
    const capped = next.slice(0, MAX_FINISHED);
    setSelected(capped);
    saveHistorySelection(current.id, capped);
  }

  const atLimit = selected.length >= MAX_FINISHED;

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
              /* Sem "Selecionar todos": com teto de três, oferecer "todos" é oferecer o que a
                 tela não faz. O que sobra no limite fica `disabled`, e a dica diz o porquê · a
                 opção some do alcance mas não some da tela, pra escolher outra ser trocar, e não
                 descobrir que não dá. */
              hint={
                atLimit
                  ? `Até ${MAX_FINISHED} ciclos por comparação · desmarque um para escolher outro.`
                  : undefined
              }
              options={finished.map((cycle) => ({
                value: cycle.id,
                label: `${cycle.name} · ${cyclePeriodLabel(cycle.startDate, cycle.endDate)}`,
                disabled: atLimit && !selected.includes(cycle.id),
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
