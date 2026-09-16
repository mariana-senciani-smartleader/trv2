import { adminNav } from './admin';
import { leaderNav } from './leader';
import { collaboratorNav } from './collaborator';
import { superadminNav } from './superadmin';
import type { NavigationConfig } from './types';

type ProfileRole = 'superadmin' | 'admin' | 'admin-unit' | 'leader' | 'collaborator';

const NAV_MAP: Record<ProfileRole, NavigationConfig> = {
  superadmin: superadminNav,
  admin: adminNav,
  /* Administrador comum · mesmo menu do Admin. A diferença dele é de ESCOPO DE DADO
     (só a própria unidade), não de repertório de telas. */
  'admin-unit': adminNav,
  leader: leaderNav,
  collaborator: collaboratorNav,
};

export function getNavItemsForProfile(profile: ProfileRole): NavigationConfig {
  return NAV_MAP[profile];
}

export type { NavigationConfig, NavItemData, SubMenuItem } from './types';
export { MIN_GAP_BEFORE_FOOTER } from './types';
