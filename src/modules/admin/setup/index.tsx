import { Navigate, Route, Routes } from 'react-router';
import CustomFieldsView from './custom-fields/CustomFieldsView';

/**
 * Setup do admin (`/setup/*`) · no Smartleader atual é o "Módulo Setup", aberto
 * por Configurações no menu do avatar. Só Campos Personalizados está no Nutshell;
 * as outras telas do Setup encaixam aqui como rota irmã.
 */
export default function SetupModule() {
  return (
    <Routes>
      <Route path="custom-fields" element={<CustomFieldsView />} />
      <Route path="*" element={<Navigate to="custom-fields" replace />} />
    </Routes>
  );
}
