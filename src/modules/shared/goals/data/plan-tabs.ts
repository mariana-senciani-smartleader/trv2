import { mayEditPlanRules, type GoalsRole } from '../rules';
import type { FolderTab } from '../types';

/* Abas de nível 2 da aba "Plano de metas".

   Vivem aqui, e não no GoalsShell, porque o `react-refresh/only-export-components`
   proíbe um módulo exportar componente e valor ao mesmo tempo · misturar quebra
   o HMR. Mesma razão do split de Context do invariante 9. */
const ALL_PLAN_FOLDER_TABS: FolderTab[] = [
  { id: 'plan', label: 'Plano de metas', path: '/goals/plan' },
  { id: 'tracking', label: 'Acompanhamento de metas', path: '/goals/plan/tracking' },
  { id: 'settings', label: 'Configurações', path: '/goals/plan/settings' },
];

/**
 * Abas visíveis para o papel.
 *
 * O DoD dos dois cards diz que "o gestor não tem acesso à configuração" · não
 * apenas que não altera. Então a aba some, e a rota bloqueia (ver `index.tsx`).
 * Existe um argumento de UX para mostrar em modo leitura, porque o gestor
 * precisa saber qual regra está valendo · é decisão de produto, e a leitura
 * literal do card é esta.
 */
export function planFolderTabs(role: GoalsRole): FolderTab[] {
  if (mayEditPlanRules(role)) return ALL_PLAN_FOLDER_TABS;
  return ALL_PLAN_FOLDER_TABS.filter((tab) => tab.id !== 'settings');
}
