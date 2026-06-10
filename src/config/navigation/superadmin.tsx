import { Icon } from '@smartleader/ui';
import type { NavigationConfig } from './types';

/**
 * Super Admin · operação interna Smartleader. Partição dedicada · não
 * compartilha módulos com admin/leader/collaborator. Os itens em
 * `mainNavItems` alimentam o `SuperAdminNavCenter` (header horizontal estilo
 * Apple) · NÃO o SideMenu. `footerNavItems` permanece vazio porque o
 * SuperAdminShell não tem sidebar.
 */
export const superadminNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <Icon name="home-01" variant="duo" /> },
  ],
  footerNavItems: [],
};
