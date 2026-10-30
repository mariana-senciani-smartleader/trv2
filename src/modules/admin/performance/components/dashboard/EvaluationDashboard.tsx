import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Alert, Badge, Button, EmptyState, Icon, SegmentedControl, Tag } from '@smartleader/ui';
import { MIN_GROUP_SIZE, VIEWER_IDS, type EvaluationDashboardData, type HistoryCycle } from '../../data/dashboard';
import {
  PANEL_SCOPE_LABELS,
  cyclePace,
  cyclePeriodLabel,
  cycleVariation,
  daysRemainingLabel,
  evaluatorsInScope,
  formatAveragePercent,
  honestPercent,
  statusCounts,
  type LocalScope,
  type PanelScope,
  type ProgressGrouping,
  type ProgressStatus,
  type ViewerIds,
} from '../../rules/dashboard';
import {
  blocksForProfile,
  isBlockVisible,
  moduleHasBlock,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../../rules/dashboard-visibility';
import { DETAILED_PROGRESS_ID } from './anchors';
import { CalibrationMapCard } from './CalibrationMapCard';
import { CyclePaceCard } from './CyclePaceCard';
import { CycleHistoryCard } from './CycleHistoryCard';
import { CycleStatusDonut } from './CycleStatusDonut';
import { DetailedProgressCard, type StatusFilter } from './DetailedProgressCard';
import { KpiCards, type KpiItem } from './KpiCards';
import { PendingActionsCard } from './PendingActionsCard';
import { SegmentComparisonCard } from './SegmentComparisonCard';
import { StepProgressCard } from './StepProgressCard';
import { TerminatedCard } from './TerminatedCard';
import styles from './Dashboard.module.css';

/** Cartões da linha de resultados (US-03) · os demais são do andamento do ciclo. */
const RESULT_KPIS: ReadonlySet<string> = new Set(['average', 'competences', 'behaviors']);

interface EvaluationDashboardProps {
  /** De quem é a tela · decide o recorte dos dados e quais blocos aparecem. */
  viewer: DashboardProfile;
  config: DashboardVisibilityConfig;
  data: EvaluationDashboardData;
  /** Quem é o gestor e o colaborador desta visão · cada módulo tem o seu quadro de pessoas. */
  viewerIds?: ViewerIds;
  /** Hoje em ISO · injetado pra manter as regras puras. */
  today: string;
  /** Abre o controle de visualização desta avaliação · ausente pra quem não configura. */
  onConfigure?: () => void;
  /** Abre os filtros do módulo · ausente, o botão Filtros fica só visual (Formal na `main`). */
  onOpenFilters?: () => void;
  /** Filtros aplicados · mostrado no botão quando maior que zero. */
  activeFilterCount?: number;
}

/** Tempo do skeleton simulado no Progresso detalhado. */
const PROGRESS_LOAD_MS = 600;

/**
 * Resultados > Overview da avaliação, na estrutura do `DashboardTab.vue` do
 * legado. Cada bloco só renderiza se a configuração de visibilidade do perfil
 * permitir (task 86ac49jh7); bloco oculto sai do fluxo, sem deixar buraco.
 */
export function EvaluationDashboard({
  viewer,
  config,
  data,
  viewerIds = VIEWER_IDS,
  today,
  onConfigure,
  onOpenFilters,
  activeFilterCount = 0,
}: EvaluationDashboardProps) {
  const [grouping, setGrouping] = useState<ProgressGrouping>('evaluator');
  const [status, setStatus] = useState<StatusFilter>('all');
  /* Seletor do topo do gestor e o recorte local de Progresso detalhado (legado:
     `kpiScope` começa em Todos, `progressLocalScope` em Minhas). */
  const [panelScope, setPanelScope] = useState<PanelScope>('all');
  const [detailScope, setDetailScope] = useState<LocalScope>('mine');
  /* O mock responde na hora · a troca de recorte simula a ida ao servidor (skeleton da
     Table) e `?simulate=progress-error` abre o estado de erro (US-01 e US-02). */
  const [searchParams] = useSearchParams();
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressError, setProgressError] = useState(() => searchParams.get('simulate') === 'progress-error');
  /* Uma carga por vez · a troca seguinte cancela o timer da anterior, senão ela tiraria o skeleton antes da hora. */
  const progressTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(progressTimer.current), []);

  function reloadProgress() {
    setProgressError(false);
    setProgressLoading(true);
    window.clearTimeout(progressTimer.current);
    progressTimer.current = window.setTimeout(() => setProgressLoading(false), PROGRESS_LOAD_MS);
  }

  /* Bloco sem o dado do módulo (etapas e desligados, na Massa) nem entra na conta. */
  const visible = (id: string) => moduleHasBlock(data.capabilities, id) && isBlockVisible(config, viewer, id);
  const isAdmin = viewer === 'admin';
  const isLeader = viewer === 'leader';
  const evaluators = evaluatorsInScope(data.evaluators, viewer, viewerIds, isLeader ? panelScope : 'all');
  const counts = statusCounts(evaluators);
  const scope = isLeader && panelScope !== 'all' ? data.leaderScopes[panelScope] : data.scopes[viewer];
  /* Ciclo anterior no mesmo recorte do atual (US-03). */
  const previous = data.previousCycle;
  const previousScope = previous
    ? isLeader && panelScope !== 'all'
      ? previous.leaderScopes[panelScope]
      : previous.scopes[viewer]
    : null;
  const variation = (current: number | null, pick: (snapshot: NonNullable<typeof previousScope>) => number | null) => ({
    delta: cycleVariation(current, previousScope ? pick(previousScope) : null),
    previousName: previous?.name ?? null,
  });
  /* Em "Todos", a tabela nominal não mistura as duas listas · o pill local escolhe. */
  const detailedRows =
    isLeader && panelScope === 'all'
      ? evaluatorsInScope(data.evaluators, viewer, viewerIds, detailScope)
      : evaluators;
  const pace = cyclePace(data.startDate, data.endDate, today);
  const labelOf = (id: string) => blocksForProfile(viewer).find((block) => block.id === id)?.label ?? '';

  const kpis: (KpiItem & { blockId: string })[] = [
    {
      id: 'evaluated',
      blockId: 'indicators.evaluated',
      label: 'Total de avaliados',
      icon: 'users-01',
      tone: 'brand',
      value: scope.evaluatedCount,
      info: {
        description: 'Pessoas que estão sendo avaliadas neste ciclo.',
        formula: 'contagem de avaliados únicos neste ciclo',
        note: 'Quem é avaliado por mais de um avaliador conta uma única vez.',
      },
    },
    {
      id: 'finished',
      blockId: 'indicators.finished',
      label: 'Avaliações finalizadas',
      icon: 'check-verified-01',
      tone: 'success',
      value: (
        <>
          {counts.finished} de {counts.total}
          <Tag size="sm" color="success">{`${honestPercent(counts.finished, counts.total)}%`}</Tag>
        </>
      ),
      /* Engajamento compara com o mesmo ponto do prazo do ciclo anterior, não com o final dele. */
      variation: {
        ...variation(counts.total > 0 ? (counts.finished / counts.total) * 100 : null, (p) => p.finishedPercent),
        against: 'vs mesmo ponto do ciclo anterior',
      },
      info: {
        description: 'Avaliações que já percorreram todas as etapas do ciclo.',
        formula: 'finalizadas / total de avaliações do ciclo',
        note: 'Avaliação concluída por alguém que depois foi desligado continua contando aqui. A variação compara com o ciclo anterior no mesmo ponto do prazo.',
      },
    },
    {
      id: 'pending',
      blockId: 'indicators.pending',
      label: 'Pendentes',
      icon: 'hourglass-03',
      tone: 'warning',
      value: Math.max(counts.total - counts.finished, 0),
      info: {
        description: 'Avaliações que ainda não chegaram à etapa final do ciclo.',
        formula: 'total de avaliações menos finalizadas',
        note: 'Pendência de quem foi desligado também conta aqui.',
      },
    },
    {
      id: 'days-remaining',
      blockId: 'indicators.days-remaining',
      label: 'Dias restantes',
      icon: 'calendar',
      tone: 'gray',
      value: daysRemainingLabel(pace),
      sub: cyclePeriodLabel(data.startDate, data.endDate),
      info: {
        description: 'Quantos dias faltam para o encerramento do ciclo, contando hoje e o próprio dia do prazo.',
        formula: 'data de término menos hoje, inclusivo',
        note: 'Ciclos sem data de término aparecem como "Sem prazo".',
      },
    },
    {
      id: 'average',
      blockId: 'indicators.average',
      label: 'Percentual médio',
      icon: 'speedometer-03',
      tone: 'purple',
      value: formatAveragePercent(scope.averagePercent),
      variation: variation(scope.averagePercent, (p) => p.averagePercent),
      info: {
        description: 'Média dos resultados finais (%) dos avaliados que já possuem resultado consolidado neste ciclo.',
        formula: 'média dos percentuais finais consolidados',
        note: 'Restrições de visibilidade da avaliação podem excluir alguns resultados da conta.',
      },
    },
    {
      id: 'competences',
      blockId: 'indicators.competences',
      label: 'Resultado de competências',
      icon: 'target-04',
      tone: 'brand',
      value: formatAveragePercent(scope.competencePercent),
      variation: variation(scope.competencePercent, (p) => p.competencePercent),
      info: {
        description: 'Média dos resultados (%) de cada competência avaliada neste ciclo.',
        formula: 'média dos percentuais por competência',
        note: 'A variação compara com o ciclo anterior encerrado, no mesmo recorte de perfil e filtros, em pontos percentuais.',
      },
    },
    {
      id: 'behaviors',
      blockId: 'indicators.behaviors',
      label: 'Resultado comportamental',
      icon: 'user-check-01',
      tone: 'success',
      value: formatAveragePercent(scope.behaviorPercent),
      variation: variation(scope.behaviorPercent, (p) => p.behaviorPercent),
      info: {
        description: 'Média dos resultados (%) de cada comportamento avaliado neste ciclo.',
        formula: 'média dos percentuais por comportamento',
        note: 'Ciclos sem comportamentos nas competências aparecem como "Sem resultado".',
      },
    },
  ];
  const visibleKpis = kpis.filter((kpi) => visible(kpi.blockId));
  /* Duas linhas: andamento do ciclo e resultados (US-03) · cada uma se redistribui sozinha. */
  const progressKpis = visibleKpis.filter((kpi) => !RESULT_KPIS.has(kpi.id));
  const resultKpis = visibleKpis.filter((kpi) => RESULT_KPIS.has(kpi.id));

  const showDonut = visible('cycle-progress.status');
  const showPace = isAdmin && visible('cycle-progress.pace');
  const showPending = !isAdmin && visible('cycle-progress.pending-actions');
  const showSteps = visible('step-progress');
  const showDetailed = visible('detailed-progress');
  /* Histórico (US-07/08) no mesmo recorte do resto da dashboard · admin e gestor. */
  const showHistory = visible('cycle-history');
  const historySnapshot = (cycle: HistoryCycle) =>
    isLeader && panelScope !== 'all' ? cycle.leaderScopes[panelScope] : cycle.scopes[viewer];
  /* Só o admin compara com a média da empresa (US-06). */
  const segmentComparison = isAdmin && visible('segment-comparison') ? data.segmentComparison : null;
  /* O mapa mostra as notas de cada avaliador · num recorte pequeno ele entregaria a nota de alguém. */
  const showCalibration = visible('calibration') && !data.resultsHidden;
  const showTerminated = visible('terminated');
  const nothingVisible =
    visibleKpis.length === 0 && !showDonut && !showPace && !showPending && !showSteps && !showDetailed && !showHistory && !segmentComparison && !showCalibration && !showTerminated;

  /* Legenda do donut leva ao Progresso detalhado por avaliador, já filtrado. */
  function goToDetailed(next: ProgressStatus) {
    setGrouping('evaluator');
    setStatus(next);
    document.getElementById(DETAILED_PROGRESS_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 className={styles.title}>Overview</h2>
          <p className={styles.subtitle}>Acompanhe os indicadores e o progresso do ciclo de avaliação.</p>
        </div>
        <div className={styles.actions}>
          {isLeader && (
            <SegmentedControl<PanelScope>
              ariaLabel="Recorte do painel"
              value={panelScope}
              onChange={setPanelScope}
              options={(Object.keys(PANEL_SCOPE_LABELS) as PanelScope[]).map((value) => ({
                value,
                label: PANEL_SCOPE_LABELS[value],
              }))}
            />
          )}
          <Button
            size="sm"
            variant="secondary"
            iconLeading={<Icon name="filter-lines" size={16} />}
            onClick={onOpenFilters}
          >
            Filtros
            {activeFilterCount > 0 && (
              <Badge size="sm" color="error">
                {String(activeFilterCount).padStart(2, '0')}
              </Badge>
            )}
          </Button>
          {isAdmin && (
            <Button size="sm" variant="secondary" iconLeading={<Icon name="presentation-chart-01" size={16} />}>
              Apresentar
            </Button>
          )}
          {onConfigure && (
            <Button
              size="sm"
              variant="secondary"
              iconLeading={<Icon name="settings-01" size={16} />}
              onClick={onConfigure}
            >
              Configurações
            </Button>
          )}
        </div>
      </header>

      {data.resultsHidden && (
        <Alert
          color="warning"
          size="full-width"
          title={`Recorte com menos de ${MIN_GROUP_SIZE} avaliados`}
          description="Para preservar o anonimato, notas e percentuais ficam ocultos neste recorte. O andamento das avaliações continua visível."
        />
      )}

      {nothingVisible && (
        <EmptyState
          icon={<Icon name="eye" size={24} />}
          title="Nenhum bloco visível para este perfil"
          subtitle="Ative os blocos em Configurações > Controle de visualização da dashboard."
        />
      )}

      {progressKpis.length > 0 && <KpiCards items={progressKpis} label="Andamento do ciclo" />}

      {(showDonut || showPace || showPending) && (
        <div className={styles.row}>
          {showDonut && (
            <CycleStatusDonut
              counts={counts}
              className={styles.rowNarrow}
              onSelectStatus={showDetailed ? goToDetailed : undefined}
            />
          )}
          {showPace && (
            <CyclePaceCard
              pace={pace}
              startDate={data.startDate}
              endDate={data.endDate}
              counts={counts}
              trend={data.trend}
            />
          )}
          {showPending && (
            <PendingActionsCard
              showTeam={isLeader}
              forcedScope={isLeader && panelScope !== 'all' ? panelScope : undefined}
              mine={viewer === 'collaborator' ? data.pending.collaborator : data.pending.leader}
              team={data.team}
            />
          )}
        </div>
      )}

      {/* Resultados abaixo do andamento: primeiro como o ciclo anda, depois o que ele entrega. */}
      {resultKpis.length > 0 && <KpiCards items={resultKpis} label="Resultados do ciclo" />}

      {/* Logo abaixo dos resultados: expande o "vs ciclo anterior" dos cards. */}
      {showHistory && <CycleHistoryCard history={data.cycleHistory} snapshotOf={historySnapshot} />}

      {/* Fecha a análise resumida: depois da comparação no tempo, a comparação entre recortes. */}
      {segmentComparison && <SegmentComparisonCard comparison={segmentComparison} onOpenFilters={onOpenFilters} />}

      {showSteps && <StepProgressCard steps={scope.steps} canRemind={isAdmin} />}

      {showDetailed && (
        <DetailedProgressCard
          rows={detailedRows}
          localScope={
            isLeader && panelScope === 'all'
              ? {
                  value: detailScope,
                  onChange: (next) => {
                    setDetailScope(next);
                    reloadProgress();
                  },
                }
              : undefined
          }
          title={labelOf('detailed-progress')}
          isAdmin={isAdmin}
          grouping={isAdmin ? grouping : 'evaluator'}
          onGroupingChange={(next) => {
            setGrouping(next);
            reloadProgress();
          }}
          status={status}
          onStatusChange={(next) => {
            setStatus(next);
            reloadProgress();
          }}
          loading={progressLoading}
          onRetry={progressError ? reloadProgress : undefined}
        />
      )}

      {showCalibration && <CalibrationMapCard cycleAverage={data.calibration.cycleAverage} rows={data.calibration.rows} />}

      {showTerminated && (
        <TerminatedCard
          evaluators={data.terminated.evaluators}
          evaluated={data.terminated.evaluated}
          cycleClosed={pace.status === 'closed'}
        />
      )}
    </div>
  );
}
