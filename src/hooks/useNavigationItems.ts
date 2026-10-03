import { useMemo } from 'react';
import { useProfile } from './useProfile';
import { getNavItemsForProfile } from '../config/navigation';
import type { NavigationConfig } from '../config/navigation';
import { useVisibilityFlags } from '../modules/shared/hierarquia/context/VisibilityFlagsContext';

export function useNavigationItems(): NavigationConfig {
  const { currentProfile } = useProfile();
  const { flags } = useVisibilityFlags();

  return useMemo(() => {
    const config = getNavItemsForProfile(currentProfile);
    /* Colaborador só enxerga o Organograma no menu quando o Admin habilita o
       módulo. Gate de navegação · o backend também bloqueia o acesso direto. */
    if (currentProfile === 'collaborator' && !flags.collaboratorModuleEnabled) {
      return {
        ...config,
        mainNavItems: config.mainNavItems.filter((item) => item.id !== 'hierarquia'),
      };
    }
    return config;
  }, [currentProfile, flags.collaboratorModuleEnabled]);
}
