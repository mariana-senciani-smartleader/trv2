import { adminNav } from './admin';
import { leaderNav } from './leader';
import { collaboratorNav } from './collaborator';
import { superadminNav } from './superadmin';
import { applyTrainingDemoLock } from './demoLock';
import type { NavigationConfig } from './types';

type ProfileRole = 'superadmin' | 'admin' | 'leader' | 'collaborator';

const NAV_MAP: Record<ProfileRole, NavigationConfig> = {
  superadmin: superadminNav,
  admin: applyTrainingDemoLock(adminNav),
  leader: leaderNav,
  collaborator: applyTrainingDemoLock(collaboratorNav),
};

export function getNavItemsForProfile(profile: ProfileRole): NavigationConfig {
  return NAV_MAP[profile];
}

export type { NavigationConfig, NavItemData, SubMenuItem } from './types';
export { MIN_GAP_BEFORE_FOOTER } from './types';
