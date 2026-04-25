import { createContext } from 'react';

export interface NavigationContextValue {
  activeModuleId: string;
  navigateTo: (moduleId: string) => void;
}

export const NavigationContext = createContext<NavigationContextValue>({
  activeModuleId: 'inicio',
  navigateTo: () => {},
});
