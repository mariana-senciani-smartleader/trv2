import { useMemo } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ContentContainer, EmptyState, Icon, SubHeader } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useProfile } from '../../../../hooks/useProfile';
import { ReportsPanel } from '../components/ReportsPanel';
import { ActionPlanPanel } from '../components/action-plan/ActionPlanPanel';
import { SurveyHero } from '../components/SurveyHero';
import { SurveyUnavailable } from '../components/SurveyUnavailable';
import { getSurveyDetail } from '../data/surveys';
import {
  RESULTS_TABS,
  RESULTS_TAB_LABELS,
  SURVEY_SECTION_LABELS,
  parseReportId,
  parseResultsTab,
  parseSurveySection,
  surveyResultsPath,
  surveySectionPath,
  type ResultsTab,
  type SurveySection,
} from '../paths';
import styles from './SurveyDetailView.module.css';

/** Aba que ainda não foi migrada · existe pra estrutura da tela ficar inteira. */
function NotMigrated({ name }: { name: string }) {
  return (
    <EmptyState
      icon={<Icon name="tool-02" size={24} />}
      title={`${name} ainda não está no Nutshell`}
      subtitle="Neste protótipo, só Resultados > Relatórios e Resultados > Plano de ação foram construídos."
    />
  );
}

/**
 * Tela da pesquisa (detalhe) · Resultados > Relatórios do Smartleader atual, com o
 * relatório novo no topo da lista e aberto dentro da própria aba, e Resultados >
 * Plano de ação (card 86ajjn4zq). Aba, sub-aba, relatório e plano abertos vêm da
 * URL; o que não foi migrado abre um aviso no lugar do conteúdo.
 */
export default function SurveyDetailView() {
  const { surveyId = '', section: sectionParam, tab: tabParam, itemId: itemParam } = useParams();
  const { currentProfile } = useProfile();
  const { navigateTo } = useNavigation();
  const navigate = useNavigate();
  const result = useMemo(() => getSurveyDetail(surveyId, currentProfile), [surveyId, currentProfile]);

  if (result.status !== 'ok') return <SurveyUnavailable reason={result.status} />;

  const { detail, reportsAccess } = result;
  /* Cenário 3 do card: sem acesso ao relatório, o Gestor não vê a aba Relatórios. */
  const resultsTabs = RESULTS_TABS.filter((tab) => tab !== 'reports' || reportsAccess.granted);
  const defaultTab: ResultsTab = reportsAccess.granted ? 'reports' : 'overview';

  const section = parseSurveySection(sectionParam);
  const tab = parseResultsTab(tabParam);
  /* O 4º segmento é o relatório aberto (Relatórios) ou o plano aberto (Plano de ação). */
  const reportId = section === 'results' && tab === 'reports' ? parseReportId(itemParam) : undefined;
  const planId = section === 'results' && tab === 'action-plan' ? itemParam : undefined;
  /* Fora dessas duas abas, ou com relatório desconhecido, o segmento não vale. */
  const itemMisplaced = itemParam !== undefined && !reportId && !planId;
  if (!section || (section === 'results' && (!tab || !resultsTabs.includes(tab))) || itemMisplaced) {
    return <Navigate to={surveyResultsPath(surveyId, defaultTab)} replace />;
  }

  const goToSection = (next: SurveySection) =>
    navigate(next === 'results' ? surveyResultsPath(surveyId, defaultTab) : surveySectionPath(surveyId, next));
  const goToTab = (label: string) => {
    const next = resultsTabs.find((item) => RESULTS_TAB_LABELS[item] === label);
    if (next) navigate(surveyResultsPath(surveyId, next));
  };

  return (
    <>
      {/* `key` zera pulso e perguntas selecionados ao trocar de pesquisa. */}
      <SurveyHero
        key={detail.survey.id}
        detail={detail}
        section={section}
        onSectionChange={goToSection}
        onBack={() => navigateTo('pesquisas')}
      />

      <div className={styles.body}>
        {section === 'results' && tab ? (
          <SubHeader
            variant="tabs"
            tabs={resultsTabs.map((item) => ({ label: RESULTS_TAB_LABELS[item], active: item === tab }))}
            onTabClick={goToTab}
          >
            {tab === 'reports' ? (
              <ReportsPanel surveyId={surveyId} reportId={reportId} />
            ) : tab === 'action-plan' ? (
              <ActionPlanPanel surveyId={surveyId} surveyName={detail.survey.name} planId={planId} />
            ) : (
              <NotMigrated name={RESULTS_TAB_LABELS[tab]} />
            )}
          </SubHeader>
        ) : (
          <ContentContainer>
            <NotMigrated name={SURVEY_SECTION_LABELS[section]} />
          </ContentContainer>
        )}
      </div>
    </>
  );
}
