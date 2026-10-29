import { Navigate, Route, Routes } from 'react-router';
import EducationList from './education/EducationList';

/**
 * Setup do admin (`/setup/*`) · no Smartleader atual é o "Módulo Setup", aberto
 * por Configurações no menu do avatar. Só Escolaridade está no Nutshell; as
 * outras telas do Setup encaixam aqui como rota irmã.
 */
export default function SetupModule() {
  return (
    <Routes>
      <Route path="education" element={<EducationList />} />
      <Route path="*" element={<Navigate to="education" replace />} />
    </Routes>
  );
}
