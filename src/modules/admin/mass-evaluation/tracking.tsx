import { Navigate, Route, Routes } from 'react-router';

import { ToastProvider } from '../../../components/Toast/ToastProvider';
import { BASE_PATH } from './paths';
import { TrackingView } from './views/TrackingView';

/* Acompanhamento da Avaliação em Massa · montado em
   /performance/mass-evaluation/:id/* pelo App.tsx (o `:id` vem da rota pai).

   Só a Parte 3 da réplica (`feat/performance-mass-evaluation`), copiada sem
   alteração para servir de segundo módulo do dashboard único de Desempenho
   (card 86a9rz6n9). A lista vem do `MassEvaluationsPanel` do módulo
   Desempenho; criação e ato de avaliar ficam na branch da réplica. Arquivo
   separado do `index.tsx` da réplica para os dois não colidirem no merge. */
export default function MassEvaluationTracking() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="dashboard" element={<TrackingView />} />
        <Route path="dashboard/:section" element={<TrackingView />} />
        <Route path="*" element={<Navigate to={BASE_PATH} replace />} />
      </Routes>
    </ToastProvider>
  );
}
