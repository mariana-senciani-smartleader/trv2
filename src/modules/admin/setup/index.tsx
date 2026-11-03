import { Navigate, Route, Routes } from 'react-router';
import EducationList from './education/EducationList';
import PendingSetupPage from './PendingSetupPage';
import SetupLayout from './SetupLayout';
import { DEFAULT_SETUP_SLUG } from './menu';

const DEFAULT_PATH = `/setup/${DEFAULT_SETUP_SLUG}`;

/**
 * Setup do admin (`/setup/*`) · no Smartleader atual é o "Módulo Setup", aberto
 * pelo menu do avatar. Toda tela fica dentro do `SetupLayout` (menu lateral
 * fixo). Só Escolaridade está no Nutshell; os outros itens do menu abrem o
 * aviso de tela ainda não migrada, e uma tela nova entra aqui como rota irmã.
 */
export default function SetupModule() {
  return (
    <Routes>
      <Route element={<SetupLayout />}>
        <Route index element={<Navigate to={DEFAULT_PATH} replace />} />
        <Route path="education" element={<EducationList />} />
        <Route path=":slug" element={<PendingSetupPage />} />
      </Route>
      <Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
    </Routes>
  );
}
