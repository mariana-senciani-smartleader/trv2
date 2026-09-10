import type { SetupNavGroup } from './types';

/**
 * Menu do módulo Setup · renderizado pelo próprio módulo (`SetupNav`), não pelo
 * SideMenu do shell · o Setup não tem item no rail.
 *
 * Todo `id` de folha aqui precisa ter slug em `SUB_SLUGS.setup`
 * (`src/config/navigation/routes.ts`), senão `navigateToSub` cai no fallback.
 */
export const SETUP_NAV_GROUPS: SetupNavGroup[] = [
  {
    id: 'setup-general',
    label: 'Configurações Gerais',
    children: [
      { id: 'setup-admins', label: 'Administradores' },
      { id: 'setup-user-permissions', label: 'Permissões de Usuários' },
      { id: 'setup-inactive-users', label: 'Usuários Inativos' },
      { id: 'setup-timezone', label: 'Fuso Horário' },
      { id: 'setup-birthday-alert', label: 'Alerta de Aniversariantes' },
      { id: 'setup-user-activity', label: 'Atividade de Usuários' },
      { id: 'setup-appearance', label: 'Aparência' },
      { id: 'setup-org-defaults', label: 'Padrões da Organização', badge: 'novo' },
      { id: 'setup-customize', label: 'Personalizar' },
      { id: 'setup-hierarchy-view', label: 'Visualização Hierárquica' },
      { id: 'setup-areas', label: 'Áreas' },
      { id: 'setup-positions', label: 'Cargos' },
      { id: 'setup-position-levels', label: 'Níveis de Cargo' },
      { id: 'setup-units', label: 'Unidades' },
      { id: 'setup-boards', label: 'Diretorias' },
      { id: 'setup-regions', label: 'Regionais' },
    ],
  },
];

/** Folha default do módulo · `/setup` redireciona pra ela. */
export const SETUP_DEFAULT_LEAF = 'setup-admins';

/** Label da folha · usado no título das telas ainda sem conteúdo. */
export function labelForLeaf(leafId: string): string | null {
  for (const group of SETUP_NAV_GROUPS) {
    const leaf = group.children.find((child) => child.id === leafId);
    if (leaf) return leaf.label;
  }
  return null;
}
