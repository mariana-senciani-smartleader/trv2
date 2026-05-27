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
  filterParentKrs,
  type ResponsibleEntry,
} from '../logic/overview';
import { overviewVisibleKrIds } from '../logic/visibility';
import { getTeamLabel } from '../logic/teams';
import BurnUpChart from '../components/BurnUpChart';
import BurnUpChartV7 from '../components/BurnUpChartV7';
import OverviewSection from '../components/OverviewSection';
import PendingKrCard from '../components/PendingKrCard';
import ResponsiblePendingCard from '../components/ResponsiblePendingCard';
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
  const [blockedModalOpen, setBlockedModalOpen] = useState(false);
  const [lockedModalOpen, setLockedModalOpen] = useState(false);
  const [teamPage, setTeamPage] = useState(0);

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
  const responsibles = computeResponsibleMap(pendingKrs, cycleOkrs);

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

  const handleResponsibleCheckIn = (kr: KeyResult) => {
    setResponsibleDetail(null);
    startCheckIn(kr);
  };

  const handleDetailCheckIn = (kr: KeyResult) => {
    setDetailKr(null);
    startCheckIn(kr);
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
            <BurnUpChartV7 cycle={activeCycle} />
          ) : (
            <BurnUpChart cycle={activeCycle} />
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

      <div className={styles.card}>
        <OverviewSection
          title="KRs sem atualização"
          tone="error"
          trailing={
            <Button
              variant="secondary"
              size="sm"
              iconLeading={<Funnel size={16} strokeWidth={2} />}
              disabled
            >
              Filtro Smart
            </Button>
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
                  isV7={isV7}
                  teamLabel={okr ? getTeamLabel(okr, cycleOkrs) : undefined}
                  onCheckIn={() => startCheckIn(kr)}
                  onDetail={() => setDetailKr(kr)}
                />
              );
            })}
          </div>
        )}
      </div>

      {showResponsiblesSection && responsibles.length > 0 && (
        <div className={styles.card}>
          <OverviewSection
            title="Responsáveis por KRs sem atualização"
            tone="warn"
          />
          <div className={styles.pendingList}>
            {responsibles.map(entry => (
              <ResponsiblePendingCard
                key={entry.key}
                entry={entry}
                onDetail={() => setResponsibleDetail(entry)}
              />
            ))}
          </div>
        </div>
      )}

      <CheckInFormModal
        open={checkInKr !== null}
        onClose={() => setCheckInKr(null)}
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
          team={responsibleDetail.team}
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
