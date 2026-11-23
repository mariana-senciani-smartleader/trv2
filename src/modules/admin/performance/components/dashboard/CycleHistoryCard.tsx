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

   O teto de três vem junto e pelo mesmo motivo: sem ele, o quarto finalizado ficaria sem cor
   (a lista acaba) ou repetiria a do primeiro, e duas séries da mesma cor num gráfico de barras
   agrupadas não são duas séries. Mais tons não resolveria · doze barras por indicador já não
   se leem, e a pergunta da tela ("como o ciclo atual se compara") não melhora com mais barras
   pálidas.

   O `gray-500` saiu da lista: no claro ele tem L=0,1803 contra L=0,1798 do `brand-600` do ciclo
   atual · 0,0005 de diferença, ou seja, só o matiz separava o finalizado mais recente do atual,
   justamente o par que mais importa. Varri a escala com a regra certa, que não é "ser diferente"
   e sim "ser MENOS proeminente": no claro (fundo branco) o passado tem de ser mais CLARO que o
   atual; no escuro, mais ESCURO. Dos seis tokens que passam nos dois temas, o trio com a maior
   separação mínima entre as quatro séries é este:

   | série (da mais antiga ao atual) | L claro | L escuro |
   |---|---|---|
   | `gray-200`  | 0,822 | 0,024 |
   | `brand-200` | 0,684 | 0,049 |
   | `gray-400`  | 0,386 | 0,078 |
   | `brand-600` (atual) | 0,180 | 0,281 |

   Todo par passado × atual separa por ≥0,203 nos dois temas, contra 0,0005 de antes. O que
   sobra fraco é passado × passado no escuro (0,025 a 0,054), onde os três ficam baixos sobre
   fundo escuro · aí a legenda desempata, e confundir dois finalizados entre si custa menos que
   confundir um finalizado com o atual. Não dá pra fazer melhor com os tokens de hoje: **nenhum
   trio da escala separa as quatro séries por luminância nos dois temas** (verificado por
   varredura). O que falta é uma paleta categórica de gráfico no DS · registrado em
   `.sml-ui-pending/2026-11-18-chart-palette.md`. */
const CURRENT_COLOR = 'var(--sl-brand-600)';
const PAST_COLORS = ['var(--sl-gray-200)', 'var(--sl-brand-200)', 'var(--sl-gray-400)'];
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
    /* O `slice` também protege a escolha guardada: ela pode ter sido salva quando o teto era
       outro. "Guardada" aqui é um `Map` em memória (`data/cycle-history-selection.ts`), que vale
       pela sessão e some no reload · não é storage do navegador, e a tela não promete que seja. */
    () =>
      (loadHistorySelection(current.id) ?? finished.slice(0, DEFAULT_SELECTED).map((cycle) => cycle.id)).slice(
        0,
        MAX_FINISHED,
      ),
  );

  function select(next: string[]) {
    /* O `slice` continua, mas agora é cinto e suspensório: quem barra a 4ª escolha é o
       `maxSelected` do `MultiSelect`. Aqui é só a garantia de que nada entra acima do teto por
       um caminho que não seja o seletor (uma escolha guardada antiga, por exemplo). */
    const capped = next.slice(0, MAX_FINISHED);
    setSelected(capped);
    saveHistorySelection(current.id, capped);
  }

  /* Do mais antigo ao atual, para a leitura da esquerda para a direita ser a do tempo. */
  const cycles = [...finished.filter((cycle) => selected.includes(cycle.id)).reverse(), current];

  /* `current` é sempre o último, então os finalizados são todos menos ele. As cores são
     distribuídas a partir do FIM de `PAST_COLORS`, e não do começo: assim o finalizado mais
     recente · o vizinho do atual, que é a comparação que a tela existe para fazer · fica
     sempre no tom mais forte do passado (`gray-400`), qualquer que seja a quantidade escolhida.

     Pegando do começo, a visão padrão (um finalizado só) caía no `gray-200`, o mais pálido da
     lista: L=0,822 no claro e 0,024 no escuro, quase invisível sobre o fundo de cada tema. A
     escada continua de pé, porque a lista já está do mais claro ao mais forte e a fatia sai
     do fim: com dois finalizados sai `brand-200 → gray-400`, com três, os três. */
  const pastCount = Math.max(0, cycles.length - 1);
  const pastColorAt = (index: number) =>
    PAST_COLORS[Math.max(0, PAST_COLORS.length - pastCount) + index];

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
              /* O teto é do `MultiSelect`, não daqui. A trava local anterior marcava as opções
                 restantes como `disabled`, e o DS trata option `disabled` sem `onSelect` como
                 linha de ação: elas sumiam do painel. Com 5 ciclos e 3 marcados, só os 3
                 marcados apareciam, e não dava pra ver que existiam outros · o oposto do que o
                 comentário prometia. Com `maxSelected`, as não marcadas ficam visíveis e
                 apagadas (`aria-disabled`), as marcadas seguem desmarcáveis, e o motivo é
                 anunciado. "Selecionar todos" não aparece sozinho, então não há o que tratar. */
              maxSelected={MAX_FINISHED}
              maxSelectedMessage={`Compare até ${MAX_FINISHED} ciclos por vez`}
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
          /* A cor é da POSIÇÃO na comparação, não do ciclo · de propósito. `cycles` está do mais
             antigo ao atual, então a escada do mais claro ao mais forte lê como a passagem do
             tempo, e isso vale qualquer que seja o conjunto escolhido.

             Contando do fim (ver `pastColorAt`), a posição que manda é a distância até o atual,
             e não a ordem de entrada · o que de quebra resolveu o efeito colateral que esta
             escolha tinha: acrescentar um ciclo MAIS ANTIGO não mexe mais na cor dos que já
             estavam, porque a fatia cresce para a esquerda. Antes, ir de um para dois
             finalizados trocava a cor do que já estava lá. */
          series={cycles.map((cycle, index) => ({
            name: cycle === current ? `${cycle.name} (atual)` : cycle.name,
            color: cycle === current ? CURRENT_COLOR : pastColorAt(index),
            data: METRICS.map((metric) => metric.pick(snapshotOf(cycle))),
          }))}
        />
      )}
    </BlockCard>
  );
}
