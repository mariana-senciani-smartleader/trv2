import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { SETUP_SUB_SLUGS, pathForSub, type SetupLeafId } from '../../../config/navigation/routes';
import BirthdayAlertsModule from './birthday-alert';
import CustomFieldsView from './custom-fields/CustomFieldsView';
import EducationList from './education/EducationList';
import PendingSetupPage from './PendingSetupPage';
import SetupLayout from './SetupLayout';
import AdminsView from './views/AdminsView';
import { SETUP_DEFAULT_LEAF, SETUP_MENU, SETUP_MODULE_ID } from './menu';

const DEFAULT_PATH = pathForSub(SETUP_MODULE_ID, SETUP_DEFAULT_LEAF);

/** Uma rota por folha do menu · o slug vem do registry, nunca escrito aqui. */
const LEAF_ROUTES = SETUP_MENU.flatMap((group) => group.items);

/** Telas do Setup já no Nutshell · as outras folhas abrem o aviso de tela ainda não migrada. */
const SCREENS: Partial<Record<SetupLeafId, ReactNode>> = {
  'setup-admins': <AdminsView />,
  'setup-birthday-alert': <BirthdayAlertsModule />,
  'setup-custom-fields': <CustomFieldsView />,
  'setup-education': <EducationList />,
};

/**
 * Setup do admin (`/setup/*`) · no Smartleader atual é o "Módulo Setup", aberto
 * pelo menu do avatar. Toda tela fica dentro do `SetupLayout` (menu lateral
 * fixo + aviso único). Tela nova entra em `SCREENS`, pela folha dela.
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
            element={SCREENS[leaf.id] ?? <PendingSetupPage title={leaf.label} />}
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={DEFAULT_PATH} replace />} />
    </Routes>
  );
}
