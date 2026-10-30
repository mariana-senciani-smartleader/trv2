import { Navigate, useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { SubHeader, Tabs } from '@smartleader/ui';

import { useProfile } from '../../../../hooks/useProfile';
import { loadDashboardVisibility } from '../../performance/data/dashboard-visibility';
import { canConfigureDashboard, evaluatedTabAccess } from '../../performance/rules/dashboard-visibility';
import { CompetenceResultsTab } from '../components/tracking/CompetenceResultsTab';
import { EvaluatedTab, type Mutate } from '../components/tracking/EvaluatedTab';
import { EvaluatorTab } from '../components/tracking/EvaluatorTab';
import { MassDashboard } from '../components/tracking/MassDashboard';
import { ReportsTab } from '../components/tracking/ReportsTab';
import { EMPLOYEES } from '../data/employees';
import { updateEvaluation } from '../data/store';
import { useMassEvaluation } from '../hooks/useMassEvaluations';
import { BASE_PATH, MEMBER_LIST_PATH } from '../paths';
import { evaluatorIdFor, isManager } from '../rules/current-evaluator';
import { trackingSections, type TrackingSection } from '../rules/access';
import { scopeFor } from '../rules/tracking';
import styles from '../styles/form.module.css';

type Section = TrackingSection;

/* Gestor e colaborador do dashboard único · as mesmas pessoas que os perfis viram no protótipo. */
const VIEWER_IDS = { leader: evaluatorIdFor('leader'), collaborator: evaluatorIdFor('collaborator') };

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'dashboard', label: 'Resultados' },
  { id: 'evaluated', label: 'Avaliado' },
  { id: 'evaluators', label: 'Avaliador' },
  { id: 'competences', label: 'Competências' },
];

/* Sub-abas de Resultados, como na Formal · o Overview é o dashboard. */
type ResultsTab = 'overview' | 'reports';

const RESULTS_TABS: { id: ResultsTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'reports', label: 'Relatórios' },
];

function isSection(value: string | undefined): value is Section {
  return SECTIONS.some((s) => s.id === value);
}

function trackingPath(id: string, section: Section): string {
  return section === 'dashboard' ? `${BASE_PATH}/${id}/dashboard` : `${BASE_PATH}/${id}/dashboard/${section}`;
}

function resultsPath(id: string, tab: ResultsTab): string {
  return tab === 'overview' ? trackingPath(id, 'dashboard') : `${BASE_PATH}/${id}/dashboard/${tab}`;
}

/* Acompanhamento (`BulkEvaluationDashboardPage` / `BulkEvaluationUserDashboard`).
   Quais abas cada perfil vê mora em `rules/access.ts`. */
export function TrackingView() {
  const { id, section } = useParams();
  const navigate = useNavigate();
  const evaluation = useMassEvaluation(id);
  const { currentProfile } = useProfile();
  const manager = isManager(currentProfile);
  const listPath = manager ? BASE_PATH : MEMBER_LIST_PATH;
  if (!evaluation) return <Navigate to={listPath} replace />;

  const isLeader = currentProfile === 'leader';
  const allowed = trackingSections(manager, isLeader, evaluation);
  /* `dashboard/reports` é a sub-aba Relatórios de Resultados, não uma aba. */
  const resultsTab: ResultsTab = section === 'reports' ? 'reports' : 'overview';
  const current: Section | undefined =
    section === undefined || section === 'reports' ? 'dashboard' : isSection(section) ? section : undefined;

  if (!current || !allowed.includes(current)) {
    return <Navigate to={trackingPath(evaluation.id, allowed[0])} replace />;
  }

  const scoped = scopeFor(evaluation, { manager, employeeId: evaluatorIdFor(currentProfile) }, EMPLOYEES);
  const onMutate: Mutate = (update) => updateEvaluation(evaluation.id, update);
  const tabs = SECTIONS.filter((s) => allowed.includes(s.id));

  return (
    <div>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <button type="button" className={styles.back} onClick={() => navigate(listPath)}>
            <ArrowLeft size={16} />
            Voltar para a lista de avaliações em massa
          </button>
          <div>
            <h1 className={styles.title}>Relatórios: {evaluation.name}</h1>
            <p className={styles.heroSubtitle}>Acompanhe o andamento da avaliação e gere os relatórios</p>
          </div>
        </div>
      </div>

      <div className={styles.tabsCard}>
        <div className={styles.tabsCardInner}>
          <Tabs
            items={tabs.map((t) => ({ label: t.label }))}
            value={tabs.find((t) => t.id === current)?.label}
            onChange={(label) => {
              const next = tabs.find((t) => t.label === label);
              if (next) navigate(trackingPath(evaluation.id, next.id));
            }}
          />
        </div>
      </div>

      <div className={styles.bodyPlain}>
        {/* Resultados > Overview (dashboard único de Desempenho com os dados da
            Massa) e Relatórios (no lugar do botão "Ações" da produção), como na
            Formal · o colaborador não chega aqui (`trackingSections`). */}
        {current === 'dashboard' && (
          <SubHeader
            variant="tabs"
            tabs={RESULTS_TABS.map((t) => ({ label: t.label, active: t.id === resultsTab }))}
            onTabClick={(label) => {
              const next = RESULTS_TABS.find((t) => t.label === label);
              if (next) navigate(resultsPath(evaluation.id, next.id));
            }}
          >
            {resultsTab === 'overview' ? (
              <MassDashboard
                key={evaluation.id}
                evaluation={evaluation}
                viewer={manager ? 'admin' : 'leader'}
                viewerIds={VIEWER_IDS}
                canConfigure={canConfigureDashboard(currentProfile)}
              />
            ) : (
              <ReportsTab manager={manager} />
            )}
          </SubHeader>
        )}
        {current === 'evaluated' && (
          <EvaluatedTab
            evaluation={scoped}
            manager={manager}
            scores={evaluatedTabAccess(loadDashboardVisibility('mass', evaluation.id), currentProfile)}
            onMutate={onMutate}
          />
        )}
        {current === 'evaluators' && <EvaluatorTab evaluation={scoped} manager={manager} onMutate={onMutate} />}
        {current === 'competences' && <CompetenceResultsTab evaluation={scoped} />}
      </div>
    </div>
  );
}
