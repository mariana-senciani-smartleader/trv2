import { Navigate, Route, Routes, useParams } from 'react-router';
import { useProfile } from '../../../hooks/useProfile';
import { isDraftSurvey } from './data/drafts';
import { MY_ACTION_PLANS_SEGMENT, myActionPlansPath, surveyResultsPath, surveySectionPath, surveysRootPath } from './paths';
import { canOpenSurveyAdmin } from './rules';
import MyActionPlansView from './views/MyActionPlansView';
import SurveyBuilderView from './views/SurveyBuilderView';
import SurveyDetailView from './views/SurveyDetailView';
import SurveyListView from './views/SurveyListView';

/** `/surveys/:id` sem aba · em construção abre Configurações, ativa abre Resultados. */
function SurveyIndexRedirect() {
  const { surveyId = '' } = useParams();
  const target = isDraftSurvey(surveyId)
    ? surveySectionPath(surveyId, 'settings')
    : surveyResultsPath(surveyId, 'reports');
  return <Navigate to={target} replace />;
}

/** Pesquisa em construção abre o construtor; as outras, a tela da pesquisa ativa. */
function SurveyRoute() {
  const { surveyId = '' } = useParams();
  return isDraftSurvey(surveyId) ? <SurveyBuilderView /> : <SurveyDetailView />;
}

/**
 * `/surveys` · Admin e Líder caem na lista de pesquisas; o colaborador não gerencia
 * pesquisa, só é responsável por plano de ação, então cai em "Meus planos de ação".
 */
function SurveysHome() {
  const { currentProfile } = useProfile();
  return canOpenSurveyAdmin(currentProfile) ? <SurveyListView /> : <Navigate to={myActionPlansPath()} replace />;
}

/**
 * Pesquisas · lista (`/surveys`), construtor das pesquisas em construção com a
 * pré-visualização (card 86ajbnkmd), tela da pesquisa ativa com o relatório
 * "Resultados com comentários" (card 86ajjk90g) e o plano de ação (card 86ajjn4zq),
 * e "Meus planos de ação" do responsável.
 */
export default function SurveysModule() {
  return (
    <Routes>
      <Route index element={<SurveysHome />} />
      <Route path={`${MY_ACTION_PLANS_SEGMENT}/:planId?`} element={<MyActionPlansView />} />
      <Route path=":surveyId/:section/:tab?/:itemId?" element={<SurveyRoute />} />
      <Route path=":surveyId" element={<SurveyIndexRedirect />} />
      <Route path="*" element={<Navigate to={surveysRootPath()} replace />} />
    </Routes>
  );
}
