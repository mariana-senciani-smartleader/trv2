import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { Button, Icon } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import type { Cycle } from '../types';
import { computeBurnUpData, computeWeekDailyBurnUp } from '../logic/overview';
import styles from '../styles/overview.module.css';

interface BurnUpChartV7Props {
  cycle: Cycle;
  /** Progresso real do ciclo · vira o último ponto da linha "Realizado". */
  currentProgress?: number;
  /**
   * Semana aberta em dias · `null` é o ciclo inteiro. **Controlado pelo parent.**
   *
   * O estado morava aqui dentro, e subiu porque o zoom deixou de ser assunto só do
   * gráfico: a Overview esconde os cards de pessoas e troca a lista de baixo por "KRs
   * atualizados na semana". Com o estado aqui, o parent teria que adivinhar o que o filho
   * está mostrando.
   */
  zoomWeek: number | null;
  onZoomWeek: (week: number | null) => void;
  /**
   * Dia recortado DENTRO da semana aberta · terceiro nível do drill-down (ciclo → semana →
   * dia). `null` é a semana inteira. Também controlado pelo parent, pelo mesmo motivo do
   * `zoomWeek`: quem reage ao recorte é a lista de baixo, que vive lá.
   */
  zoomDay: number | null;
  onZoomDay: (day: number | null) => void;
}

/* Plot em coordenadas próprias (igual ao LineChart do DS · 1000×400, esticado
 * via preserveAspectRatio="none"). O plot começa 56px da esquerda, alinhado
 * com a coluna dos rótulos do eixo Y, exatamente como o ChartShell do DS. */
const VB_W = 1000;
const VB_H = 400;
const CYCLE_Y_TICKS = [100, 80, 60, 40, 20, 0];
/* Folga mínima entre dois rótulos do eixo X, em fração da largura · abaixo disso o par
   deixa de ser centrado e passa a se ancorar pra fora (ver `anchorFor`). 5% de um eixo de
   ~700px são ~35px, com sobra pro texto de 3 caracteres ("S14"). */
const MIN_LABEL_GAP = 0.05;
const Y_TICK_COUNT = 5;

/**
 * Domínio do eixo Y no zoom · a semana inteira cabe em poucos pontos percentuais
 * (ex. 33%→38%), então manter 0-100% desenharia duas retas coladas e o zoom não
 * mostraria nada. Arredonda pra múltiplos de 5 com folga, garante altura mínima
 * de 10 pontos e nunca sai de 0-100. Os rótulos do eixo continuam mostrando o
 * valor REAL · o corte fica explícito pra quem lê.
 */
function zoomDomain(values: number[]): { min: number; max: number } {
  if (values.length === 0) return { min: 0, max: 100 };
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  let min = Math.max(0, Math.floor((rawMin - 4) / 5) * 5);
  let max = Math.min(100, Math.ceil((rawMax + 4) / 5) * 5);
  if (max - min < 10) {
    min = Math.max(0, Math.min(min, max - 10));
    max = Math.min(100, Math.max(max, min + 10));
  }
  return { min, max };
}

/**
 * Réplica fiel do LineChart do DS (mesma fonte, espaçamento, tooltip, crosshair e
 * marcadores, via os mesmos tokens), mas com a linha Realizado "desenhada" da
 * esquerda pra direita ao longo da diagonal real (stroke-dashoffset). Referência
 * (azul, cheia 0→100%) e eixos ficam estáticos. Respeita prefers-reduced-motion.
 *
 * ⚠️ **Não migra pro `LineChart` do DS hoje** · analisado em 26/10/2026. Faltam três
 * ganchos, e os três são bloqueantes:
 *
 * 1. **Clique no ponto.** Este gráfico É a navegação da Overview (ciclo → semana →
 *    dia): clicar troca a lista de baixo, colapsa o bloco da semana e reescreve os
 *    títulos. O `LineChart` não tem nenhuma API de clique.
 * 2. **Domínio Y.** Ele deriva de `0..max`; a semana aberta vive entre 5% e 30%, e
 *    num eixo 0-100 viram duas retas coladas · ver `zoomDomain` aqui embaixo.
 * 3. **Posição X.** Ele distribui os rótulos uniformemente; aqui a posição sai do
 *    DIA ACUMULADO, porque a primeira e a última semana do ciclo são parciais · é o
 *    que faz a Referência ser a diagonal real e o clique acertar a semana certa.
 *
 * E o `ChartShell` (casca de grid/eixos/legenda) não é exportado, então não existe
 * meio-termo de reusar o layout. Proposta em
 * `.sml-ui-pending/2026-10-26-linechart-drilldown-e-dominio.md`.
 */
export default function BurnUpChartV7({
  cycle,
  currentProgress,
  zoomWeek,
  onZoomWeek,
  zoomDay,
  onZoomDay,
}: BurnUpChartV7Props) {
  const { simulatedToday, checkIns, weekConfig } = useMetas();
  const [hover, setHover] = useState<number | null>(null);
  const simulatedTodayMs = new Date(simulatedToday).getTime();
  const cycleData = computeBurnUpData(cycle, currentProgress, simulatedTodayMs, weekConfig);
  const daily =
    zoomWeek != null
      ? computeWeekDailyBurnUp(
          cycle,
          zoomWeek,
          checkIns,
          currentProgress,
          simulatedTodayMs,
          weekConfig,
        )
      : null;

  // Daqui pra baixo o desenho é o MESMO nos dois níveis · só as séries mudam.
  const xLabels = daily ? daily.xLabels : cycleData.xLabels;
  const reference = daily ? daily.reference : cycleData.reference;
  const realized = daily ? daily.realized : cycleData.realized;
  /* Posição X de cada ponto (0..1) · vem dos dados, não de `i / (n - 1)`, porque no eixo
     do ciclo as semanas têm tamanhos diferentes (a primeira e a última são recortadas) e
     espaçá-las por igual é o que fazia a Referência ganhar quina. Ver
     `BurnUpData.positions`. */
  const positions = daily ? daily.positions : cycleData.positions;
  const n = xLabels.length;
  const posAt = (i: number) => positions[i] ?? 0;

  /* Origem do ZOOM · posição x (0-100) da semana clicada no eixo do CICLO. Guardada porque
     a animação de entrada precisa expandir a partir dali, e a de saída precisa encolher de
     volta pro mesmo ponto · sem isso o zoom sairia sempre do meio do gráfico, e a semana
     clicada na ponta pareceria vir de outro lugar. */
  const [zoomOrigin, setZoomOrigin] = useState(50);
  const openWeek = (index: number) => {
    setZoomOrigin(posAt(index) * 100);
    onZoomWeek(index);
    setHover(null);
  };
  const closeZoom = () => {
    onZoomWeek(null);
    setHover(null);
  };
  /* Clicar no dia já aberto LIMPA · mesma regra do filtro de setor: o próprio gráfico é o
     liga/desliga do recorte, senão a única saída seria o ✕ do chip, longe de onde a pessoa
     clicou. Vale pro rótulo do eixo e pro clique no plot, que precisam responder igual. */
  const toggleDay = (index: number) => {
    onZoomDay(zoomDay === index ? null : index);
  };

  /* Esc volta UM nível · com um dia recortado ele limpa o dia e mantém a semana; na semana
     inteira ele fecha o zoom. É o reflexo de qualquer overlay, e desfazer os dois níveis de
     uma vez obrigaria a reabrir a semana pra corrigir um clique de dia. */
  useEffect(() => {
    if (zoomWeek == null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (zoomDay != null) {
        onZoomDay(null);
      } else {
        onZoomWeek(null);
      }
      setHover(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomWeek, onZoomWeek, zoomDay, onZoomDay]);

  /* "Hoje" · no ciclo é onde a linha Realizado termina (última semana com dado) e
   * só marca quando há futuro à frente. No zoom é o dia de hoje, quando ele cai
   * dentro da semana aberta. */
  const todayIndex = daily ? daily.todayIndex : realized.length - 1;
  const showToday = daily ? todayIndex >= 0 : todayIndex >= 1 && todayIndex < n - 1;
  const todayPct = showToday && n > 1 ? posAt(todayIndex) * 100 : 0;
  const todayAlign =
    todayPct > 88 ? 'translateX(-100%)' : todayPct < 12 ? 'translateX(0)' : 'translateX(-50%)';

  /* Escala Y · 0-100% no ciclo (comparável entre ciclos) e recortada no intervalo
     da semana no zoom (senão a variação diária vira uma reta). `pct` é a posição
     0-100 DENTRO do domínio · é o que alimenta SVG, ticks, dots e tooltip, pra
     todos concordarem com a mesma escala. */
  const domain = daily
    ? zoomDomain([...daily.reference, ...daily.realized])
    : { min: 0, max: 100 };
  const span = Math.max(1, domain.max - domain.min);
  const pct = (v: number) => ((v - domain.min) / span) * 100;
  const yTicks = daily
    ? Array.from({ length: Y_TICK_COUNT }, (_, i) =>
        Math.round(domain.max - (i * span) / (Y_TICK_COUNT - 1)),
      )
    : CYCLE_Y_TICKS;

  /**
   * Âncora horizontal do rótulo do eixo X.
   *
   * Com espaçamento por dia, a semana recortada fica colada na vizinha · S13 cai em 95,7%
   * e S14 em 100%, e centrados (`translateX(-50%)`) os dois textos se sobrepõem. Quem está
   * apertado contra o PRÓXIMO ancora à direita; quem está apertado contra o ANTERIOR
   * ancora à esquerda. O rótulo sai de cima do vizinho sem sair de cima do próprio ponto,
   * e **nenhuma semana perde o botão** · ele é o caminho de teclado do drill-down, então
   * esconder rótulo apertado custaria acessibilidade em vez de pixel.
   */
  const anchorFor = (i: number): string => {
    if (i === 0) return 'translateX(0)';
    if (i === n - 1) return 'translateX(-100%)';
    const gapNext = posAt(i + 1) - posAt(i);
    const gapPrev = posAt(i) - posAt(i - 1);
    if (gapNext < MIN_LABEL_GAP && gapNext <= gapPrev) return 'translateX(-100%)';
    if (gapPrev < MIN_LABEL_GAP) return 'translateX(0)';
    return 'translateX(-50%)';
  };

  const xAt = (i: number) => (n > 1 ? posAt(i) * VB_W : 0);
  const yAt = (v: number) => VB_H - (pct(v) / 100) * VB_H;
  const toPoints = (arr: number[]) =>
    arr.map((v, i) => `${xAt(i).toFixed(2)},${yAt(v).toFixed(2)}`).join(' ');

  /* Índice do ponto sob o cursor · vem do PRÓPRIO evento (e não do último
     `mousemove`), senão um clique sem mover antes o mouse leria `hover` nulo e não
     abriria semana nenhuma. */
  const indexFromEvent = (e: MouseEvent<HTMLDivElement>): number | null => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || n <= 1) return null;
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    /* Ponto mais PRÓXIMO em `positions` · com espaçamento irregular, `round(frac * (n-1))`
       erraria a semana curta (ela ocupa menos largura que as vizinhas) e o clique abriria
       o zoom da semana errada. */
    let nearest = 0;
    for (let i = 1; i < positions.length; i++) {
      if (Math.abs(positions[i] - frac) < Math.abs(positions[nearest] - frac)) nearest = i;
    }
    return nearest;
  };

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    setHover(indexFromEvent(e));
  };

  // Geometria do hover (só quando há ponto sob o cursor).
  const hoverInfo =
    hover !== null
      ? (() => {
          const k = n > 1 ? posAt(hover) * 100 : 0;
          const hasReal = hover < realized.length;
          const maxVal = Math.max(reference[hover], hasReal ? realized[hover] : 0);
          const align =
            k < 12 ? 'translateX(0)' : k > 88 ? 'translateX(-100%)' : 'translateX(-50%)';
          return { k, hasReal, maxVal, align };
        })()
      : null;

  return (
    <div className={styles.chartV7}>
      {/* "Voltar ao ciclo" na MESMA linha da legenda · ele é a saída do zoom, e a linha da
          legenda é a única que existe nos dois níveis do gráfico. Numa faixa própria ele
          empurrava o plot pra baixo só no zoom, e o gráfico mudava de altura ao entrar e
          sair. Grid de 3 colunas (`1fr auto 1fr`) mantém a legenda centrada com ou sem
          botão · quem posiciona é a célula, então o Button do DS não recebe estilo local. */}
      <div className={styles.chartV7Header}>
        <div className={styles.chartV7HeaderStart}>
          {daily && (
            <Button
              variant="tertiary"
              size="sm"
              iconLeading={<Icon name="arrow-left" size={16} strokeWidth={2} />}
              onClick={closeZoom}
            >
              Voltar ao ciclo
            </Button>
          )}
        </div>
        <ul className={styles.chartV7Legend}>
          <li className={styles.chartV7LegendItem}>
            <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-brand-500)' }} />
            <span className={styles.chartV7LegendLabel}>Referência</span>
          </li>
          <li className={styles.chartV7LegendItem}>
            <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-success-500)' }} />
            <span className={styles.chartV7LegendLabel}>Realizado</span>
          </li>
        </ul>
      </div>

      {daily && (
        <div className={styles.chartV7ZoomBar}>
          <span className={styles.chartV7ZoomTitle}>
            {daily.weekLabel} · {daily.rangeLabel}
          </span>
          {/* Chip do dia recortado · o MESMO `.scopeChip` do filtro de setor, porque é a
              mesma natureza de estado (um recorte ativo da Overview, com saída explícita).
              Um visual novo faria o usuário aprender duas gramáticas pra mesma ideia. */}
          {zoomDay != null && daily.longLabels[zoomDay] && (
            <span className={styles.scopeChip}>
              Dia: {daily.longLabels[zoomDay]}
              <button
                type="button"
                className={styles.scopeChipClear}
                onClick={() => onZoomDay(null)}
                aria-label={`Remover o filtro do dia ${daily.longLabels[zoomDay]}`}
              >
                <Icon name="x-close" size={14} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </span>
          )}
          {!daily.hasCheckIns && (
            <span className={styles.chartV7ZoomNote}>
              Nenhum check-in nesta semana · o avanço aparece distribuído entre os dias
            </span>
          )}
        </div>
      )}

      <div className={styles.chartV7PlotColumn}>
        <div className={styles.chartV7PlotArea}>
          <div className={styles.chartV7YAxis}>
            {yTicks.map(tick => (
              <div key={tick} className={styles.chartV7YAxisRow} style={{ top: `${100 - pct(tick)}%` }}>
                <span className={styles.chartV7YAxisValue}>{tick}%</span>
                <span className={styles.chartV7YAxisLine} />
              </div>
            ))}
          </div>

          {/* `key` por NÍVEL · remontar é o que faz a animação tocar de novo a cada
              entrada/saída do zoom (CSS animation só roda na montagem). A classe muda com a
              direção: entrando, o plot nasce estreito na semana clicada e se abre; saindo,
              nasce largo e recolhe · é a mesma ideia de um mapa que aproxima e afasta. */}
          <div
            key={daily ? `zoom-${zoomWeek}` : 'zoom-cycle'}
            style={{ '--zoom-origin': `${zoomOrigin}%` } as CSSProperties}
            className={`${styles.chartV7PlotInner} ${styles.chartV7PlotInnerZoomable} ${
              daily ? styles.chartV7ZoomIn : styles.chartV7ZoomOut
            }`}
            onMouseMove={handleMove}
            onMouseLeave={() => setHover(null)}
            /* Clicar em qualquer ponto do plot age no ponto sob o cursor · no ciclo abre a
               semana, no zoom recorta o dia. O plot é clicável nos DOIS níveis agora: antes
               ele parava de responder ao entrar no zoom, e a mão de clique desaparecia junto
               (`chartV7PlotInnerZoomable` era condicional). O caminho por teclado são os
               rótulos do eixo X, que viram botões nos dois níveis. */
            onClick={e => {
              const index = indexFromEvent(e);
              if (index == null) return;
              if (daily) {
                toggleDay(index);
                return;
              }
              // S0 é o início do ciclo, não uma semana · nada pra abrir.
              if (index < 1) return;
              openWeek(index);
            }}
          >
            <svg
              className={styles.chartV7Plot}
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={
                daily
                  ? `Saúde do ciclo · burn-up diário de ${daily.weekLabel}`
                  : 'Saúde do ciclo · burn-up'
              }
            >
              <polyline
                points={toPoints(reference)}
                className={styles.chartV7RefLine}
                vectorEffect="non-scaling-stroke"
              />
              {/* `key` remonta a linha ao entrar/sair do zoom · sem isso a animação
                  de desenho (stroke-dashoffset) só rodaria na primeira montagem. */}
              <polyline
                key={zoomWeek ?? 'cycle'}
                points={toPoints(realized)}
                className={styles.chartV7RealizedLine}
                pathLength={1}
                vectorEffect="non-scaling-stroke"
              />
              {showToday && (
                <line
                  className={styles.chartV7TodayLine}
                  x1={xAt(todayIndex).toFixed(2)}
                  y1={0}
                  x2={xAt(todayIndex).toFixed(2)}
                  y2={VB_H}
                  vectorEffect="non-scaling-stroke"
                />
              )}
              {/* Marcador do dia RECORTADO · persistente, brand, pra ler como "filtro ativo"
                  (o "Hoje" é cinza e é informação, não recorte). Fica antes do crosshair no
                  DOM porque o crosshair é hover e deve desenhar por cima. */}
              {daily && zoomDay != null && (
                <line
                  className={styles.chartV7SelectedDayLine}
                  x1={xAt(zoomDay).toFixed(2)}
                  y1={0}
                  x2={xAt(zoomDay).toFixed(2)}
                  y2={VB_H}
                  vectorEffect="non-scaling-stroke"
                />
              )}
              {hover !== null && (
                <line
                  className={styles.chartV7Crosshair}
                  x1={xAt(hover).toFixed(2)}
                  y1={0}
                  x2={xAt(hover).toFixed(2)}
                  y2={VB_H}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>

            {showToday && (
              <span
                className={styles.chartV7TodayLabel}
                style={{ left: `${todayPct}%`, transform: todayAlign }}
                aria-hidden="true"
              >
                Hoje
              </span>
            )}

            {hover !== null && hoverInfo && (
              <>
                <span
                  className={styles.chartV7HoverDot}
                  style={{
                    left: `${hoverInfo.k}%`,
                    top: `${100 - pct(reference[hover])}%`,
                    backgroundColor: 'var(--sl-brand-500)',
                  }}
                  aria-hidden="true"
                />
                {hoverInfo.hasReal && (
                  <span
                    className={styles.chartV7HoverDot}
                    style={{
                      left: `${hoverInfo.k}%`,
                      top: `${100 - pct(realized[hover])}%`,
                      backgroundColor: 'var(--sl-success-500)',
                    }}
                    aria-hidden="true"
                  />
                )}
                <div
                  className={styles.chartV7Tooltip}
                  style={
                    {
                      left: `${hoverInfo.k}%`,
                      bottom: `calc(${pct(hoverInfo.maxVal)}% + 8px)`,
                      transform: hoverInfo.align,
                    } as CSSProperties
                  }
                >
                  <span className={styles.chartV7TooltipTitle}>
                    {daily ? daily.longLabels[hover] : xLabels[hover]}
                  </span>
                  <div className={styles.chartV7TooltipRow}>
                    <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-brand-500)' }} />
                    <span className={styles.chartV7TooltipLabel}>Referência</span>
                    {/* Arredonda AQUI, não na série · a Referência é uma reta contínua, e
                    arredondá-la na origem é o que fazia a linha ganhar joelho (ver
                    `referenceAt`). O tooltip mostra inteiro porque ninguém lê 17,58%. */}
                <span className={styles.chartV7TooltipValue}>
                  {Math.round(reference[hover])}%
                </span>
                  </div>
                  {hoverInfo.hasReal && (
                    <div className={styles.chartV7TooltipRow}>
                      <span className={styles.chartV7Dot} style={{ backgroundColor: 'var(--sl-success-500)' }} />
                      <span className={styles.chartV7TooltipLabel}>Realizado</span>
                      <span className={styles.chartV7TooltipValue}>
                  {Math.round(realized[hover])}%
                </span>
                    </div>
                  )}
                  {!daily && hover >= 1 && (
                    <span className={styles.chartV7TooltipHint}>Clique para ver os dias</span>
                  )}
                  {daily && (
                    <span className={styles.chartV7TooltipHint}>
                      {zoomDay === hover
                        ? 'Clique para ver a semana toda'
                        : 'Clique para filtrar a lista por este dia'}
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* O eixo troca de conteúdo junto (semanas ↔ dias) · sem o fade ele pisca com os
            rótulos novos enquanto o plot ainda está se abrindo. */}
        <div key={daily ? `axis-${zoomWeek}` : 'axis-cycle'} className={`${styles.chartV7XAxis} ${styles.chartV7AxisFade}`}>
          {xLabels.map((label, i) => {
            const position: CSSProperties = {
              left: `${n > 1 ? posAt(i) * 100 : 0}%`,
              transform: anchorFor(i),
            };
            /* O rótulo é o caminho de TECLADO do drill-down nos dois níveis (o clique no
               plot é só o atalho de mouse) · no ciclo ele abre a semana, no zoom recorta o
               dia. Só S0 fica inerte: é o início do ciclo, não uma semana. */
            if (i === 0 && !daily) {
              return (
                <span key={label} className={styles.chartV7XAxisTick} style={position}>
                  {label}
                </span>
              );
            }
            if (daily) {
              const selected = zoomDay === i;
              return (
                <button
                  key={label}
                  type="button"
                  className={`${styles.chartV7XAxisTick} ${styles.chartV7XAxisTickButton} ${
                    selected ? styles.chartV7XAxisTickSelected : ''
                  }`.trim()}
                  style={position}
                  onClick={() => toggleDay(i)}
                  /* `aria-pressed` e não um `aria-label` que muda de texto · o botão é um
                     toggle de recorte, e o leitor de tela anuncia o estado sem que o nome
                     do dia mude no meio da navegação. */
                  aria-pressed={selected}
                  aria-label={`Filtrar os KRs atualizados em ${daily.longLabels[i] ?? label}`}
                >
                  {label}
                </button>
              );
            }
            return (
              <button
                key={label}
                type="button"
                className={`${styles.chartV7XAxisTick} ${styles.chartV7XAxisTickButton}`}
                style={position}
                onClick={() => openWeek(i)}
                aria-label={`Ver os dias da semana ${label}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
