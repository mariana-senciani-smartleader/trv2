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

  /* Reset to Inicio when profile changes · o novo profile pode não ter acesso
     ao módulo ativo anterior (ex · Leader não tem SmartApps); 'inicio' é seguro
     pra todos os profiles.

     Comparação via ref garante one-shot por transição (não roda a cada render).
     Padrão "sync external state" · refinado pelo react-hooks 7.1.x · a regra
     `set-state-in-effect` já não flagga esse caso, então o eslint-disable foi
     removido. */
  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      setActiveModuleId('inicio');
    }
  }, [currentProfile]);

  return (
    <NavigationContext value={{ activeModuleId, navigateTo }}>
      {children}
    </NavigationContext>
  );
}
