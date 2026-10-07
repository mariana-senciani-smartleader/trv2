import { Navigate, Route, Routes, useParams } from 'react-router';
import { DEFAULT_SURVEY_ID } from './data/surveys';
import { surveyResultsPath } from './paths';
import SurveyDetailView from './views/SurveyDetailView';

/** `/surveys/:id` sem aba · cai em Resultados (a view decide a sub-aba padrão). */
function SurveyIndexRedirect() {
  const { surveyId = DEFAULT_SURVEY_ID } = useParams();
  return <Navigate to={surveyResultsPath(surveyId, 'reports')} replace />;
}

/**
 * Pesquisas · tela da pesquisa (Resultados > Relatórios) com o relatório
 * "Resultados com comentários" (card 86ajjk90g) aberto dentro da aba, como no
 * Smartleader atual. A lista de pesquisas não foi portada, então `/surveys` abre a
 * pesquisa padrão do mock.
 */
export default function SurveysModule() {
  return (
    <Routes>
      <Route path=":surveyId/:section/:tab?/:reportId?" element={<SurveyDetailView />} />
      <Route path=":surveyId" element={<SurveyIndexRedirect />} />
      <Route path="*" element={<Navigate to={surveyResultsPath(DEFAULT_SURVEY_ID, 'reports')} replace />} />
    </Routes>
  );
}
