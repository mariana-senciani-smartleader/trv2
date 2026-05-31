import { useState } from 'react';
import { Button } from '@smartleader/ui';
import { ChevronLeft, ChevronRight, Funnel } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
import { useMetasOkrVersion } from '../../../../hooks/useMetasOkrVersion';
import { useMetasViewProfile } from '../../../../hooks/useMetasViewProfile';
import type { KeyResult } from '../types';
import {
  computePendingKrs,
  computeResponsibleMap,
  computeTeamStats,
  computeTeamStatsV7,
  computeCycleProgress,
  filterParentKrs,
  type ResponsibleEntry,
} from '../logic/overview';
import { computeConsolidatedGoals } from '../logic/consolidated';
import { overviewVisibleKrIds } from '../logic/visibility';
import { getTeamLabel } from '../logic/teams';
import { getManagerForKr } from '../logic/managers';
import BurnUpChart from '../components/BurnUpChart';
import BurnUpChartV7 from '../components/BurnUpChartV7';
import OverviewSection from '../components/OverviewSection';
import PendingKrCard from '../components/PendingKrCard';
import ResponsiblePendingCard from '../components/ResponsiblePendingCard';
import ConsolidatedGoalsChart from '../components/ConsolidatedGoalsChart';
import TeamStatusList from '../components/TeamStatusList';
import CheckInFormModal from '../components/modals/CheckInFormModal';
import KrDetailModal from '../components/modals/KrDetailModal';
import KrDetailModalV5 from '../components/modals/KrDetailModalV5';
import KrDetailModalV7 from '../components/modals/KrDetailModalV7';
import ResponsibleDetailModal from '../components/modals/ResponsibleDetailModal';
import BlockedActionModal from '../components/modals/BlockedActionModal';
import CycleLockedModal from '../components/modals/CycleLockedModal';
import styles from '../styles/overview.module.css';
import hierarchyStyles from '../styles/hierarchy.module.css';

export default function OkrsOverviewTab() {
  const { activeCycle, okrs, krs, reopenCycle } = useMetas();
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
  // Modal a restaurar quando o check-in (aberto a partir de outro modal) fechar.
  const [checkInReturn, setCheckInReturn] = useState<
    { kind: 'responsible'; entry: ResponsibleEntry } | { kind: 'detail'; krId: string } | null
  >(null);
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [teamPage, setTeamPage] = useState(0);
  const [goalsPage, setGoalsPage] = useState(0);
  const [responsiblesPage, setResponsiblesPage] = useState(0);

  if (!activeCycle) {
    return (
      <div className={hierarchyStyles.orgEmpty}>
        Nenhum ciclo ativo. Crie um ciclo para começar.
      </div>
    );
  }

  const cycleOkrs = okrs.filter(o => o.cycleId === activeCycle.id && o.active);
  const cycleKrs = krs.filter(kr => cycleOkrs.some(o => o.id === kr.okrId) && kr.active);
  const parentKrs = filterParentKrs(cycleKrs);
  // Progresso real do ciclo · mesma conta do anel da tela OKR (fonte única).
  const cycleProgress = computeCycleProgress(cycleOkrs, cycleKrs);

  // Gráficos seguem GLOBAIS (parentKrs de todo o ciclo). As listas de KR abaixo
  // filtram pelo usuário logado (Líder: dele + subordinados · Colaborador: só os seus).
  const teamStats = isV7
    ? computeTeamStatsV7(cycleOkrs, parentKrs)
    : computeTeamStats(cycleOkrs, parentKrs);

  // Status por time · máximo 5 por página · paginação no canto superior direito.
  const TEAMS_PER_PAGE = 5;
  const totalTeamPages = Math.max(1, Math.ceil(teamStats.length / TEAMS_PER_PAGE));
  const teamPageSafe = Math.min(teamPage, totalTeamPages - 1);
  const pagedTeams = teamStats.slice(
    teamPageSafe * TEAMS_PER_PAGE,
    teamPageSafe * TEAMS_PER_PAGE + TEAMS_PER_PAGE,
  );

  const overviewKrIds = overviewVisibleKrIds(viewProfile, cycleOkrs, cycleKrs);
  const pendingBaseKrs = overviewKrIds
    ? cycleKrs.filter(kr => overviewKrIds.has(kr.id))
    : parentKrs;
  const pendingKrs = computePendingKrs(pendingBaseKrs);
  const responsibles = computeResponsibleMap(pendingKrs, cycleOkrs, cycleKrs);

  // Responsáveis por KRs sem atualização · paginação de 4 boxes por página.
  const RESPONSIBLES_PER_PAGE = 4;
  const totalResponsiblePages = Math.max(1, Math.ceil(responsibles.length / RESPONSIBLES_PER_PAGE));
  const responsiblePageSafe = Math.min(responsiblesPage, totalResponsiblePages - 1);
  const pagedResponsibles = responsibles.slice(
    responsiblePageSafe * RESPONSIBLES_PER_PAGE,
    responsiblePageSafe * RESPONSIBLES_PER_PAGE + RESPONSIBLES_PER_PAGE,
  );

  // Meta consolidada por colaborador (gráfico) · paginação de 5.
  const consolidatedGoals = computeConsolidatedGoals(viewProfile, cycleOkrs, cycleKrs);
  const GOALS_PER_PAGE = 5;
  const totalGoalPages = Math.max(1, Math.ceil(consolidatedGoals.length / GOALS_PER_PAGE));
  const goalPageSafe = Math.min(goalsPage, totalGoalPages - 1);
  const pagedGoals = consolidatedGoals.slice(
    goalPageSafe * GOALS_PER_PAGE,
    goalPageSafe * GOALS_PER_PAGE + GOALS_PER_PAGE,
  );

  const detailOkr = detailKr ? cycleOkrs.find(o => o.id === detailKr.okrId) : undefined;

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

  // Check-in aberto a partir do modal de Responsáveis · ao fechar volta pra ele.
  const handleResponsibleCheckIn = (kr: KeyResult) => {
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    const entry = responsibleDetail;
    setResponsibleDetail(null);
    setCheckInReturn(entry ? { kind: 'responsible', entry } : null);
    setCheckInKr(kr);
  };

  // Check-in aberto a partir do modal de detalhe do KR · ao fechar volta pra ele.
  const handleDetailCheckIn = (kr: KeyResult) => {
    if (isCycleClosed) {
      requestBlocked();
      return;
    }
    const prev = detailKr;
    setDetailKr(null);
    setCheckInReturn(prev ? { kind: 'detail', krId: prev.id } : null);
    setCheckInKr(kr);
  };

  // Fecha o check-in e restaura o modal imediatamente anterior, se houver.
  const closeCheckIn = () => {
    const ret = checkInReturn;
    setCheckInKr(null);
    setCheckInReturn(null);
    if (ret?.kind === 'responsible') {
      setResponsibleDetail(ret.entry);
    } else if (ret?.kind === 'detail') {
      // Reabre com o KR fresco do contexto (currentValue já atualizado pós check-in).
      setDetailKr(krs.find(k => k.id === ret.krId) ?? null);
    }
  };

  return (
    <div className={`${styles.body} ${isCycleClosed ? hierarchyStyles.dimmed : ''}`.trim()}>
      <div className={styles.topGrid}>
        <div className={styles.card}>
          <OverviewSection
            title="Saúde do Ciclo"
            subtitle="Média de OKRs organizacionais"
            tone="brand"
            trailing={<span className={styles.cyclePill}>{activeCycle.name}</span>}
          />
          {isV7 ? (
            <BurnUpChartV7 cycle={activeCycle} currentProgress={cycleProgress} />
          ) : (
            <BurnUpChart cycle={activeCycle} currentProgress={cycleProgress} />
          )}
        </div>

        <div className={styles.card}>
          <OverviewSection
            title="Status de atualização por time"
            subtitle="% de KRs atualizados na última semana"
            tone="warn"
            trailing={
              totalTeamPages > 1 ? (
                <div className={styles.teamPager}>
                  <button
                    type="button"
                    className={styles.teamPagerButton}
                    onClick={() => setTeamPage(p => Math.max(0, p - 1))}
                    disabled={teamPageSafe === 0}
                    aria-label="Página anterior"
                  >
                    <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <span className={styles.teamPagerLabel}>
                    {teamPageSafe + 1} / {totalTeamPages}
                  </span>
                  <button
                    type="button"
                    className={styles.teamPagerButton}
                    onClick={() => setTeamPage(p => Math.min(totalTeamPages - 1, p + 1))}
                    disabled={teamPageSafe >= totalTeamPages - 1}
                    aria-label="Próxima página"
                  >
                    <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              ) : undefined
            }
          />
          <TeamStatusList teams={pagedTeams} animate={isV7} />
        </div>
      </div>

      {showResponsiblesSection && (
        <div className={styles.responsiblesGrid}>
          <div className={styles.card}>
            <OverviewSection
              title="Responsáveis por KRs sem atualização"
              subtitle="KRs sem atualização agrupados por colaborador responsável"
              tone="warn"
              trailing={
                totalResponsiblePages > 1 ? (
                  <div className={styles.teamPager}>
                    <button
                      type="button"
                      className={styles.teamPagerButton}
                      onClick={() => setResponsiblesPage(p => Math.max(0, p - 1))}
                      disabled={responsiblePageSafe === 0}
                      aria-label="Página anterior"
                    >
                      <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <span className={styles.teamPagerLabel}>
                      {responsiblePageSafe + 1} / {totalResponsiblePages}
                    </span>
                    <button
                      type="button"
                      className={styles.teamPagerButton}
                      onClick={() => setResponsiblesPage(p => Math.min(totalResponsiblePages - 1, p + 1))}
                      disabled={responsiblePageSafe >= totalResponsiblePages - 1}
                      aria-label="Próxima página"
                    >
                      <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                ) : undefined
              }
            />
            {responsibles.length === 0 ? (
              <p className={styles.pendingEmpty}>Todos os KRs estão atualizados.</p>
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
          </div>

          <div className={`${styles.card} ${styles.metaCard}`}>
            <OverviewSection
              title="Meta consolidada por colaborador"
              subtitle="Média dos KRs sob responsabilidade direta e indireta"
              tone="brand"
              trailing={
                totalGoalPages > 1 ? (
                  <div className={styles.teamPager}>
                    <button
                      type="button"
                      className={styles.teamPagerButton}
                      onClick={() => setGoalsPage(p => Math.max(0, p - 1))}
                      disabled={goalPageSafe === 0}
                      aria-label="Página anterior"
                    >
                      <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                    <span className={styles.teamPagerLabel}>
                      {goalPageSafe + 1} / {totalGoalPages}
                    </span>
                    <button
                      type="button"
                      className={styles.teamPagerButton}
                      onClick={() => setGoalsPage(p => Math.min(totalGoalPages - 1, p + 1))}
                      disabled={goalPageSafe >= totalGoalPages - 1}
                      aria-label="Próxima página"
                    >
                      <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                ) : undefined
              }
            />
            <ConsolidatedGoalsChart entries={pagedGoals} />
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
        <OverviewSection
          title="KRs sem atualização"
          tone="error"
          trailing={
            viewProfile === 'collaborator' ? undefined : (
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
        {pendingKrs.length === 0 ? (
          <p className={styles.pendingEmpty}>Todos os KRs estão atualizados. Excelente trabalho.</p>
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
                  manager={getManagerForKr(kr, cycleOkrs, cycleKrs)}
                  onCheckIn={() => startCheckIn(kr)}
                  onDetail={() => setDetailKr(kr)}
                />
              );
            })}
          </div>
        )}
      </div>

      <CheckInFormModal
        open={checkInKr !== null}
        onClose={closeCheckIn}
        kr={checkInKr}
      />
      {isV7 ? (
        <KrDetailModalV7
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKr}
          okrs={cycleOkrs}
          krs={cycleKrs}
          onCheckIn={handleDetailCheckIn}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      ) : isV5 ? (
        <KrDetailModalV5
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKr}
          okrs={cycleOkrs}
          krs={cycleKrs}
          onCheckIn={handleDetailCheckIn}
          className={isCycleClosed ? hierarchyStyles.dimmedModal : undefined}
        />
      ) : (
        <KrDetailModal
          open={detailKr !== null}
          onClose={() => setDetailKr(null)}
          kr={detailKr}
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
          pendingKrs={pendingKrs.filter(kr => kr.responsible === responsibleDetail.name)}
          okrs={cycleOkrs}
          onCheckInKr={handleResponsibleCheckIn}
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
