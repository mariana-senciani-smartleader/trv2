import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router';
import { NavigationContext } from './NavigationContext';
import { ProfileContext } from './ProfileContext';
import {
  pathForModule,
  pathForNavItem,
  pathForSub,
  resolveNavFromPath,
} from '../config/navigation/routes';
import { getNavItemsForProfile } from '../config/navigation';

/**
 * Adaptador do React Router pra API estável de navegação do Nutshell.
 *
 * `activeModuleId`/`activeSubNavId` são derivados do `location` (derived state ·
 * sem `setState` em effect, alinha com `conventions/react-hooks.md`). O SideMenu
 * do @smartleader/ui continua prop-driven: recebe `activeId` daqui e dispara
 * `navigateTo`/`navigateToSub`, que agora chamam `navigate()`. O React Router é
 * a única fonte de histórico · inclusive pro UC Studio (ver next-navigation-shim).
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentProfile } = useContext(ProfileContext);
  const prevProfileRef = useRef(currentProfile);

  const { activeModuleId, activeSubNavId } = useMemo(
    () => resolveNavFromPath(location.pathname, location.search),
    [location.pathname, location.search],
  );

  const navigateTo = useCallback(
    (moduleId: string) => {
      /* Clique num item com submenu assume o primeiro leaf · o root geralmente
         não tem tela própria. `pathForNavItem` resolve pelo config do perfil. */
      const config = getNavItemsForProfile(currentProfile);
      const item = [...config.mainNavItems, ...config.footerNavItems].find(
        (i) => i.id === moduleId,
      );
      navigate(item ? pathForNavItem(item, currentProfile) : pathForModule(moduleId));
    },
    [navigate, currentProfile],
  );

  const navigateToSub = useCallback(
    (moduleId: string, subNavId: string) => {
      /* O perfil decide se a folha do Treinamento abre no Studio (admin). */
      navigate(pathForSub(moduleId, subNavId, currentProfile));
    },
    [navigate, currentProfile],
  );

  /* Troca de perfil reseta pro Início · efeito de navegação (não é setState em
     effect · muda a URL, que por sua vez deriva o módulo ativo). */
  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      navigate('/home');
    }
  }, [currentProfile, navigate]);

  const value = useMemo(
    () => ({ activeModuleId, activeSubNavId, navigateTo, navigateToSub }),
    [activeModuleId, activeSubNavId, navigateTo, navigateToSub],
  );

  return <NavigationContext value={value}>{children}</NavigationContext>;
}
