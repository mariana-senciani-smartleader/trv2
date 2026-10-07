import { useMemo } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ContentContainer, EmptyState, Icon, SubHeader } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useProfile } from '../../../../hooks/useProfile';
import { ReportsPanel } from '../components/ReportsPanel';
import { SurveyHero } from '../components/SurveyHero';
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
      subtitle="Neste protótipo, só Resultados > Relatórios foi construído."
    />
  );
}

/**
 * Tela da pesquisa (detalhe) · Resultados > Relatórios do Smartleader atual, com o
 * relatório novo no topo da lista e aberto dentro da própria aba. Aba, sub-aba e
 * relatório vêm da URL; o que não foi migrado abre um aviso no lugar do conteúdo.
 */
export default function SurveyDetailView() {
  const { surveyId = '', section: sectionParam, tab: tabParam, reportId: reportParam } = useParams();
  const { currentProfile } = useProfile();
  const { navigateTo } = useNavigation();
  const navigate = useNavigate();
  const result = useMemo(() => getSurveyDetail(surveyId, currentProfile), [surveyId, currentProfile]);

  if (result.status !== 'ok') {
    const notFound = result.status === 'not-found';
    return (
      <div className={styles.blocked}>
        <ContentContainer>
          <EmptyState
            icon={<Icon name={notFound ? 'file-search-02' : 'lock-01'} size={24} />}
            title={notFound ? 'Pesquisa não encontrada' : 'Pesquisa indisponível para o seu perfil'}
            subtitle={
              notFound
                ? 'Confira o endereço ou volte para a lista de pesquisas.'
                : 'A gestão de pesquisas fica disponível para administradores e gestores.'
            }
          />
        </ContentContainer>
      </div>
    );
  }

  const { detail, reportsAccess } = result;
  /* Cenário 3 do card: sem acesso ao relatório, o Gestor não vê a aba Relatórios. */
  const resultsTabs = RESULTS_TABS.filter((tab) => tab !== 'reports' || reportsAccess.granted);
  const defaultTab: ResultsTab = reportsAccess.granted ? 'reports' : 'overview';

  const section = parseSurveySection(sectionParam);
  const tab = parseResultsTab(tabParam);
  const reportId = parseReportId(reportParam);
  /* Relatório aberto só existe dentro de Resultados > Relatórios, e só com id conhecido. */
  const reportMisplaced = reportParam !== undefined && (section !== 'results' || tab !== 'reports' || !reportId);
  if (!section || (section === 'results' && (!tab || !resultsTabs.includes(tab))) || reportMisplaced) {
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
