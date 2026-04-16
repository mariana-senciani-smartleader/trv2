import { createContext, useState, useCallback, useEffect, useContext, type ReactNode } from 'react';
import { ProfileContext } from './ProfileContext';

interface NavigationContextValue {
  activeModuleId: string;
  navigateTo: (moduleId: string) => void;
}

export const NavigationContext = createContext<NavigationContextValue>({
  activeModuleId: 'inicio',
  navigateTo: () => {},
});

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeModuleId, setActiveModuleId] = useState('inicio');
  const { currentProfile } = useContext(ProfileContext);

  const navigateTo = useCallback((moduleId: string) => {
    setActiveModuleId(moduleId);
  }, []);

  /* Reset to Inicio whenever the profile changes — the new profile might
     not have access to the previously active module (e.g., Leader has no
     SmartApps). "inicio" is always safe across all profiles. */
  useEffect(() => {
    setActiveModuleId('inicio');
  }, [currentProfile]);

  return (
    <NavigationContext value={{ activeModuleId, navigateTo }}>
      {children}
    </NavigationContext>
  );
}
