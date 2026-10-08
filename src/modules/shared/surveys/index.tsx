import { Navigate, Route, Routes, useParams } from 'react-router';
import { isDraftSurvey } from './data/drafts';
import { surveyResultsPath, surveySectionPath, surveysRootPath } from './paths';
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
 * Pesquisas · lista (`/surveys`), construtor das pesquisas em construção com a
 * pré-visualização (card 86ajbnkmd) e tela da pesquisa ativa com o relatório
 * "Resultados com comentários" (card 86ajjk90g) aberto dentro da aba Relatórios.
 */
export default function SurveysModule() {
  return (
    <Routes>
      <Route index element={<SurveyListView />} />
      <Route path=":surveyId/:section/:tab?/:reportId?" element={<SurveyRoute />} />
      <Route path=":surveyId" element={<SurveyIndexRedirect />} />
      <Route path="*" element={<Navigate to={surveysRootPath()} replace />} />
    </Routes>
  );
}
