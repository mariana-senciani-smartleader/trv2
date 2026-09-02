import type { FolderTab } from '../types';

/* Abas de nível 2 da aba "Plano de metas".

   Vivem aqui, e não no GoalsShell, porque o `react-refresh/only-export-components`
   proíbe um módulo exportar componente e valor ao mesmo tempo · misturar quebra
   o HMR. Mesma razão do split de Context do invariante 9. */
export const PLAN_FOLDER_TABS: FolderTab[] = [
  { id: 'plan', label: 'Plano de metas', path: '/goals/plan' },
  { id: 'tracking', label: 'Acompanhamento de metas', path: '/goals/plan/tracking' },
  { id: 'settings', label: 'Configurações', path: '/goals/plan/settings' },
];
