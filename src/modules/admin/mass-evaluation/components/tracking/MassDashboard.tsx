import { useMemo, useState } from 'react';

import { DashboardVisibilitySheet } from '../../../performance/components/DashboardVisibilitySheet';
import { EvaluationDashboard } from '../../../performance/components/dashboard/EvaluationDashboard';
import {
  loadDashboardVisibility,
  loadGlobalDashboardVisibility,
  recordDashboardVisibilityEvent,
  saveDashboardVisibility,
} from '../../../performance/data/dashboard-visibility';
import type { ViewerIds } from '../../../performance/rules/dashboard';
import {
  buildSavedEvent,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../../../performance/rules/dashboard-visibility';
import { EMPLOYEES, findEmployee } from '../../data/employees';
import { useMassEvaluations } from '../../hooks/useMassEvaluations';
import {
  MASS_DASHBOARD_PROFILES,
  finishedCyclesOf,
  massDashboardData,
  previousCycleOf,
} from '../../rules/dashboard-data';
import { todayIso } from '../../rules/format';
import {
  applyFilters,
  describeFilters,
  emptyDashboardFilters,
  filterCount,
  type DashboardFilters,
} from '../../rules/tracking';
import type { MassEvaluation } from '../../types';
import { DashboardFiltersSheet } from './DashboardFiltersSheet';

/* Na Massa o colaborador não vê o dashboard (`trackingSections`) · o controle de
   visualização só lista admin e gestor. */

interface MassDashboardProps {
  evaluation: MassEvaluation;
  viewer: Extract<DashboardProfile, 'admin' | 'leader'>;
  viewerIds: ViewerIds;
  canConfigure: boolean;
}

/** Pessoas da hierarquia do gestor · as avaliações que ele faz e as feitas pela equipe dele. */
function leaderScopeIds(evaluation: MassEvaluation, leaderId: string): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const relationship of evaluation.relationships) {
    const evaluator = findEmployee(relationship.evaluatorId);
    if (relationship.evaluatorId === leaderId || evaluator?.leaderId === leaderId) {
      ids.add(relationship.evaluatorId);
      ids.add(relationship.evaluatedId);
    }
  }
  return ids;
}

/**
 * Aba Dashboard da Massa no dashboard único de Desempenho · o `EvaluationDashboard`
 * da Formal com os dados do adaptador. Os filtros da Massa recortam as relações
 * antes do adaptador, então valem para todos os blocos. A visibilidade segue o
 * padrão da Massa ou a exceção desta avaliação, como na Formal.
 */
export function MassDashboard({ evaluation, viewer, viewerIds, canConfigure }: MassDashboardProps) {
  const [today] = useState(todayIso);
  const [filters, setFilters] = useState<DashboardFilters>(emptyDashboardFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibility, setVisibility] = useState<DashboardVisibilityConfig>(() => loadDashboardVisibility('mass', evaluation.id));
  const [draft, setDraft] = useState<DashboardVisibilityConfig>(visibility);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const all = useMassEvaluations();
  const previous = useMemo(() => previousCycleOf(evaluation, all), [evaluation, all]);
  const finished = useMemo(() => finishedCyclesOf(evaluation, all), [evaluation, all]);

  /* Os filtros recortam o ciclo atual e os comparados, senão as comparações juntam populações diferentes. */
  const data = useMemo(
    () =>
      massDashboardData(
        applyFilters(evaluation, filters, findEmployee),
        EMPLOYEES,
        viewerIds,
        today,
        {
          previous: previous ? applyFilters(previous, filters, findEmployee) : null,
          segment: { full: evaluation, label: describeFilters(filters, findEmployee) },
          finished: finished.map((cycle) => applyFilters(cycle, filters, findEmployee)),
        },
      ),
    [evaluation, previous, finished, filters, viewerIds, today],
  );

  function openSettings() {
    setDraft(visibility);
    setSettingsOpen(true);
  }

  function saveSettings() {
    recordDashboardVisibilityEvent(buildSavedEvent('mass', evaluation.id, visibility, draft));
    saveDashboardVisibility('mass', evaluation.id, draft);
    setVisibility(draft);
    setSettingsOpen(false);
  }

  return (
    <>
      {/* Dentro do painel da sub-aba Overview, como na Formal · `key` prefixada pelo
          mesmo motivo da Formal: irmãos que trocam com o perfil. */}
      <EvaluationDashboard
        key={`dashboard-${viewer}`}
        viewer={viewer}
        config={visibility}
        data={data}
        viewerIds={viewerIds}
        today={today}
        onConfigure={canConfigure ? openSettings : undefined}
        onOpenFilters={() => setFiltersOpen(true)}
        activeFilterCount={filterCount(filters)}
      />
      {canConfigure && (
        <DashboardVisibilitySheet
          key={`settings-${viewer}`}
          defaultProfile={viewer}
          profiles={MASS_DASHBOARD_PROFILES}
          scope={{ kind: 'evaluation', globalConfig: loadGlobalDashboardVisibility('mass') }}
          capabilities={data.capabilities}
          open={settingsOpen}
          saved={visibility}
          draft={draft}
          onDraftChange={setDraft}
          onSave={saveSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {filtersOpen && (
        <DashboardFiltersSheet
          evaluation={evaluation}
          scopeIds={viewer === 'leader' ? leaderScopeIds(evaluation, viewerIds.leader) : undefined}
          applied={filters}
          onApply={(next) => {
            setFilters(next);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </>
  );
}
