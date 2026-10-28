import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Tabs } from '@smartleader/ui';

import { useProfile } from '../../../../hooks/useProfile';
import { EvaluationDashboard } from '../../performance/components/dashboard/EvaluationDashboard';
import { DEFAULT_DASHBOARD_VISIBILITY } from '../../performance/rules/dashboard-visibility';
import { CompetenceResultsTab } from '../components/tracking/CompetenceResultsTab';
import { EvaluatedTab, type Mutate } from '../components/tracking/EvaluatedTab';
import { EvaluatorTab } from '../components/tracking/EvaluatorTab';
import { EMPLOYEES } from '../data/employees';
import { updateEvaluation } from '../data/store';
import { useMassEvaluation } from '../hooks/useMassEvaluations';
import { BASE_PATH } from '../paths';
import { evaluatorIdFor, isManager } from '../rules/current-evaluator';
import { trackingSections, type TrackingSection } from '../rules/access';
import { massDashboardData } from '../rules/dashboard-data';
import { todayIso } from '../rules/format';
import { scopeFor } from '../rules/tracking';
import styles from '../styles/form.module.css';

type Section = TrackingSection;

/* Gestor e colaborador do dashboard único · as mesmas pessoas que os perfis viram no protótipo. */
const VIEWER_IDS = { leader: evaluatorIdFor('leader'), collaborator: evaluatorIdFor('collaborator') };

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'evaluated', label: 'Avaliado' },
  { id: 'evaluators', label: 'Avaliador' },
  { id: 'competences', label: 'Competências' },
];

function isSection(value: string | undefined): value is Section {
  return SECTIONS.some((s) => s.id === value);
}

function trackingPath(id: string, section: Section): string {
  return section === 'dashboard' ? `${BASE_PATH}/${id}/dashboard` : `${BASE_PATH}/${id}/dashboard/${section}`;
}

/* Acompanhamento (`BulkEvaluationDashboardPage` / `BulkEvaluationUserDashboard`).
   Quais abas cada perfil vê mora em `rules/access.ts`. */
export function TrackingView() {
  const { id, section } = useParams();
  const navigate = useNavigate();
  const evaluation = useMassEvaluation(id);
  const { currentProfile } = useProfile();
  const [today] = useState(todayIso);
  const dashboardData = useMemo(
    () => (evaluation ? massDashboardData(evaluation, EMPLOYEES, VIEWER_IDS, today) : null),
    [evaluation, today],
  );

  if (!evaluation) return <Navigate to={BASE_PATH} replace />;

  const manager = isManager(currentProfile);
  const isLeader = currentProfile === 'leader';
  const allowed = trackingSections(manager, isLeader, evaluation);
  const current: Section | undefined = section === undefined ? 'dashboard' : isSection(section) ? section : undefined;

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
          <button type="button" className={styles.back} onClick={() => navigate(BASE_PATH)}>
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
        {/* Dashboard único de Desempenho (o da Formal) com os dados da Massa · o
            colaborador não chega aqui (`trackingSections`). */}
        {current === 'dashboard' && dashboardData && (
          <EvaluationDashboard
            viewer={manager ? 'admin' : 'leader'}
            config={DEFAULT_DASHBOARD_VISIBILITY}
            data={dashboardData}
            viewerIds={VIEWER_IDS}
            today={today}
          />
        )}
        {current === 'evaluated' && <EvaluatedTab evaluation={scoped} manager={manager} onMutate={onMutate} />}
        {current === 'evaluators' && <EvaluatorTab evaluation={scoped} manager={manager} onMutate={onMutate} />}
        {current === 'competences' && <CompetenceResultsTab evaluation={scoped} />}
      </div>
    </div>
  );
}
