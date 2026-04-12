import { adminNav } from './admin';
import { leaderNav } from './leader';
import { collaboratorNav } from './collaborator';
import type { NavigationConfig } from './types';

type ProfileRole = 'admin' | 'leader' | 'collaborator';

const NAV_MAP: Record<ProfileRole, NavigationConfig> = {
  admin: adminNav,
  leader: leaderNav,
  collaborator: collaboratorNav,
};

export function getNavItemsForProfile(profile: ProfileRole): NavigationConfig {
  return NAV_MAP[profile];
}

export type { NavigationConfig, NavItemData, SubMenuItem } from './types';
export { MIN_GAP_BEFORE_FOOTER } from './types';
