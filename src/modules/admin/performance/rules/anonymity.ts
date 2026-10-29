/**
 * Anonimização (US-05) · TypeScript puro. Recorte com menos de `MIN_GROUP_SIZE`
 * avaliados não mostra resultado em nenhum bloco: notas e percentuais viram
 * `null` nos cards, no ciclo anterior, no histórico e no comparativo. O
 * andamento (quantas avaliações, quem está pendente) continua visível, porque
 * não expõe nota de ninguém.
 */
import {
  MIN_GROUP_SIZE,
  type CycleSnapshot,
  type EvaluationDashboardData,
  type HistoryCycle,
  type ScopeSummary,
  type SegmentComparison,
  type SegmentGroupResult,
} from '../data/dashboard';

/** O recorte é pequeno demais para mostrar resultado? */
export function isTooSmall(evaluatedCount: number): boolean {
  return evaluatedCount > 0 && evaluatedCount < MIN_GROUP_SIZE;
}

function hideSummary(summary: ScopeSummary): ScopeSummary {
  return { ...summary, averagePercent: null, competencePercent: null, behaviorPercent: null };
}

function hideSnapshot(snapshot: CycleSnapshot): CycleSnapshot {
  return { ...snapshot, averagePercent: null, competencePercent: null, behaviorPercent: null };
}

function hideCycle(cycle: HistoryCycle): HistoryCycle {
  return {
    ...cycle,
    scopes: {
      admin: hideSnapshot(cycle.scopes.admin),
      leader: hideSnapshot(cycle.scopes.leader),
      collaborator: hideSnapshot(cycle.scopes.collaborator),
    },
    leaderScopes: { mine: hideSnapshot(cycle.leaderScopes.mine), team: hideSnapshot(cycle.leaderScopes.team) },
  };
}

function hideGroups(groups: SegmentComparison['groups']): SegmentComparison['groups'] {
  const hide = (list: readonly SegmentGroupResult[]) => list.map((group) => ({ ...group, averagePercent: null }));
  return {
    area: hide(groups.area),
    jobRole: hide(groups.jobRole),
    unit: hide(groups.unit),
    board: hide(groups.board),
    regional: hide(groups.regional),
    leader: hide(groups.leader),
  };
}

/** Os dados da dashboard sem nenhum resultado do recorte · marca `resultsHidden`. */
export function hideResults(data: EvaluationDashboardData): EvaluationDashboardData {
  return {
    ...data,
    resultsHidden: true,
    scopes: {
      admin: hideSummary(data.scopes.admin),
      leader: hideSummary(data.scopes.leader),
      collaborator: hideSummary(data.scopes.collaborator),
    },
    leaderScopes: { mine: hideSummary(data.leaderScopes.mine), team: hideSummary(data.leaderScopes.team) },
    previousCycle: data.previousCycle && {
      ...data.previousCycle,
      scopes: {
        admin: hideSnapshot(data.previousCycle.scopes.admin),
        leader: hideSnapshot(data.previousCycle.scopes.leader),
        collaborator: hideSnapshot(data.previousCycle.scopes.collaborator),
      },
      leaderScopes: {
        mine: hideSnapshot(data.previousCycle.leaderScopes.mine),
        team: hideSnapshot(data.previousCycle.leaderScopes.team),
      },
    },
    cycleHistory: {
      current: hideCycle(data.cycleHistory.current),
      finished: data.cycleHistory.finished.map(hideCycle),
    },
    segmentComparison: data.segmentComparison && {
      ...data.segmentComparison,
      segmentPercent: null,
      groups: hideGroups(data.segmentComparison.groups),
    },
  };
}
