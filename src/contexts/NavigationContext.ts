import { createContext } from 'react';

export interface NavigationContextValue {
  activeModuleId: string;
  activeSubNavId: string | null;
  navigateTo: (moduleId: string) => void;
  navigateToSub: (moduleId: string, subNavId: string) => void;
}

export const NavigationContext = createContext<NavigationContextValue>({
  activeModuleId: 'inicio',
  activeSubNavId: null,
  navigateTo: () => {},
  navigateToSub: () => {},
});
