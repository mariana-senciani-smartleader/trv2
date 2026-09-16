import { useState, useCallback, useEffect, useContext, useRef, type ReactNode } from 'react';
import { NavigationContext } from './NavigationContext';
import { ProfileContext } from './ProfileContext';
import {
  isStudioPath,
  resolveUcStudioRoute,
  resolveUcSubNavFromPath,
  UC_DEFAULT_ROUTE,
} from '../config/navigation/uc-studio-routes';

const UC_MODULE_ID = 'treinamento';

function syncStudioUrl(href: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname + window.location.search !== href) window.history.pushState({}, '', href);
  window.dispatchEvent(new Event('uc-navigate'));
}

function readNavigationFromUrl(): { activeModuleId: string; activeSubNavId: string | null } {
  if (typeof window === 'undefined') {
    return { activeModuleId: 'inicio', activeSubNavId: null };
  }
  const { pathname, search } = window.location;
  if (isStudioPath(pathname)) {
    return {
      activeModuleId: UC_MODULE_ID,
      activeSubNavId: resolveUcSubNavFromPath(pathname, search),
    };
  }
  return { activeModuleId: 'inicio', activeSubNavId: null };
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeModuleId, setActiveModuleId] = useState(
    () => readNavigationFromUrl().activeModuleId,
  );
  const [activeSubNavId, setActiveSubNavId] = useState<string | null>(
    () => readNavigationFromUrl().activeSubNavId,
  );
  const { currentProfile } = useContext(ProfileContext);
  const prevProfileRef = useRef(currentProfile);

  const navigateTo = useCallback((moduleId: string) => {
    setActiveModuleId(moduleId);
    setActiveSubNavId(null);
    if (moduleId === 'universidade-corporativa' || (moduleId === UC_MODULE_ID && currentProfile === 'admin')) {
      syncStudioUrl(UC_DEFAULT_ROUTE);
    } else if (typeof window !== 'undefined' && isStudioPath(window.location.pathname)) {
      window.history.replaceState({}, '', '/');
      window.dispatchEvent(new Event('uc-navigate'));
    }
  }, [currentProfile]);

  const navigateToSub = useCallback((moduleId: string, subNavId: string) => {
    setActiveModuleId(moduleId);
    setActiveSubNavId(subNavId);
    if (moduleId === UC_MODULE_ID && (subNavId.startsWith('uc-') || (currentProfile === 'admin' && ['tr-overview', 'tr-relatorios', 'turmas', 'tr-turmas-validacoes', 'tr-conteudos', 'tr-validacoes', 'tr-categorias', 'trilhas', 'tr-reacao', 'tr-eficacia', 'facilitador'].includes(subNavId)))) {
      syncStudioUrl(resolveUcStudioRoute(subNavId));
    } else if (typeof window !== 'undefined' && isStudioPath(window.location.pathname)) {
      window.history.replaceState({}, '', '/');
      window.dispatchEvent(new Event('uc-navigate'));
    }
  }, [currentProfile]);

  /* Deep links: /studio… deve ativar o módulo UC mesmo em refresh direto. */
  useEffect(() => {
    function syncFromUrl() {
      const { pathname, search } = window.location;
      if (isStudioPath(pathname)) {
        setActiveModuleId(UC_MODULE_ID);
        setActiveSubNavId(resolveUcSubNavFromPath(pathname, search));
      }
    }
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('uc-navigate', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('uc-navigate', syncFromUrl);
    };
  }, []);

  /* Reset to Inicio when profile changes */
  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      setActiveModuleId('inicio');
      setActiveSubNavId(null);
    }
  }, [currentProfile]);

  return (
    <NavigationContext value={{ activeModuleId, activeSubNavId, navigateTo, navigateToSub }}>
      {children}
    </NavigationContext>
  );
}
