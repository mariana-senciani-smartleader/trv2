import { adminNav } from './admin';
import { leaderNav } from './leader';
import { collaboratorNav } from './collaborator';
import { superadminNav } from './superadmin';
import type { NavigationConfig } from './types';

type ProfileRole = 'superadmin' | 'admin' | 'leader' | 'collaborator';

const NAV_MAP: Record<ProfileRole, NavigationConfig> = {
  superadmin: superadminNav,
  admin: adminNav,
  leader: leaderNav,
  collaborator: collaboratorNav,
};

export function getNavItemsForProfile(profile: ProfileRole): NavigationConfig {
  return NAV_MAP[profile];
}

export type { NavigationConfig, NavItemData, SubMenuItem } from './types';
export { MIN_GAP_BEFORE_FOOTER } from './types';
