import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { ContentContainer, ModuleHeader, SubHeader } from '@smartleader/ui';
import { useNavigation } from '../../../hooks/useNavigation';
import { EvaluationCyclesPanel } from './components/EvaluationCyclesPanel';
import { MassEvaluationsPanel } from './components/MassEvaluationsPanel';
import { NotMigrated } from './components/NotMigrated';
import {
  EVALUATIONS_TABS,
  EVALUATIONS_TAB_LABELS,
  PERFORMANCE_TABS,
  PERFORMANCE_TAB_LABELS,
  evaluationsTabPath,
  performanceTabPath,
  tabForLeaf,
  type EvaluationsTab,
} from './paths';
import EvaluationDetailView from './views/EvaluationDetailView';
import IndicationsValidationView from './indications/views/IndicationsValidationView';
import type { DashboardProfile } from './rules/dashboard-visibility';
import styles from './PerformanceModule.module.css';

/**
 * Tela do módulo · cabeçalho com as abas do Smartleader atual; só Avaliações tem
 * tela, com as abas de pasta Ciclo avaliativo e Relatórios.
 */
function PerformanceHome({ evaluationsTab = 'cycle' }: { evaluationsTab?: EvaluationsTab }) {
  const { activeSubNavId } = useNavigation();
  const { '*': rest = '' } = useParams();
  const navigate = useNavigate();

  const tab = tabForLeaf(activeSubNavId);
  if (!tab) return <Navigate to={evaluationsTabPath('cycle')} replace />;
  /* Segmento além da aba (ex.: /performance/forms/x) não existe. */
  if (rest.includes('/')) return <Navigate to={performanceTabPath(tab)} replace />;

  const goToTab = (label: string) => {
    const next = PERFORMANCE_TABS.find((item) => PERFORMANCE_TAB_LABELS[item] === label);
    if (next) navigate(performanceTabPath(next));
  };
  const goToEvaluationsTab = (label: string) => {
    const next = EVALUATIONS_TABS.find((item) => EVALUATIONS_TAB_LABELS[item] === label);
    if (next) navigate(evaluationsTabPath(next));
  };

  return (
    <>
      <ModuleHeader
        title="Módulo de Desempenho"
        subtitle="Gerencie avaliações, formulários e PDIs para o desenvolvimento da sua equipe."
        tabs={PERFORMANCE_TABS.map((item) => ({ label: PERFORMANCE_TAB_LABELS[item], active: item === tab }))}
        onTabChange={goToTab}
      />

      <div className={styles.body}>
        {tab === 'evaluations' ? (
          <SubHeader
            variant="tabs"
            tabs={EVALUATIONS_TABS.map((item) => ({
              label: EVALUATIONS_TAB_LABELS[item],
              active: item === evaluationsTab,
            }))}
            onTabClick={goToEvaluationsTab}
          >
            {evaluationsTab === 'cycle' ? (
              <EvaluationCyclesPanel />
            ) : (
              <NotMigrated name={EVALUATIONS_TAB_LABELS[evaluationsTab]} />
            )}
          </SubHeader>
        ) : tab === 'mass-evaluation' ? (
          <ContentContainer>
            <MassEvaluationsPanel />
          </ContentContainer>
        ) : (
          <ContentContainer>
            <NotMigrated name={PERFORMANCE_TAB_LABELS[tab]} />
          </ContentContainer>
        )}
      </div>
    </>
  );
}

/**
 * Desempenho (`/performance/*`). Admin: aba e sub-aba vêm da URL; a avaliação
 * aberta (`evaluations/:evaluationId/…`) é a página "Relatórios: {nome}" com a
 * dashboard. `evaluations/reports` é estático e vence o `:evaluationId`.
 *
 * `evaluations/:evaluationId/indications` é a Validação das Indicações (admin e
 * líder), mais específica que a página da avaliação.
 *
 * Gestor e colaborador: só a página da avaliação, na visão de cada um · a lista
 * deles é a "Avaliação Formal" do módulo de PDI, que o `App` serve em
 * `/performance/evaluations`. A visão vem do perfil da dev-bar.
 */
export default function PerformanceModule({ viewer = 'admin' }: { viewer?: DashboardProfile }) {
  if (viewer !== 'admin') {
    return (
      <Routes>
        {viewer === 'leader' && (
          <Route path="evaluations/:evaluationId/indications" element={<IndicationsValidationView viewer="leader" />} />
        )}
        <Route path="evaluations/:evaluationId/*" element={<EvaluationDetailView viewer={viewer} />} />
        <Route path="*" element={<Navigate to={evaluationsTabPath('cycle')} replace />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route path="evaluations/reports" element={<PerformanceHome evaluationsTab="reports" />} />
      <Route path="evaluations/:evaluationId/indications" element={<IndicationsValidationView />} />
      <Route path="evaluations/:evaluationId/*" element={<EvaluationDetailView />} />
      <Route path="*" element={<PerformanceHome />} />
    </Routes>
  );
}
