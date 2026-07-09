import { useState, useRef, useCallback, useEffect } from 'react';
import AppShell from './components/layout/AppShellConnector';
import SuperAdminShell from './components/layout/superadmin/SuperAdminShell';
import InicioModule from './modules/shared/inicio';
import HierarquiaModule from './modules/shared/hierarquia';
import SmartAppsModule from './modules/admin/smartapps';
import TreinamentoModule from './modules/admin/treinamento';
import UniversidadeCorporativaModule from './modules/admin/universidade-corporativa';
import RecrutamentoModule from './modules/admin/recrutamento';
import SmartboardingModule from './modules/admin/smartboarding';
import WhiteboardWelcomeModal from './components/devmode/WhiteboardWelcomeModal';
import DevFloatingBar from './components/devmode/DevFloatingBar';
import { Sia, AccountTransitionOverlay } from '@smartleader/ui';
import type { LinkedAccount } from './contexts/LinkedAccountsContext';
import { useLinkedAccounts } from './hooks/useLinkedAccounts';
import { useDevMode } from './hooks/useDevMode';
import { useNavigation } from './hooks/useNavigation';
import { useProfile } from './hooks/useProfile';
import { useOnboarding } from './hooks/useOnboarding';
import { SmartBoarding } from './modules/shared/onboarding/SmartBoarding';

/* Ids que o ModuleRouter sabe renderizar. Usado pra resolver folhas de
   submenu: o SideMenu dispara onSubMenuSelect(paiId, folhaId), então
   navigateToSub grava activeModuleId = id do pai (ex. 'equipe'), que não é um
   módulo. Nesse caso, roteamos pela folha (activeSubNavId) · é assim que admin
   e líder abrem o Organograma em Equipe > Organograma. Quando activeModuleId já
   é um módulo conhecido (ex. 'universidade-corporativa', que usa activeSubNavId
   pras próprias rotas internas), ele vence · evita colisão com subnavs internos. */
const MODULE_IDS = new Set([
  'hierarquia',
  'smartapps',
  'treinamento',
  'universidade-corporativa',
  'recrutamento',
  'smartboarding',
]);

function ModuleRouter() {
  const { activeModuleId, activeSubNavId } = useNavigation();

  const moduleId = MODULE_IDS.has(activeModuleId)
    ? activeModuleId
    : activeSubNavId && MODULE_IDS.has(activeSubNavId)
      ? activeSubNavId
      : activeModuleId;

  switch (moduleId) {
    case 'hierarquia':
      return <HierarquiaModule />;
    case 'smartapps':
      return <SmartAppsModule />;
    case 'treinamento':
      return <TreinamentoModule />;
    case 'universidade-corporativa':
      return <UniversidadeCorporativaModule />;
    case 'recrutamento':
      return <RecrutamentoModule />;
    case 'smartboarding':
      return <SmartboardingModule />;
    default:
      return <InicioModule />;
  }
}

export default function App() {
  const { showWelcome } = useDevMode();
  const { switchAccount } = useLinkedAccounts();
  const { currentProfile } = useProfile();
  const { active: onboardingActive } = useOnboarding();
  const [switchTarget, setSwitchTarget] = useState<LinkedAccount | null>(null);
  const [departing, setDeparting] = useState(false);
  const switchTargetRef = useRef<LinkedAccount | null>(null);
  const switchAccountRef = useRef(switchAccount);
  /* Mantém a ref sincronizada com a versão mais recente da função sem
     adicioná-la como dep nos effects que a consomem (evita re-runs
     desnecessários quando o context recria a referência). */
  useEffect(() => { switchAccountRef.current = switchAccount; }, [switchAccount]);

  /* Profile switch transition overlay — covers screen briefly while
     NavigationContext resets to 'inicio' and the new profile's UI renders */
  const profileOverlayRef = useRef<HTMLDivElement>(null);
  const prevProfileRef = useRef(currentProfile);

  useEffect(() => {
    if (prevProfileRef.current !== currentProfile) {
      prevProfileRef.current = currentProfile;
      const el = profileOverlayRef.current;
      if (!el) return;
      el.style.opacity = '1';
      el.style.pointerEvents = 'all';
      const timer = setTimeout(() => {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentProfile]);

  const handleSwitchStart = useCallback((account: LinkedAccount) => {
    switchTargetRef.current = account;
    setSwitchTarget(account);
    setDeparting(true);
  }, []);

  const handleOverlayReady = useCallback(async () => {
    const target = switchTargetRef.current;
    if (!target) return;
    /* Switch account in context (no page reload!) */
    await switchAccountRef.current(target.id);
    /* Hold overlay for the "loading" feel, then dismiss */
    await new Promise((r) => setTimeout(r, 1000));
    setDeparting(false);
    setSwitchTarget(null);
  }, []);

  const isSuperadmin = currentProfile === 'superadmin';

  /* Smart Boarding assume a tela inteira · escapa do AppShell, da Sia e dos
     overlays de troca de conta. DevFloatingBar fica disponível pra trocar
     profile e voltar ao shell. */
  if (onboardingActive) {
    return (
      <>
        <SmartBoarding />
        <DevFloatingBar />
      </>
    );
  }

  return (
    <>
      {isSuperadmin ? (
        <SuperAdminShell>
          {/* id usado pela SIA pra capturar o contexto da tela (screenContextProvider). */}
          <div id="sl-module-content" data-module-content>
            <ModuleRouter />
          </div>
        </SuperAdminShell>
      ) : (
        <AppShell subHeaderVariant="none" onSwitchStart={handleSwitchStart}>
          {/* id usado pela SIA pra capturar o contexto da tela (screenContextProvider). */}
          <div id="sl-module-content" data-module-content>
            <ModuleRouter />
          </div>
        </AppShell>
      )}

      <WhiteboardWelcomeModal
        open={showWelcome}
        onSelect={() => {}}
      />

      <Sia />

      <DevFloatingBar />

      <AccountTransitionOverlay
        departing={departing}
        targetAvatarUrl={switchTarget?.avatarUrl ?? '/assets/avatar-default.jpg'}
        brandLogoUrl="/assets/logos/smartleader-squirrel.svg"
        brandWordmarkUrl="/assets/logos/smartleader-wordmark.svg"
        onReady={handleOverlayReady}
      />

      {/* Profile switch overlay — always in DOM, toggled via ref opacity */}
      <div
        ref={profileOverlayRef}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 500,
          backgroundColor: 'var(--sl-gray-100)',
          transition: 'opacity 0.3s ease',
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
    </>
  );
}
