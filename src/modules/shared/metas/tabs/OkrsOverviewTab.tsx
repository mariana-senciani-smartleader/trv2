import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Input, Notification, Pagination } from '@smartleader/ui';
import { Funnel, Search, X } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { KeyResult } from '../types';
import {
  createOverviewMatcher,
  computePendingKrs,
  computeResponsibleMap,
  computeTeamStats,
  computeTeamStatsV7,
  computeCycleProgress,
  computeWeekUpdates,
  teamGroupKey,
  filterLeafKrs,
  filterParentKrs,
  type ResponsibleEntry,
} from '../logic/overview';
import { computeConsolidatedGoals } from '../logic/consolidated';
import { canCheckInKr, overviewVisibleKrIds } from '../logic/visibility';
import { getTeamLabel } from '../logic/teams';
import { getManagerForKr } from '../logic/managers';
import BurnUpChart from '../components/BurnUpChart';
import BurnUpChartV7 from '../components/BurnUpChartV7';
import OverviewSection from '../components/OverviewSection';
import CycleEmptyState from '../components/CycleEmptyState';
import PendingKrCard from '../components/PendingKrCard';
import UpdatedKrCard from '../components/UpdatedKrCard';
import ResponsiblePendingCard from '../components/ResponsiblePendingCard';
import ConsolidatedGoalsChart from '../components/ConsolidatedGoalsChart';
import TeamStatusList from '../components/TeamStatusList';
import OverviewSortToggle from '../components/OverviewSortToggle';
import CheckInFormModal from '../components/modals/CheckInFormModal';
import KrDetailModal from '../components/modals/KrDetailModal';
import KrDetailModalV5 from '../components/modals/KrDetailModalV5';
import KrDetailModalV7 from '../components/modals/KrDetailModalV7';
import ResponsibleDetailModal from '../components/modals/ResponsibleDetailModal';
import BlockedActionModal from '../components/modals/BlockedActionModal';
import CycleLockedModal from '../components/modals/CycleLockedModal';
import styles from '../styles/overview.module.css';
import hierarchyStyles from '../styles/hierarchy.module.css';

interface OkrsOverviewTabProps {
  /** Redireciona à tab OKR após criar o ciclo no empty-state (criar OKRs). */
  onCycleCreated?: () => void;
}

export default function OkrsOverviewTab({ onCycleCreated }: OkrsOverviewTabProps) {
  const {
    activeCycle,
    okrs,
    krs,
    reopenCycle,
    deletedOkrIds,
    orgStatusVisibleToCollaborator,
    checkIns,
    weekConfig,
  } = useMetas();
  const { version } = useMetasOkrVersion();
  const viewProfile = useMetasViewProfile();
  const isV7 = version === 'v7';
  const isV5 = version === 'v5' || version === 'v6' || version === 'v7';
  const isAdmin = viewProfile === 'admin';
  // Colaborador não vê a visão de gestão "Responsáveis por KRs sem atualização".
  const showResponsiblesSection = viewProfile !== 'collaborator';
  const [checkInKr, setCheckInKr] = useState<KeyResult | null>(null);
  const [detailKr, setDetailKr] = useState<KeyResult | null>(null);
  const [responsibleDetail, setResponsibleDetail] = useState<ResponsibleEntry | null>(null);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [teamPage, setTeamPage] = useState(0);
  const [goalsPage, setGoalsPage] = useState(0);
  /* Ordenação crescente (menor → maior) dos dois cards de barra · o default de
     cada um é o do próprio card (times na ordem dos OKRs · meta consolidada por
     percentual desc), então o toggle é um estado à parte, não um "inverter". */
  const [teamSortAsc, setTeamSortAsc] = useState(false);
  const [goalsSortAsc, setGoalsSortAsc] = useState(false);
  /* Busca livre da toolbar · filtra as LISTAS (KRs sem atualização e Responsáveis).
     Os gráficos seguem globais de propósito: eles são a leitura do ciclo inteiro e
     encolher a base mudaria o significado do percentual. */
  const [search, setSearch] = useState('');
  const [responsiblesPage, setResponsiblesPage] = useState(0);
  /**
   * Semana aberta no burn-up · subiu do `BurnUpChartV7` porque a Overview inteira reage a
   * ela (os cards de pessoas escorregam pra cima e a lista de baixo troca de pergunta).
   *
   * Guarda o `cycleId` JUNTO da semana, e o zoom é derivado na renderização: trocar de
   * ciclo zera sozinho, sem `setState` em `useEffect` (anti-pattern · ver
   * `conventions/react-hooks.md`). A S14 de um trimestre não é a S14 do outro, e herdar o
   * número abriria uma semana que talvez não exista na grade nova.
   */
  const [zoom, setZoom] = useState<{ cycleId: string; week: number } | null>(null);
  /**
   * Setor selecionado no "Status de KRs atualizados por time" · recorta a Overview.
   *
   * Guarda o `cycleId` junto e é derivado na renderização, igual ao zoom: setor é rótulo,
   * e um ciclo pode não ter o mesmo conjunto de times do anterior · um filtro herdado
   * esvaziaria a tela sem explicar por quê.
   */
  const [teamScope, setTeamScope] = useState<{ cycleId: string; team: string } | null>(null);
  const activeCycleId = activeCycle?.id;
  /* Estável · o handler de Esc do gráfico o tem nas deps, e recriá-lo a cada render
     re-assinaria o listener de teclado sem motivo. */
  const handleZoomWeek = useCallback(
    (week: number | null) => {
      setZoom(week == null || activeCycleId == null ? null : { cycleId: activeCycleId, week });
    },
    [activeCycleId],
  );
  /* Toast de sucesso do check-in · auto-dismiss em 3s (mesmo padrão da aba OKRs). */
  const [successToast, setSuccessToast] = useState<{ id: number; message: string } | null>(null);
  const successToastTimer = useRef<number | null>(null);
  const showSuccessToast = (message: string) => setSuccessToast({ id: Date.now(), message });

  useEffect(() => {
    if (!successToast) return;
    if (successToastTimer.current) window.clearTimeout(successToastTimer.current);
    successToastTimer.current = window.setTimeout(() => setSuccessToast(null), 3000);
    return () => {
      if (successToastTimer.current) window.clearTimeout(successToastTimer.current);
    };
  }, [successToast]);

  if (!activeCycle) {
    return <CycleEmptyState onCreated={onCycleCreated} />;
  }

  /* Zoom EFETIVO · derivado, não guardado. Se o ciclo mudou desde o clique, o zoom não
     vale mais (ver a nota em `zoom`). */
  const zoomWeek = zoom && zoom.cycleId === activeCycle.id ? zoom.week : null;
  /* Setor EFETIVO · mesma derivação do zoom. */
  const teamFilter = teamScope && teamScope.cycleId === activeCycle.id ? teamScope.team : null;
  /* Clicar no setor já ativo limpa · o gráfico é o liga/desliga do próprio recorte, e sem
     isso a única saída seria o ✕ do chip, longe de onde a pessoa clicou. */
  const toggleTeamFilter = (team: string) =>
    setTeamScope(current =>
      current?.cycleId === activeCycle.id && current.team === team
        ? null
        : { cycleId: activeCycle.id, team },
    );

  // Base de CÁLCULO · conta OKRs/KRs ativos E encerrados (resultado congelado segue
  // contabilizado · card OKR V2). Só exclui os soft-deleted.
  const calcOkrs = okrs.filter(o => o.cycleId === activeCycle.id && !deletedOkrIds.has(o.id));
  const calcKrs = krs.filter(kr => calcOkrs.some(o => o.id === kr.okrId));
  // Base ATIVA · alimenta saúde de atualização e listas de pendência (encerrado não
  // pede atualização, então fica de fora dessas · só dos cálculos de resultado entra).
  const cycleOkrs = calcOkrs.filter(o => o.active);
  const cycleKrs = calcKrs.filter(kr => kr.active && cycleOkrs.some(o => o.id === kr.okrId));
  const parentKrs = filterParentKrs(cycleKrs);

  /**
   * Recorte por SETOR · o que o clique no "Status de KRs atualizados por time" produz.
   *
   * `teamGroupKey` recebe `cycleOkrs` INTEIRO de propósito (mesmo já filtrando) · é essa
   * lista que enumera "Squad 1/2/...", e passar a filtrada renumeraria os squads a cada
   * clique, fazendo o filtro apontar pra outro grupo que o gráfico.
   *
   * O recorte vale para as listas de KR e para a Meta consolidada. **Não vale para o
   * burn-up**: a série semanal dele ainda é `MOCK_WEEKLY_PROGRESS` (ver pendência
   * "Burn-up real"), então filtrar produziria uma trajetória de organização terminando num
   * número de setor · pior que não filtrar, porque pareceria dado do setor.
   */
  const scopedOkrs = teamFilter
    ? calcOkrs.filter(okr => teamGroupKey(okr, cycleOkrs) === teamFilter)
    : calcOkrs;
  const scopedKrs = teamFilter
    ? calcKrs.filter(kr => scopedOkrs.some(o => o.id === kr.okrId))
    : calcKrs;
  const scopedActiveOkrs = scopedOkrs.filter(o => o.active);
  const scopedActiveKrs = scopedKrs.filter(
    kr => kr.active && scopedActiveOkrs.some(o => o.id === kr.okrId),
  );
  // Progresso real do ciclo · mesma conta do anel da tela OKR (fonte única) · conta
  // encerrados (base de cálculo).
  const cycleProgress = computeCycleProgress(calcOkrs, calcKrs);

  // Gráficos seguem GLOBAIS (parentKrs de todo o ciclo). As listas de KR abaixo
  // filtram pelo usuário logado (Líder: dele + subordinados · Colaborador: só os seus).
  const teamStats = isV7
    ? computeTeamStatsV7(cycleOkrs, parentKrs)
    : computeTeamStats(cycleOkrs, parentKrs);

  /* V7 · "Organização" sai da lista de times e ganha card próprio acima. São duas
     leituras diferentes: o compromisso da empresa (uma barra só) e a saúde de
     atualização de cada time (lista paginada) · misturadas, a barra organizacional
     entrava na paginação e podia sumir da primeira página. Nas outras versões o
     agrupamento é por owner-pessoa (computeTeamStats) e não existe grupo
     "Organização", então o card único é preservado. */
  /* Card de KRs organizacionais · aberto, todo mundo vê. Fechado em Configurações,
     ele fica SÓ para o Admin · o Líder perde junto com o Colaborador.
     O número mede a disciplina de check-in da organização, que é ação de
     C-level/diretoria: fechar para o Colaborador e manter para o Líder deixava o dado
     circulando na camada que não responde por ele. "Restrito" aqui quer dizer restrito
     a quem configura, e Admin é o único perfil que configura.
     Escondido, o card de times ganha um item por página e a Saúde do Ciclo passa a
     mandar na altura da linha (o `flex: 1` do burn-up cuida disso sozinho). */
  const teamOnlyStats = isV7 ? teamStats.filter(stat => stat.isTeam) : teamStats;
  /* Ciclo 100% organizacional (nenhum OKR de time · logo nenhum KR de time) · a
     coluna de status inteira sai e a Saúde do Ciclo ocupa o container. Os dois cards
     existem pra comparar times entre si e contra a organização; sem times, um deles
     ficaria vazio e o outro repetiria em barra o que o burn-up já conta melhor. */
  const hasTeamStats = teamOnlyStats.length > 0;
  const showStatusColumn = isV7 && hasTeamStats;
  const showOrgStatus =
    showStatusColumn && (orgStatusVisibleToCollaborator || viewProfile === 'admin');
  const orgStat = showOrgStatus ? teamStats.find(stat => !stat.isTeam) : undefined;
  const sortedTeams = teamSortAsc
    ? [...teamOnlyStats].sort(
        (a, b) => a.percent - b.percent || a.team.localeCompare(b.team, 'pt-BR'),
      )
    : teamOnlyStats;

  /* Status por time · 4 por página no V7 (o card divide a coluna com o de KRs
     organizacionais, então a lista curta é o que mantém a altura pareada com a
     Saúde do Ciclo ao lado) · 5 nas versões antigas, onde o card é único. */
  const TEAMS_PER_PAGE = isV7 ? (showOrgStatus ? 4 : 5) : 5;
  const totalTeamPages = Math.max(1, Math.ceil(sortedTeams.length / TEAMS_PER_PAGE));
  const teamPageSafe = Math.min(teamPage, totalTeamPages - 1);
  const pagedTeams = sortedTeams.slice(
    teamPageSafe * TEAMS_PER_PAGE,
    teamPageSafe * TEAMS_PER_PAGE + TEAMS_PER_PAGE,
  );

  const overviewKrIds = overviewVisibleKrIds(viewProfile, cycleOkrs, cycleKrs);
  // Pendências são por KR FOLHA · o KR de origem (com desdobramentos) não faz check-in;
  // quem aparece em "KRs sem atualização" e "Responsáveis" são os sub-KRs/folhas.
  const leafKrs = filterLeafKrs(scopedActiveKrs);
  const pendingBaseKrs = overviewKrIds
    ? leafKrs.filter(kr => overviewKrIds.has(kr.id))
    : leafKrs;
  const matchesSearch = createOverviewMatcher(search);
  /* Uma conta só pros dois cards: a busca filtra os KRs pendentes e a lista de
     Responsáveis é derivada DESSE recorte · procurar "churn" mostra o KR e quem
     responde por ele, em vez de dois cards discordando. O gestor entra nos campos
     buscáveis porque ele aparece nos dois cards. */
  const allPendingKrs = computePendingKrs(pendingBaseKrs);
  const pendingKrs = matchesSearch
    ? allPendingKrs.filter(kr => {
        const okr = cycleOkrs.find(o => o.id === kr.okrId);
        return matchesSearch(
          kr.title,
          kr.responsible,
          getManagerForKr(kr, cycleOkrs, cycleKrs),
          okr?.title,
          okr ? getTeamLabel(okr, cycleOkrs) ?? undefined : undefined,
        );
      })
    : allPendingKrs;
  const responsibles = computeResponsibleMap(pendingKrs, cycleOkrs, cycleKrs);
  const isFiltered = matchesSearch !== null;

  /**
   * KRs que ANDARAM na semana aberta · é a lista que substitui as pendências durante o
   * zoom (o card é o mesmo, a pergunta é outra).
   *
   * Mesma base de visibilidade (`pendingBaseKrs`) e mesma busca das pendências de
   * propósito: se a troca de lista trocasse também o recorte, buscar "churn" mostraria um
   * conjunto no ciclo e outro dentro da semana. KR do check-in que não está na base sai ·
   * é KR que este perfil não deveria ver.
   */
  const weekUpdatesData =
    zoomWeek != null
      ? computeWeekUpdates(activeCycle, zoomWeek, checkIns, weekConfig)
      : null;
  const weekUpdates = (weekUpdatesData?.updates ?? []).flatMap(update => {
    const kr = pendingBaseKrs.find(candidate => candidate.id === update.krId);
    if (!kr) return [];
    const okr = cycleOkrs.find(o => o.id === kr.okrId);
    if (
      matchesSearch &&
      !matchesSearch(
        kr.title,
        update.checkIn.responsible,
        kr.responsible,
        getManagerForKr(kr, cycleOkrs, cycleKrs),
        okr?.title,
        okr ? (getTeamLabel(okr, cycleOkrs) ?? undefined) : undefined,
      )
    ) {
      return [];
    }
    return [{ update, kr, okr }];
  });

  // Responsáveis por KRs sem atualização · paginação de 4 boxes por página.
  const RESPONSIBLES_PER_PAGE = 4;
  const totalResponsiblePages = Math.max(1, Math.ceil(responsibles.length / RESPONSIBLES_PER_PAGE));
  const responsiblePageSafe = Math.min(responsiblesPage, totalResponsiblePages - 1);
  const pagedResponsibles = responsibles.slice(
    responsiblePageSafe * RESPONSIBLES_PER_PAGE,
    responsiblePageSafe * RESPONSIBLES_PER_PAGE + RESPONSIBLES_PER_PAGE,
  );

  // Meta consolidada por colaborador (gráfico) · resultado · conta encerrados (base
  // de cálculo) · paginação de 5.
  const consolidatedGoals = computeConsolidatedGoals(viewProfile, scopedOkrs, scopedKrs);
  /* Crescente ignora o pin do "Você" em primeiro (default do computeConsolidatedGoals)
     · quem pede "menor para o maior" quer o ranking inteiro na ordem prometida. */
  const sortedGoals = goalsSortAsc
    ? [...consolidatedGoals].sort(
        (a, b) => a.percent - b.percent || a.name.localeCompare(b.name, 'pt-BR'),
      )
    : consolidatedGoals;
  const GOALS_PER_PAGE = 5;
  const totalGoalPages = Math.max(1, Math.ceil(sortedGoals.length / GOALS_PER_PAGE));
  const goalPageSafe = Math.min(goalsPage, totalGoalPages - 1);
  const pagedGoals = sortedGoals.slice(
    goalPageSafe * GOALS_PER_PAGE,
    goalPageSafe * GOALS_PER_PAGE + GOALS_PER_PAGE,
  );

  /* Reordenar volta pra primeira página · manter a página N depois de trocar a
     ordem mostraria um recorte sem relação com o que o usuário pediu. */
  const toggleTeamSort = () => {
    setTeamSortAsc(v => !v);
    setTeamPage(0);
  };
  const toggleGoalsSort = () => {
    setGoalsSortAsc(v => !v);
    setGoalsPage(0);
  };

  const detailOkr = detailKr ? cycleOkrs.find(o => o.id === detailKr.okrId) : undefined;
  /* O Detalhe empilha SOB o Check-in (não fecha). Enquanto aberto, reflete o
     dado fresco do contexto · ex.: currentValue atualizado após um check-in. */
  const detailKrFresh = detailKr ? cycleKrs.find(k => k.id === detailKr.id) ?? detailKr : null;
  // Mesmo motivo · o "Novo valor" do check-in inicializa do currentValue vivo.
  const checkInKrFresh = checkInKr ? cycleKrs.find(k => k.id === checkInKr.id) ?? checkInKr : null;

  // Ciclo encerrado · sem input de dados. Check-in vira pedido de reabertura
  // (Admin) ou aviso de ações indisponíveis (Líder/Colaborador). Tudo em cinza.
  const isCycleClosed = activeCycle.status === 'closed';
  const requestBlocked = () => {
    if (isAdmin) setBlockedModalOpen(true);
    else setLockedModalOpen(true);
  };
  const startCheckIn = (kr: KeyResult) => {
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    setCheckInKr(kr);
  };

  /* Check-in empilha SOBRE o modal de origem (Responsáveis/Detalhe) · o pai
     continua aberto atrás, com os backdrops sobrepostos (sem trocar/remover o
     fundo · sem flash). Ao fechar o check-in, o pai já está visível · nada a
     restaurar. */
  const handleResponsibleCheckIn = (kr: KeyResult) => {
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    setCheckInKr(kr);
  };

  const handleDetailCheckIn = (kr: KeyResult) => {
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    setCheckInKr(kr);
  };

  const closeCheckIn = () => {
    setCheckInKr(null);
  };

  return (
    <div className={`${styles.body} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim()}>
      {/* Toolbar do container · busca à esquerda, Filtro Smart à direita. Fica ACIMA
          dos cards porque filtra a Overview inteira · dentro do card de KRs (onde o
          Filtro Smart nascia) ele parecia pertencer só àquela lista. Só no V7: nas
          versões antigas o botão segue no header do card, sem busca. */}
      {isV7 && (
        <div className={styles.overviewToolbar}>
          <div className={styles.overviewSearch}>
            <Input
              size="sm"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Buscar por KR, responsável, gestor ou time"
              iconLeading={<Search size={18} strokeWidth={2} />}
              aria-label="Buscar na Overview"
            />
          </div>
          {/* Chip do recorte e Filtro Smart no MESMO cluster, chip à esquerda · a toolbar é
              `space-between`, e como irmão solto o chip caía no meio, longe do controle com
              que ele se parece. Os dois são recorte da Overview e agora leem como um grupo:
              o que ESTÁ filtrando, seguido do que abre mais filtro. */}
          <div className={styles.overviewToolbarEnd}>
            {teamFilter && (
              <span className={styles.scopeChip}>
                Setor: {teamFilter}
                <button
                  type="button"
                  className={styles.scopeChipClear}
                  onClick={() => setTeamScope(null)}
                  aria-label={`Remover o filtro do setor ${teamFilter}`}
                >
                  <X size={14} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </span>
            )}
            {viewProfile !== 'collaborator' && (
              <Button
                variant="secondary"
                size="sm"
                iconLeading={<Funnel size={16} strokeWidth={2} />}
                disabled
              >
                Filtro Smart
              </Button>
            )}
          </div>
        </div>
      )}

      <div className={`${styles.topGrid} ${showStatusColumn || !isV7 ? '' : styles.topGridFull}`.trim()}>
        <div className={styles.card}>
          <OverviewSection
            title="Saúde do Ciclo"
            subtitle="Média de OKRs organizacionais"
            tone="brand"
            trailing={<span className={styles.cyclePill}>{activeCycle.name}</span>}
          />
          {isV7 ? (
            /* `key` reseta o zoom da semana ao trocar de ciclo · sem ele o
               gráfico abriria o ciclo novo já dentro de uma semana do anterior. */
            <BurnUpChartV7
              key={activeCycle.id}
              cycle={activeCycle}
              currentProgress={cycleProgress}
              zoomWeek={zoomWeek}
              onZoomWeek={handleZoomWeek}
            />
          ) : (
            <BurnUpChart cycle={activeCycle} currentProgress={cycleProgress} />
          )}
        </div>

        {isV7 ? (
          showStatusColumn && (
            <div className={styles.statusColumn}>
              {showOrgStatus && (
                <div className={styles.card}>
                  <OverviewSection
                    title="Status de KRs Organizacionais atualizados"
                    subtitle="% de KRs atualizados na última semana"
                    tone="warn"
                  />
                  <TeamStatusList
                    teams={orgStat ? [orgStat] : []}
                    animate
                    emptyLabel="Nenhum KR organizacional neste ciclo."
                  />
                </div>
              )}

              <div className={styles.card}>
                <OverviewSection
                  title="Status de KRs atualizados por time"
                  subtitle="% de KRs atualizados na última semana"
                  tone="warn"
                  trailing={
                    sortedTeams.length > 1 ? (
                      <OverviewSortToggle asc={teamSortAsc} onToggle={toggleTeamSort} />
                    ) : undefined
                  }
                />
                {/* Só o V7 filtra · as versões antigas são referência congelada do teste
                    A/B, e dar comportamento novo a elas apagaria o que se compara. */}
                <TeamStatusList
                  teams={pagedTeams}
                  animate
                  selected={teamFilter}
                  onSelect={toggleTeamFilter}
                />
                {/* Paginação SEMPRE presente, mesmo com uma página só · os cards da
                    Overview ficam lado a lado, e o pager aparecendo em um e faltando no
                    outro desalinhava o rodapé dos dois. Com uma página o `Pagination` do DS
                    já nasce com os dois botões desabilitados (`page <= 1` e
                    `page >= totalPages`), então não há promessa falsa de navegação. */}
                <Pagination
                  className={styles.cardPager}
                  variant="default"
                  page={teamPageSafe + 1}
                  totalPages={totalTeamPages}
                  onPageChange={p => setTeamPage(p - 1)}
                />
              </div>
            </div>
          )
        ) : (
          <div className={styles.card}>
            <OverviewSection
              title="Status de atualização por time"
              subtitle="% de KRs atualizados na última semana"
              tone="warn"
            />
            <TeamStatusList teams={pagedTeams} />
            {totalTeamPages > 1 && (
              <Pagination
                className={styles.cardPager}
                variant="default"
                page={teamPageSafe + 1}
                totalPages={totalTeamPages}
                onPageChange={p => setTeamPage(p - 1)}
              />
            )}
          </div>
        )}
      </div>

      {showResponsiblesSection && (
        /* Escorrega pra cima quando o zoom abre · os dois cards falam do CICLO (quem está
           devendo, quanto cada um consolidou), e dentro de uma semana eles responderiam
           uma pergunta que ninguém fez ali. Continua montado e colapsa por CSS: desmontar
           não dá pra animar sem um timer, e timer seria estado duplicado do zoom. */
        <div
          className={`${styles.weekCollapsible} ${zoomWeek != null ? styles.weekCollapsed : ''}`.trim()}
          inert={zoomWeek != null}
        >
        <div className={styles.responsiblesGrid}>
          <div className={styles.card}>
            <OverviewSection
              title="Responsáveis por KRs sem atualização"
              subtitle="KRs sem atualização agrupados por colaborador responsável"
              tone="warn"
            />
            {responsibles.length === 0 ? (
              <p className={styles.pendingEmpty}>
                {isFiltered
                  ? 'Nenhum responsável encontrado para esta busca.'
                  : 'Todos os KRs estão atualizados.'}
              </p>
            ) : (
              <div className={styles.pendingList}>
                {pagedResponsibles.map(entry => (
                  <ResponsiblePendingCard
                    key={entry.key}
                    entry={entry}
                    onDetail={() => setResponsibleDetail(entry)}
                  />
                ))}
              </div>
            )}
            {/* No V7 o pager fica sempre (ver a nota no card de times) · nas versões
                antigas continua só com mais de uma página, porque elas são referência
                congelada do teste A/B. */}
            {(isV7 || totalResponsiblePages > 1) && (
              <Pagination
                className={styles.cardPager}
                variant="default"
                page={responsiblePageSafe + 1}
                totalPages={totalResponsiblePages}
                onPageChange={p => setResponsiblesPage(p - 1)}
              />
            )}
          </div>

          <div className={`${styles.card} ${styles.metaCard}`}>
            <OverviewSection
              title="Meta consolidada por colaborador"
              subtitle="Média dos KRs sob responsabilidade direta e indireta"
              tone="brand"
              trailing={
                isV7 && sortedGoals.length > 1 ? (
                  <OverviewSortToggle asc={goalsSortAsc} onToggle={toggleGoalsSort} />
                ) : undefined
              }
            />
            <ConsolidatedGoalsChart entries={pagedGoals} />
            {(isV7 || totalGoalPages > 1) && (
              <Pagination
                className={styles.cardPager}
                variant="default"
                page={goalPageSafe + 1}
                totalPages={totalGoalPages}
                onPageChange={p => setGoalsPage(p - 1)}
              />
            )}
          </div>
        </div>
        </div>
      )}

      {/* Colaborador · vê só o próprio resultado · card full-width abaixo do topo. */}
      {viewProfile === 'collaborator' && (
        <div className={styles.card}>
          <OverviewSection
            title="Meta consolidada"
            subtitle="Seu resultado consolidado no ciclo"
            tone="brand"
          />
          <ConsolidatedGoalsChart entries={pagedGoals} />
        </div>
      )}

      <div className={styles.card}>
        {/* O MESMO card responde duas perguntas · fora do zoom cobra quem não atualizou,
            dentro dele mostra o que andou naquela semana. Trocar de card faria a resposta
            aparecer em outro lugar da página, e o olho teria que procurar. */}
        <OverviewSection
          title={zoomWeek != null ? 'KRs atualizados na semana' : 'KRs sem atualização'}
          subtitle={
            zoomWeek != null
              ? `S${zoomWeek} · ${weekUpdatesData?.rangeLabel ?? ''}`
              : undefined
          }
          /* Brand, e não um tom novo · é o acento positivo que a tela já usa na Saúde
             do Ciclo e na Meta consolidada, e o contraste com o 'error' das pendências
             já diz que a pergunta virou. */
          tone={zoomWeek != null ? 'brand' : 'error'}
          trailing={
            /* No V7 o Filtro Smart subiu pra toolbar do container. */
            isV7 || viewProfile === 'collaborator' ? undefined : (
              <Button
                variant="secondary"
                size="sm"
                iconLeading={<Funnel size={16} strokeWidth={2} />}
                disabled
              >
                Filtro Smart
              </Button>
            )
          }
        />
        {zoomWeek != null ? (
          weekUpdates.length === 0 ? (
            <p className={styles.pendingEmpty}>
              {isFiltered
                ? 'Nenhum KR atualizado nesta semana para esta busca.'
                : 'Nenhum KR foi atualizado nesta semana.'}
            </p>
          ) : (
            <div className={styles.pendingList}>
              {weekUpdates.map(({ update, kr, okr }) => (
                <UpdatedKrCard
                  key={kr.id}
                  kr={kr}
                  okr={okr}
                  checkIn={update.checkIn}
                  count={update.count}
                  teamLabel={okr ? getTeamLabel(okr, cycleOkrs) : undefined}
                  onDetail={() => setDetailKr(kr)}
                />
              ))}
            </div>
          )
        ) : pendingKrs.length === 0 ? (
          <p className={styles.pendingEmpty}>
            {isFiltered
              ? 'Nenhum KR encontrado para esta busca.'
              : 'Todos os KRs estão atualizados. Excelente trabalho.'}
          </p>
        ) : (
          <div className={styles.pendingList}>
            {pendingKrs.map(kr => {
              const okr = cycleOkrs.find(o => o.id === kr.okrId);
              return (
                <PendingKrCard
                  key={kr.id}
                  kr={kr}
                  okr={okr}
                  teamLabel={okr ? getTeamLabel(okr, cycleOkrs) : undefined}
                  onCheckIn={() => startCheckIn(kr)}
                  onDetail={() => setDetailKr(kr)}
                  canCheckIn={canCheckInKr(viewProfile, kr)}
                />
              );
            })}
          </div>
        )}
      </div>

      <CheckInFormModal
        open={checkInKr !== null}
        onClose={closeCheckIn}
        kr={checkInKrFresh}
        pendingKrs={pendingKrs}
        onSelectNext={setCheckInKr}
        onSaved={() => showSuccessToast('Check-in realizado com sucesso.')}
      />
      {successToast && (
        <div className={hierarchyStyles.toastWrap}>
          <Notification
            type="icon"
            color="success"
            title="Sucesso"
            description={successToast.message}
            onClose={() => setSuccessToast(null)}
          />
        </div>
      )}
      {isV7 ? (
        <KrDetailModalV7
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKrFresh}
          okrs={cycleOkrs}
          krs={cycleKrs}
          onCheckIn={handleDetailCheckIn}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      ) : isV5 ? (
        <KrDetailModalV5
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKrFresh}
          okrs={cycleOkrs}
          krs={cycleKrs}
          onCheckIn={handleDetailCheckIn}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      ) : (
        <KrDetailModal
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKrFresh}
          okr={detailOkr}
          onCheckIn={() => detailKr && handleDetailCheckIn(detailKr)}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      )}
      {responsibleDetail && (
        <ResponsibleDetailModal
          open={responsibleDetail !== null}
          onClose={() => setResponsibleDetail(null)}
          name={responsibleDetail.name}
          team={responsibleDetail.teamLabel}
          manager={responsibleDetail.manager}
          pendingKrs={pendingKrs.filter(kr => kr.responsible === responsibleDetail.name)}
          okrs={cycleOkrs}
          onCheckInKr={handleResponsibleCheckIn}
          onDetailKr={setDetailKr}
          canCheckIn={kr => canCheckInKr(viewProfile, kr)}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      )}

      <BlockedActionModal
        open={blockedModalOpen}
        onClose={() => setBlockedModalOpen(false)}
        cycleName={activeCycle.name}
        onReopen={() => reopenCycle(activeCycle.id)}
      />
      <CycleLockedModal
        open={lockedModalOpen}
        onClose={() => setLockedModalOpen(false)}
        cycleName={activeCycle.name}
      />
    </div>
  );
}
