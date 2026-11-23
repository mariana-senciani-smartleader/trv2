import { useState, useRef, useCallback, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router';
import AppShell from './components/layout/AppShellConnector';
import SuperAdminShell from './components/layout/superadmin/SuperAdminShell';
import InicioModule from './modules/shared/inicio';
import OkrsModule from './modules/shared/okrs';
import HierarquiaModule from './modules/shared/hierarquia';
import GoalsModule from './modules/shared/goals';
import ProfileModule from './modules/shared/profile';
import TeamModule from './modules/shared/team';
import TurnoverModule from './modules/shared/turnover';
import SurveysModule from './modules/shared/surveys';
import SmartAppsModule from './modules/admin/smartapps';
import TreinamentoModule from './modules/admin/treinamento';
import UniversidadeCorporativaModule from './modules/admin/universidade-corporativa';
import RecrutamentoModule from './modules/admin/recrutamento';
import SmartboardingModule from './modules/admin/smartboarding';
import PerformanceModule from './modules/admin/performance';
import MassEvaluationTracking from './modules/admin/mass-evaluation/tracking';
import PotentialModule from './modules/admin/potential';
import FeedbackModule from './modules/shared/feedback';
import PdiModule from './modules/collaborator/pdi';
import MarketplaceModule from './modules/collaborator/marketplace';
import AdminMarketplaceModule from './modules/admin/marketplace';
import SetupModule from './modules/admin/setup';
import { LoginPage } from './modules/shared/auth';
import WhiteboardWelcomeModal from './components/devmode/WhiteboardWelcomeModal';
import DevFloatingBar from './components/devmode/DevFloatingBar';
import { ComponentPicker } from './components/devmode/ComponentPicker';
import { Sia, AccountTransitionOverlay } from '@smartleader/ui';
import type { LinkedAccount } from './contexts/LinkedAccountsContext';
import { useLinkedAccounts } from './hooks/useLinkedAccounts';
import { useDevMode } from './hooks/useDevMode';
import { useProfile } from './hooks/useProfile';
import { useOnboarding } from './hooks/useOnboarding';
import { SmartBoarding } from './modules/shared/onboarding/SmartBoarding';
import { MODULE_SLUGS, resolveUcStudioRoute } from './config/navigation/routes';
import { useNavigation } from './hooks/useNavigation';

/* Slugs com módulo próprio · não geram rota placeholder (têm <Route> explícito
   abaixo · training/studio usam splat pras rotas internas).
 *
 * `goals` está aqui pelo GoalsModule, que veio da main · `/goals` é dele, não
 * deste módulo. O OKR entra por `/goals/okrs`, que tem um segmento estático a
 * mais e por isso vence o `/goals/*` dele no ranking do React Router.
 *
 * ⚠️ UM SLUG POR LINHA, EM ORDEM ALFABÉTICA · não voltar pra lista numa linha só.
 * Em linha única, todo módulo novo da main edita a MESMA linha que todo módulo
 * novo de uma branch longa · esta linha sozinha conflitou três vezes na #22.
 * Uma linha por slug deixa o git mesclar sem intervenção, e a ordem alfabética
 * é a outra metade: sem ela todo mundo insere no fim e volta a colidir. */
const REAL_ROOTS = new Set([
  'feedback',
  'goals',
  'home',
  'onboarding',
  'org-chart',
  'performance',
  'potential',
  'setup',
  'smartapps',
  'studio',
  'surveys',
  'training',
]);

/* Todo item de menu sem módulo dedicado renderiza o Início (preserva o default
   antigo do ModuleRouter), mas com URL própria · deep link e highlight do menu
   funcionam. Rotas geradas do registry: `/${slug}` e `/${slug}/:sub`. Segmentos
   estáticos (ex. team/org-chart) vencem os dinâmicos (:sub) no ranking do
   React Router, então os módulos reais aninhados têm precedência. */
const PLACEHOLDER_PATHS = Object.values(MODULE_SLUGS)
  .filter((slug) => !REAL_ROOTS.has(slug))
  .flatMap((slug) => [`/${slug}`, `/${slug}/:sub`]);

/* Marketplace · o admin gerencia as unidades de retirada; os outros perfis veem
   a loja. Rota estática, vence o `/gamification/:sub` do placeholder. */
function MarketplaceRoute() {
  const { currentProfile } = useProfile();
  return currentProfile === 'admin' ? <AdminMarketplaceModule /> : <MarketplaceModule />;
}

/* Treinamento · no admin virou a Universidade (Admin Studio): toda folha abre
   no /studio, então um deep link antigo de /training/… redireciona pra lá.
   Líder e colaborador seguem no módulo Treinamento. */
function TrainingRoute() {
  const { currentProfile } = useProfile();
  const { activeSubNavId } = useNavigation();
  if (currentProfile === 'admin') {
    return <Navigate to={resolveUcStudioRoute(activeSubNavId)} replace />;
  }
  return <TreinamentoModule />;
}

/* Desempenho · o admin gerencia os ciclos avaliativos (módulo com as abas do
   legado, toda folha abre nele). Nos outros perfis, Avaliações é a Avaliação
   Formal + PDI · líder = fluxo do Gestor (avaliando membro da equipe),
   colaborador = Autoavaliação · e as demais folhas seguem no placeholder.
   Líder e colaborador também abrem a dashboard da avaliação
   (`evaluations/:id/…`), cada um na própria visão. */
function PerformanceRoute() {
  const { currentProfile } = useProfile();
  const { '*': rest = '' } = useParams();
  if (currentProfile === 'admin') return <PerformanceModule />;
  if (rest === 'evaluations') {
    return <PdiModule relation={currentProfile === 'leader' ? 'leader' : 'self'} />;
  }
  /* Gestor e colaborador abrem a dashboard da avaliação na visão deles · a troca é pela dev-bar. */
  if (currentProfile === 'leader' && rest.startsWith('evaluations/')) return <PerformanceModule viewer="leader" />;
  if (currentProfile === 'collaborator' && rest.startsWith('evaluations/')) {
    return <PerformanceModule viewer="collaborator" />;
  }
  return <InicioModule />;
}

/* Potencial · só o admin tem tela (compartilhamento das matrizes); os outros
   perfis seguem no placeholder. */
function PotentialRoute() {
  const { currentProfile } = useProfile();
  if (currentProfile === 'admin') return <PotentialModule />;
  return <InicioModule />;
}

/* Setup · só o admin. Fora do registry de navegação: no legado ele abre pelo
   avatar, não pelo menu lateral, e aqui também. */
function SetupRoute() {
  const { currentProfile } = useProfile();
  return currentProfile === 'admin' ? <SetupModule /> : <Navigate to="/home" replace />;
}

/* Roteador de módulos · compartilhado pelo AppShell e pelo SuperAdminShell. */
function ModuleRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/home" element={<InicioModule />} />
      <Route path="/org-chart" element={<HierarquiaModule />} />
      {/* Metas · abas e sub-rotas resolvidas dentro do módulo. */}
      <Route path="/goals/*" element={<GoalsModule />} />
      <Route path="/team/employees" element={<TeamModule />} />
      <Route path="/team/turnover" element={<TurnoverModule />} />
      <Route path="/team/org-chart" element={<HierarquiaModule />} />
      <Route path="/team/recruitment" element={<RecrutamentoModule />} />
      <Route path="/training/*" element={<TrainingRoute />} />
      <Route path="/studio/*" element={<UniversidadeCorporativaModule />} />
      <Route path="/onboarding" element={<SmartboardingModule />} />
      {/* Pesquisas · só o relatório e-NPS "Resultados com comentários" por ora. */}
      <Route path="/surveys/*" element={<SurveysModule />} />
      <Route path="/smartapps" element={<SmartAppsModule />} />
      {/* OKR · sub ESTÁTICO de goals. `/goals` e as demais abas de Metas
          (list/cycles/pending) NÃO são registradas aqui: são do GoalsModule
          acima, que veio da main (decisão de 07/10/2026). Esta linha convive
          com o `/goals/*` dele porque tem um segmento estático a mais, e o
          ranking do React Router é por especificidade, não por ordem.

          O `/*` existe porque as abas do módulo (Overview/OKR/Relatórios/
          Configurações) vivem na URL · `/goals/okrs/overview` e companhia. Com 3
          segmentos nenhum placeholder casa, então o splat é o único candidato; e
          em `/goals/okrs` (splat vazio) o segmento estático ainda vence o
          `/goals/:sub`. O `resolveNavFromPath` lê só os dois primeiros segmentos,
          então o destaque do menu não muda com a aba. */}
      <Route path="/goals/okrs/*" element={<OkrsModule />} />
      {/* Desempenho · a main consolidou Avaliação Formal e PDI atrás do
          PerformanceRoute · a rota /performance/evaluations desta branch saiu
          porque ele já a resolve internamente. */}
      {/* Acompanhamento da Avaliação em Massa · todos os perfis, recorte por papel no próprio módulo. */}
      <Route path="/performance/mass-evaluation/:id/*" element={<MassEvaluationTracking />} />
      <Route path="/performance/*" element={<PerformanceRoute />} />
      <Route path="/potential/*" element={<PotentialRoute />} />
      {/* Feedback · todos os perfis, abas do menu de cada um (módulo único, um assunto por pasta). */}
      <Route path="/feedback/*" element={<FeedbackModule />} />
      <Route path="/gamification/marketplace" element={<MarketplaceRoute />} />
      <Route path="/setup/*" element={<SetupRoute />} />
      {PLACEHOLDER_PATHS.map((path) => (
        <Route key={path} path={path} element={<InicioModule />} />
      ))}
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default function App() {
  const location = useLocation();
  const { showWelcome, siaEnabled } = useDevMode();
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
  const isLoginRoute = location.pathname === '/login';

  /* Proposta de login · fullscreen fora do AppShell/Sia. */
  if (isLoginRoute) {
    return (
      <>
        <LoginPage />
        <DevFloatingBar />
      </>
    );
  }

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
      <Routes>
        {/*
          Perfil do colaborador · **tela cheia**, fora do AppShell: sem menu
          lateral e sem header do sistema, funcionando como um modal de tela
          inteira com o × como única saída (análise 86agmc1xx, rev 2).
          A porta de entrada é "Meu Perfil", no dropdown do avatar · a app
          continua abrindo normal na home.
        */}
        <Route path="/profile" element={<ProfileModule />} />
        <Route path="/profile/:employeeId" element={<ProfileModule />} />
        <Route path="*" element={<AppRoutes isSuperadmin={isSuperadmin} onSwitchStart={handleSwitchStart} />} />
      </Routes>

      <WhiteboardWelcomeModal open={showWelcome} onSelect={() => {}} />

      {/* `siaEnabled` veio da main · a SIA agora respeita o flag global. */}
      {siaEnabled && <Sia />}
      <DevFloatingBar />

      <ComponentPicker />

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

/* Shell normal do app · tudo que não é a tela cheia do perfil. */
function AppRoutes({
  isSuperadmin,
  onSwitchStart,
}: {
  isSuperadmin: boolean;
  onSwitchStart: (account: LinkedAccount) => void;
}) {
  return (
    <>
      {isSuperadmin ? (
        <SuperAdminShell>
          {/* id usado pela SIA pra capturar o contexto da tela (screenContextProvider). */}
          <div id="sl-module-content" data-module-content>
            <ModuleRoutes />
          </div>
        </SuperAdminShell>
      ) : (
        <AppShell subHeaderVariant="none" onSwitchStart={onSwitchStart}>
          {/* id usado pela SIA pra capturar o contexto da tela (screenContextProvider). */}
          <div id="sl-module-content" data-module-content>
            <ModuleRoutes />
          </div>
        </AppShell>
      )}
    </>
  );
}
