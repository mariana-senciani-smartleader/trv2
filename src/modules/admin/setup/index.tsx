import { Navigate, Route, Routes } from 'react-router';
import { SETUP_SUB_SLUGS, pathForSub } from '../../../config/navigation/routes';
import EducationList from './education/EducationList';
import PendingSetupPage from './PendingSetupPage';
import SetupLayout from './SetupLayout';
import { SETUP_DEFAULT_LEAF, SETUP_MENU, SETUP_MODULE_ID } from './menu';

const DEFAULT_PATH = pathForSub(SETUP_MODULE_ID, SETUP_DEFAULT_LEAF);

/** Uma rota por folha do menu · o slug vem do registry, nunca escrito aqui. */
const LEAF_ROUTES = SETUP_MENU.flatMap((group) => group.items);

/**
 * Setup do admin (`/setup/*`) · no Smartleader atual é o "Módulo Setup", aberto
 * pelo menu do avatar. Toda tela fica dentro do `SetupLayout` (menu lateral
 * fixo + aviso único). Só Escolaridade está no Nutshell; os outros itens do
 * menu abrem o aviso de tela ainda não migrada, e uma tela nova troca o
 * elemento da folha dela aqui.
 */
export default function SetupModule() {
  return (
    <Routes>
      <Route element={<SetupLayout />}>
        <Route index element={<Navigate to={DEFAULT_PATH} replace />} />
        {LEAF_ROUTES.map((leaf) => (
          <Route
            key={leaf.id}
            path={SETUP_SUB_SLUGS[leaf.id]}
            element={leaf.id === 'setup-education' ? <EducationList /> : <PendingSetupPage title={leaf.label} />}
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
    </Routes>
  );
}
