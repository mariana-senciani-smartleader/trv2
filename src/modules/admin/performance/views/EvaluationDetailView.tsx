import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Button, ContentContainer, Icon, ModuleHeader, SubHeader } from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import { DashboardVisibilitySheet } from '../components/DashboardVisibilitySheet';
import { NotMigrated } from '../components/NotMigrated';
import { EvaluationDashboard } from '../components/dashboard/EvaluationDashboard';
import { EvaluationReports } from '../components/reports/EvaluationReports';
import { getEvaluationDashboard } from '../data/dashboard';
import {
  loadDashboardVisibility,
  loadGlobalDashboardVisibility,
  recordDashboardVisibilityEvent,
  saveDashboardVisibility,
} from '../data/dashboard-visibility';
import { EVALUATIONS } from '../data/evaluations';
import {
  EVALUATION_SECTIONS,
  EVALUATION_SECTION_LABELS,
  RESULTS_TABS,
  RESULTS_TAB_LABELS,
  evaluationResultsPath,
  evaluationSectionPath,
  evaluationsTabPath,
  parseEvaluationSection,
  parseResultsTab,
} from '../paths';
import { todayIso } from '../rules/dashboard';
import {
  buildSavedEvent,
  canConfigureDashboard,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import styles from '../PerformanceModule.module.css';

interface OverviewTabProps {
  evaluationId: string;
  evaluationName: string;
  viewer: DashboardProfile;
  today: string;
  canConfigure: boolean;
}

/**
 * Resultados > Overview com a visibilidade DESTA avaliação: o padrão global da
 * Formal (Configurações da lista) ou a exceção salva aqui. O botão Configurações
 * da dashboard abre o painel direto; o rascunho nasce do salvo a cada abertura e
 * o salvo vale na hora pra dashboard.
 */
function OverviewTab({ evaluationId, evaluationName, viewer, today, canConfigure }: OverviewTabProps) {
  const [visibility, setVisibility] = useState<DashboardVisibilityConfig>(() => loadDashboardVisibility('formal', evaluationId));
  const [draft, setDraft] = useState<DashboardVisibilityConfig>(visibility);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const data = useMemo(() => getEvaluationDashboard(evaluationId, evaluationName), [evaluationId, evaluationName]);

  function openSettings() {
    setDraft(visibility);
    setSettingsOpen(true);
  }

  function saveSettings() {
    recordDashboardVisibilityEvent(buildSavedEvent('formal', evaluationId, visibility, draft));
    saveDashboardVisibility('formal', evaluationId, draft);
    setVisibility(draft);
    setSettingsOpen(false);
  }

  return (
    <>
      {/* `key` zera filtros e agrupamento ao trocar de perfil · prefixada porque o
          painel abaixo é irmão e também troca com o perfil (keys iguais entre
          irmãos deixam a dashboard antiga no DOM). */}
      <EvaluationDashboard
        key={`dashboard-${viewer}`}
        viewer={viewer}
        config={visibility}
        data={data}
        today={today}
        onConfigure={canConfigure ? openSettings : undefined}
      />
      {canConfigure && (
        /* Abre no perfil que está em "Visualizar como". */
        <DashboardVisibilitySheet
          key={`settings-${viewer}`}
          defaultProfile={viewer}
          scope={{ kind: 'evaluation', globalConfig: loadGlobalDashboardVisibility('formal') }}
          capabilities={data.capabilities}
          open={settingsOpen}
          saved={visibility}
          draft={draft}
          onDraftChange={setDraft}
          onSave={saveSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}

/**
 * Página da avaliação ("Relatórios: {nome}") · `DashboardPage.vue` do legado.
 * Resultados > Overview é a dashboard e Relatórios é o catálogo da produção; o
 * resto abre o aviso de não migrado.
 * A visão é a do perfil da dev-bar (`PerformanceRoute` passa o `viewer`): admin
 * por padrão, gestor e colaborador abrindo pela lista deles. O seletor
 * "Visualizar como" saiu (29/10/2026) · a troca de perfil é pela dev-bar.
 */
export default function EvaluationDetailView({ viewer: fixedViewer }: { viewer?: DashboardProfile }) {
  const { evaluationId = '', '*': rest = '' } = useParams();
  const navigate = useNavigate();
  const { currentProfile } = useProfile();
  const [today] = useState(() => todayIso(new Date()));

  const evaluation = EVALUATIONS.find((item) => item.id === evaluationId);
  if (!evaluation) return <Navigate to={evaluationsTabPath('cycle')} replace />;

  const [sectionParam, tabParam, extra] = rest.split('/').filter(Boolean);
  const section = parseEvaluationSection(sectionParam);
  const tab = section === 'results' ? parseResultsTab(tabParam) : undefined;
  const invalid = !section || extra !== undefined || (section === 'results' ? !tab : tabParam !== undefined);
  if (invalid) return <Navigate to={evaluationResultsPath(evaluation.id)} replace />;

  const viewer: DashboardProfile = fixedViewer ?? 'admin';
  const go = (pathname: string) => navigate(pathname);

  return (
    <>
      <ModuleHeader
        leading={
          <Button
            variant="link-gray"
            size="sm"
            underline="hover"
            iconLeading={<Icon name="arrow-left" size={16} />}
            onClick={() => navigate(evaluationsTabPath('cycle'))}
          >
            Voltar para a Lista de Avaliações
          </Button>
        }
        title={`Relatórios: ${evaluation.name}`}
        subtitle="Acompanhe o andamento da avaliação e gere os relatórios"
        tabs={EVALUATION_SECTIONS.map((item) => ({ label: EVALUATION_SECTION_LABELS[item], active: item === section }))}
        onTabChange={(label) => {
          const next = EVALUATION_SECTIONS.find((item) => EVALUATION_SECTION_LABELS[item] === label);
          if (next) go(next === 'results' ? evaluationResultsPath(evaluation.id) : evaluationSectionPath(evaluation.id, next));
        }}
      />

      <div className={styles.body}>
        {section === 'results' && tab ? (
          <SubHeader
            variant="tabs"
            tabs={RESULTS_TABS.map((item) => ({ label: RESULTS_TAB_LABELS[item], active: item === tab }))}
            onTabClick={(label) => {
              const next = RESULTS_TABS.find((item) => RESULTS_TAB_LABELS[item] === label);
              if (next) go(evaluationResultsPath(evaluation.id, next));
            }}
          >
            {tab === 'overview' ? (
              /* `key` por avaliação · a configuração e o rascunho são de cada ciclo. */
              <OverviewTab
                key={evaluation.id}
                evaluationId={evaluation.id}
                evaluationName={evaluation.name}
                viewer={viewer}
                today={today}
                canConfigure={canConfigureDashboard(currentProfile)}
              />
            ) : (
              <EvaluationReports viewer={viewer} />
            )}
          </SubHeader>
        ) : (
          <ContentContainer>
            <NotMigrated name={EVALUATION_SECTION_LABELS[section]} />
          </ContentContainer>
        )}
      </div>
    </>
  );
}
