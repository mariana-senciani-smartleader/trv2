import { useState, useCallback, useEffect, useContext, useRef, type ReactNode } from 'react';
import { NavigationContext } from './NavigationContext';
import { ProfileContext } from './ProfileContext';

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeModuleId, setActiveModuleId] = useState('inicio');
  const { currentProfile } = useContext(ProfileContext);
  const prevProfileRef = useRef(currentProfile);

  const navigateTo = useCallback((moduleId: string) => {
    setActiveModuleId(moduleId);
  }, []);

  /* Reset to Inicio when profile changes — the new profile may not have access
     to the previously active module (e.g., Leader has no SmartApps); 'inicio'
     is always safe across all profiles.

     Implementation note · we compare via ref pra rodar setState apenas no ciclo
     em que o profile efetivamente mudou (não a cada render). Não é set-state
     em loop · é sincronização one-shot quando uma prop externa muda · padrão
     "sync external state" que justifica o eslint-disable abaixo. */
  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveModuleId('inicio');
    }
  }, [currentProfile]);

  return (
    <NavigationContext value={{ activeModuleId, navigateTo }}>
      {children}
    </NavigationContext>
  );
}
