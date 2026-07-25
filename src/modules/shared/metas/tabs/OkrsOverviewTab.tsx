import { useEffect, useRef, useState } from 'react';
import { Button, Notification, Pagination } from '@smartleader/ui';
import { Funnel } from 'lucide-react';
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

interface OkrsOverviewTabProps {
  /** Redireciona à tab OKR após criar o ciclo no empty-state (criar OKRs). */
  onCycleCreated?: () => void;
}

export default function OkrsOverviewTab({ onCycleCreated }: OkrsOverviewTabProps) {
  const { activeCycle, okrs, krs, reopenCycle, deletedOkrIds } = useMetas();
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
  const [responsiblesPage, setResponsiblesPage] = useState(0);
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

  // Base de CÁLCULO · conta OKRs/KRs ativos E encerrados (resultado congelado segue
  // contabilizado · card OKR V2). Só exclui os soft-deleted.
  const calcOkrs = okrs.filter(o => o.cycleId === activeCycle.id && !deletedOkrIds.has(o.id));
  const calcKrs = krs.filter(kr => calcOkrs.some(o => o.id === kr.okrId));
  // Base ATIVA · alimenta saúde de atualização e listas de pendência (encerrado não
  // pede atualização, então fica de fora dessas · só dos cálculos de resultado entra).
  const cycleOkrs = calcOkrs.filter(o => o.active);
  const cycleKrs = calcKrs.filter(kr => kr.active && cycleOkrs.some(o => o.id === kr.okrId));
  const parentKrs = filterParentKrs(cycleKrs);
  // Progresso real do ciclo · mesma conta do anel da tela OKR (fonte única) · conta
  // encerrados (base de cálculo).
  const cycleProgress = computeCycleProgress(calcOkrs, calcKrs);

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
  // Pendências são por KR FOLHA · o KR de origem (com desdobramentos) não faz check-in;
  // quem aparece em "KRs sem atualização" e "Responsáveis" são os sub-KRs/folhas.
  const leafKrs = filterLeafKrs(cycleKrs);
  const pendingBaseKrs = overviewKrIds
    ? leafKrs.filter(kr => overviewKrIds.has(kr.id))
    : leafKrs;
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

  // Meta consolidada por colaborador (gráfico) · resultado · conta encerrados (base
  // de cálculo) · paginação de 5.
  const consolidatedGoals = computeConsolidatedGoals(viewProfile, calcOkrs, calcKrs);
  const GOALS_PER_PAGE = 5;
  const totalGoalPages = Math.max(1, Math.ceil(consolidatedGoals.length / GOALS_PER_PAGE));
  const goalPageSafe = Math.min(goalsPage, totalGoalPages - 1);
  const pagedGoals = consolidatedGoals.slice(
    goalPageSafe * GOALS_PER_PAGE,
    goalPageSafe * GOALS_PER_PAGE + GOALS_PER_PAGE,
  );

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
          />
          <TeamStatusList teams={pagedTeams} animate={isV7} />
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
      </div>

      {showResponsiblesSection && (
        <div className={styles.responsiblesGrid}>
          <div className={styles.card}>
            <OverviewSection
              title="Responsáveis por KRs sem atualização"
              subtitle="KRs sem atualização agrupados por colaborador responsável"
              tone="warn"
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
            {totalResponsiblePages > 1 && (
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
            />
            <ConsolidatedGoalsChart entries={pagedGoals} />
            {totalGoalPages > 1 && (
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
          pendingKrs={pendingKrs.filter(kr => kr.responsible === responsibleDetail.name)}
          okrs={cycleOkrs}
          onCheckInKr={handleResponsibleCheckIn}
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
