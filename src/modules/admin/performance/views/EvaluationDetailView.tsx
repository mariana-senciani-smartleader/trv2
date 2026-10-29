import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button, ContentContainer, Icon, ModuleHeader, Select, SubHeader } from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import { DashboardVisibilitySheet } from '../components/DashboardVisibilitySheet';
import { NotMigrated } from '../components/NotMigrated';
import { EvaluationDashboard } from '../components/dashboard/EvaluationDashboard';
import { EvaluationReports } from '../components/reports/EvaluationReports';
import { getEvaluationDashboard } from '../data/dashboard';
import {
  loadDashboardVisibility,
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
  DASHBOARD_PROFILES,
  DASHBOARD_PROFILE_LABELS,
  buildSavedEvent,
  canConfigureDashboard,
  parseDashboardProfile,
  type DashboardProfile,
  type DashboardVisibilityConfig,
} from '../rules/dashboard-visibility';
import { parseReportId } from '../rules/reports';
import styles from '../PerformanceModule.module.css';

const VIEW_PARAM = 'view';

const VIEWER_OPTIONS = DASHBOARD_PROFILES.map((profile) => ({
  value: profile,
  label: DASHBOARD_PROFILE_LABELS[profile],
}));

interface OverviewTabProps {
  evaluationId: string;
  viewer: DashboardProfile;
  today: string;
  canConfigure: boolean;
}

/**
 * Resultados > Overview com a configuração de visibilidade DESTA avaliação (cada
 * ciclo tem a sua). O botão Configurações da dashboard abre o painel direto; o
 * rascunho nasce do salvo a cada abertura e o salvo vale na hora pra dashboard.
 */
function OverviewTab({ evaluationId, viewer, today, canConfigure }: OverviewTabProps) {
  const [visibility, setVisibility] = useState<DashboardVisibilityConfig>(() => loadDashboardVisibility(evaluationId));
  const [draft, setDraft] = useState<DashboardVisibilityConfig>(visibility);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const data = getEvaluationDashboard();

  function openSettings() {
    setDraft(visibility);
    setSettingsOpen(true);
  }

  function saveSettings() {
    recordDashboardVisibilityEvent(buildSavedEvent(evaluationId, visibility, draft));
    saveDashboardVisibility(evaluationId, draft);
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
 * "Visualizar como" (`?view=leader|collaborator`) mostra a dashboard na visão de
 * cada perfil, com a configuração de visibilidade salva aplicada.
 *
 * Com `viewer` fixo (o gestor abrindo pelo "Acompanhar" da lista dele), a tela é
 * a dele: sem o seletor de perfil e sem o `?view`.
 */
export default function EvaluationDetailView({ viewer: fixedViewer }: { viewer?: DashboardProfile }) {
  const { evaluationId = '', '*': rest = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentProfile } = useProfile();
  const [today] = useState(() => todayIso(new Date()));

  const evaluation = EVALUATIONS.find((item) => item.id === evaluationId);
  if (!evaluation) return <Navigate to={evaluationsTabPath('cycle')} replace />;

  const [sectionParam, tabParam, extra] = rest.split('/').filter(Boolean);
  const section = parseEvaluationSection(sectionParam);
  const tab = section === 'results' ? parseResultsTab(tabParam) : undefined;
  /* `results/reports/{relatório}` abre um relatório da Central; o resto não tem 3º segmento. */
  const reportId = tab === 'reports' ? parseReportId(extra) : undefined;
  const invalid =
    !section ||
    (extra !== undefined && !reportId) ||
    (section === 'results' ? !tab : tabParam !== undefined);
  if (invalid) return <Navigate to={evaluationResultsPath(evaluation.id)} replace />;

  const viewer: DashboardProfile =
    fixedViewer ?? parseDashboardProfile(searchParams.get(VIEW_PARAM) ?? '') ?? 'admin';
  /* Troca de aba mantém o "Visualizar como" escolhido. */
  const go = (pathname: string) => navigate({ pathname, search: searchParams.toString() });

  function handleViewerChange(value: string) {
    const next = parseDashboardProfile(value) ?? 'admin';
    setSearchParams(next === 'admin' ? {} : { [VIEW_PARAM]: next }, { replace: true });
  }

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
        titleTrailing={
          !fixedViewer && (
            <div className={styles.viewAs}>
              <Select
                id="dashboard-view-as"
                size="sm"
                ariaLabel="Visualizar como"
                searchable={false}
                options={VIEWER_OPTIONS}
                value={viewer}
                triggerText={`Visualizar como: ${DASHBOARD_PROFILE_LABELS[viewer]}`}
                onChange={handleViewerChange}
              />
            </div>
          )
        }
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
                viewer={viewer}
                today={today}
                canConfigure={canConfigureDashboard(currentProfile)}
              />
            ) : (
              <EvaluationReports evaluationId={evaluation.id} viewer={viewer} reportId={reportId} />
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
