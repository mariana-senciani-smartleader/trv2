import { useMemo } from 'react';
import { useProfile } from './useProfile';
import { getNavItemsForProfile } from '../config/navigation';
import type { NavigationConfig } from '../config/navigation';

export function useNavigationItems(): NavigationConfig {
  const { currentProfile } = useProfile();
  return useMemo(() => getNavItemsForProfile(currentProfile), [currentProfile]);
}
