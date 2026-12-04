import { type CSSProperties, type ReactNode, useCallback, useState } from 'react';
import {
  Compass,
  Key,
  LogOut,
  Settings,
  SlidersHorizontal,
  User,
  Wrench,
} from 'lucide-react';
import {
  AppShell,
  AccountSwitchModal,
  CommunicationHub,
  CompanySettingsModal,
  Icon,
  NewsPop,
  PreferencesModal,
  TopMenu,
} from '@smartleader/ui';
import immersiveStyles from './AppShellImmersive.module.css';
import { usePathname } from '../../modules/admin/treinamento/universidade/lib/next-navigation-shim';
import type { CommunicationHubItem } from '@smartleader/ui';
import BR from 'country-flag-icons/react/3x2/BR';
import ES from 'country-flag-icons/react/3x2/ES';
import US from 'country-flag-icons/react/3x2/US';
import DE from 'country-flag-icons/react/3x2/DE';
import { useNavigate } from 'react-router';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import { EMPLOYEE_PROFILE } from '../../modules/shared/profile/data/mockProfile';
import { NotificationCentralModal } from '../../modules/admin/notification-central';
import { useCompanyDefaults } from '../../hooks/useCompanyDefaults';
import { useDevMode } from '../../hooks/useDevMode';
import { useFontFamily } from '../../hooks/useFontFamily';
import type { FontFamily } from '../../contexts/FontFamilyContext';
import { useLanguage } from '../../hooks/useLanguage';
import { useLinkedAccounts } from '../../hooks/useLinkedAccounts';
import { useNavigation } from '../../hooks/useNavigation';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNewsPop } from '../../hooks/useNewsPop';
import { useNotificationCentral } from '../../hooks/useNotificationCentral';
import { useProfile } from '../../hooks/useProfile';
import { useSiaActions } from '@smartleader/ui';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import { useTheme } from '../../hooks/useTheme';
import { useTopMenuCustom } from '../../hooks/useTopMenuCustom';
import { NOTIF_DATA, buildDefaultNotifState } from '../../config/notifications';
import { usePrototypeToggle } from '../../modules/admin/treinamento/course/prototype/usePrototypeToggle';
import { TopMenuLeftBadges } from './TopMenuLeftBadges';

const ROLE_LABELS = {
  admin: 'Admin',
  leader: 'Líder',
  collaborator: 'Colaborador',
  /* Defensivo · superadmin nunca renderiza este shell (App.tsx bifurca pra
     SuperAdminShell), mas AccountSwitchModal pode receber o role num futuro
     ajuste. Falhar silenciosamente seria pior. */
  superadmin: 'Super Admin',
} as const;

const FONT_OPTIONS = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif", preview: 'A tipografia define a personalidade.' },
  { id: 'nunito-sans', name: 'Nunito Sans', family: "'Nunito Sans', sans-serif", preview: 'A tipografia define a personalidade.' },
  { id: 'matter', name: 'Matter', family: "'Matter', 'Hanken Grotesk', sans-serif", preview: 'A tipografia define a personalidade.' },
];

const FLAG_STYLE: CSSProperties = { width: 21, height: 14, borderRadius: 3, display: 'block' };

const LANGUAGE_OPTIONS = [
  { id: 'pt-BR', label: 'Português (Brasil)', flag: <BR style={FLAG_STYLE} /> },
  { id: 'es-ES', label: 'Espanhol (Espanha)', flag: <ES style={FLAG_STYLE} /> },
  { id: 'en-US', label: 'Inglês (Estados Unidos)', flag: <US style={FLAG_STYLE} /> },
  { id: 'de-DE', label: 'Alemão (Alemanha)', flag: <DE style={FLAG_STYLE} /> },
];

interface TabItem {
  label: string;
  active?: boolean;
}

interface AppShellConnectorProps {
  children: ReactNode;
  subHeaderVariant?: 'tabs' | 'none';
  tabs?: TabItem[];
  onSwitchStart?: (account: LinkedAccount) => void;
}

export default function AppShellConnector({
  children,
  subHeaderVariant = 'none',
  tabs,
  onSwitchStart,
}: AppShellConnectorProps) {
  const { preference: themePreference, setPreference: setThemePreference } = useTheme();
  const { fontFamily, setFontFamily } = useFontFamily();
  const { colors: headerColors, setColors: setHeaderColors } = useTopMenuCustom();
  const { variant: sidebarVariant, setVariant: setSidebarVariant, isModern, isCollapsed, toggleCollapsed } = useSidebarVariant();
  const { isOpen: newsOpen, variant: newsVariant, dismiss: dismissNews } = useNewsPop();
  const { activeAccount, otherAccounts, isAdmin, removeAccount } = useLinkedAccounts();
  const { activeModuleId, navigateTo, navigateToSub } = useNavigation();
  const { mainNavItems, footerNavItems } = useNavigationItems();
  /* Studio UC é fullscreen no conteúdo · o SideMenu global some pra não
     competir com o painel Design | Páginas do editor. */
  const pathname = usePathname();
  const hideSideMenu = /^\/studio\/(create(?:-academy)?|preview\/[^/]+|academy\/[^/]+)\/?$/.test(pathname);
  const { open: openSia } = useSiaActions();
  const { currentProfile, profileInfo, setProfile } = useProfile();
  /* Estado do protótipo do Treinamento (admin: vazio/preenchido; colaborador:
     não respondido/respondido) · selo ao lado do sininho. */
  const prototypeToggle = usePrototypeToggle(currentProfile);
  /* Os selos do TopMenu só existem pra admin/colaborador (prototypeToggle null
     nos demais), então o controle de perfil alterna justo entre esses dois ·
     é o par que o protótipo de Treinamento demonstra. */
  const roleTarget = currentProfile === 'admin' ? 'collaborator' : 'admin';
  const roleTargetLabel = roleTarget === 'admin' ? 'Administrador' : 'Colaborador';
  const navigate = useNavigate();
  const { isOpen: notifOpen, close: closeNotif } = useNotificationCentral();
  const { language, setLanguage } = useLanguage();
  const {
    defaults: companyDefaults,
    setThemeDefault,
    setLanguageDefault,
    setSidebarVariantDefault,
  } = useCompanyDefaults();
  const { siaEnabled } = useDevMode();

  const communicationItems: CommunicationHubItem[] = [
    {
      id: 'ouvidoria',
      label: 'Abrir chamado na Ouvidoria',
      icon: <Icon name="headphones-03" variant="duo" size={20} />,
      iconColor: 'var(--sl-sia-tone-blue)',
      onClick: () => navigateTo('ouvidoria'),
    },
    {
      id: 'rh',
      label: 'Falar com o RH',
      icon: <Icon name="heart-circle" variant="duo" size={20} />,
      iconColor: 'var(--sl-error-500)',
      onClick: () => navigateTo('rh-contato'),
    },
    {
      id: 'smartleader',
      label: 'Falar com a Smartleader',
      /* Esquilo · brand mark · img preserva cores próprias · só tinge o bg. */
      icon: (
        <img
          src="/assets/logos/smartleader-squirrel.svg"
          alt=""
          aria-hidden="true"
        />
      ),
      iconColor: 'var(--sl-sia-tone-orange)',
      href: 'https://wa.me/5511963033550',
      external: true,
    },
    {
      id: 'central-ajuda',
      label: 'Central de Ajuda',
      icon: <Icon name="life-buoy-01" variant="duo" size={20} />,
      iconColor: 'var(--sl-sia-tone-gray)',
      href: 'https://help.smartleader.com.br/',
      external: true,
    },
    {
      id: 'comunidade',
      label: 'Comunidade Smartleader',
      icon: <Icon name="globe-06" variant="duo" size={20} />,
      iconColor: 'var(--sl-sia-tone-violet)',
      href: 'https://community.smartleader.com.br',
      external: true,
      requiresRole: ['admin'],
    },
  ];

  const userFirstName = activeAccount.name?.split(' ')[0];

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  /* "Fale conosco" no menu Classic · abre pelo ícone Ajuda do TopMenu (no
     Modern fica no supportSlot da sidebar). */
  const [helpOpen, setHelpOpen] = useState(false);
  const [companySettingsOpen, setCompanySettingsOpen] = useState(false);
  const [notifToggles, setNotifToggles] = useState(buildDefaultNotifState);
  /* Push Web (Browser) · flag único global por usuário · em prod, ligar dispara
     o prompt nativo do OneSignal Web Push · card 86ahm8qc9. */
  const [webPushEnabled, setWebPushEnabled] = useState(false);

  /* Logo da empresa · admin troca em Configurações · reflete no TopMenu. */
  const [companyLogo, setCompanyLogo] = useState(() => {
    try {
      return localStorage.getItem('sl-company-logo') || '/assets/logos/logo-lg-black.svg';
    } catch {
      return '/assets/logos/logo-lg-black.svg';
    }
  });
  const handleCompanyLogoChange = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCompanyLogo(reader.result);
        try { localStorage.setItem('sl-company-logo', reader.result); } catch { /* ignore */ }
      }
    };
    reader.readAsDataURL(file);
  }, []);

  function toggleNotif(key: string) {
    setNotifToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const avatarPrimaryItems = [
    /* Porta de entrada do perfil em tela cheia · é por aqui que se chega nele,
       não por URL direta. A rota vive fora do AppShell, então não tem slug no
       registry de navegação e o `navigateTo` não serve. */
    { label: 'Meu Perfil', icon: <User />, onClick: () => navigate('/profile') },
    { label: 'Minha Carreira', icon: <Compass /> },
    { label: 'Estratégia', icon: <Settings /> },
    { label: 'Alterar senha', icon: <Key /> },
  ];

  const avatarSecondaryItems = [
    /* Configuração da empresa · só admin (aparência global + padrões). */
    ...(currentProfile === 'admin'
      ? [
          { label: 'Configurações da Organização', icon: <Settings />, onClick: () => setCompanySettingsOpen(true) },
          /* Módulo Setup do legado, com o menu próprio dele. Não tem item no rail,
             mas tem slug no registry (`MODULE_SLUGS.setup`). "Setup" e não
             "Configurações": o vizinho é "Configurações da Organização", e dois
             "Configurações" seguidos não dizem qual é qual (revisão de DS do #86). */
          { label: 'Setup', icon: <Wrench />, onClick: () => navigateTo('setup') },
        ]
      : []),
    {
      label: 'Minhas Preferências',
      icon: <SlidersHorizontal />,
      onClick: () => setPrefsOpen(true),
    },
    { label: 'Sair', icon: <LogOut /> },
  ];

  const accountActionLabel = otherAccounts.length > 0
    ? `Gerenciar contas (${otherAccounts.length + 1})`
    : 'Gerenciar conta';

  const topMenuProps = {
    logoUrl: '/assets/logos/smartleader-logo.svg',
    /* Mesma pessoa do perfil em tela cheia · quem clica em "Meu Perfil"
       tem que encontrar lá a cara e o nome que viu aqui. Vem do mock do
       módulo pra os dois não desencontrarem. */
    user: { name: EMPLOYEE_PROFILE.name, avatarUrl: EMPLOYEE_PROFILE.avatarUrl },
    avatarPrimaryItems,
    avatarSecondaryItems,
    avatarAccount: {
      label: `${activeAccount.company.name} · ${ROLE_LABELS[activeAccount.role]}`,
      actionLabel: accountActionLabel,
      onClick: () => setAccountModalOpen(true),
    },
    onSiaClick: siaEnabled ? openSia : undefined,
    /* `leftAction` é o botão do TopMenu logo antes do sininho · hoje carrega o
       selo de papel (Administrador/Colaborador · sempre visível, pra quem vê
       o protótipo deployado saber qual visão está olhando mesmo com a
       DevFloatingBar fechada) ao lado do selo de estado do protótipo (ver
       usePrototypeToggle). */
    leftAction: prototypeToggle
      ? {
          icon: (
            <TopMenuLeftBadges
              roleLabel={profileInfo.label}
              onRoleToggle={() => setProfile(roleTarget)}
              roleActionHint={`Trocar para ${roleTargetLabel}`}
              prototype={prototypeToggle}
            />
          ),
          ariaLabel: `Visualizando como ${profileInfo.label}. ${prototypeToggle.ariaLabel}`,
          onClick: prototypeToggle.toggle,
        }
      : undefined,
    /* O gatilho do seletor de componente NÃO mora aqui.

       Morou: era o `leftAction` do TopMenu. O backdrop de qualquer modal
       se pinta por cima do header (`elementFromPoint` sobre o botão
       devolve o overlay da modal), então com uma modal aberta · que é
       justo quando se quer apontar um componente dela · o botão ficava
       inalcançável. Subir o z-index dele exigiria mexer no CSS do
       `@smartleader/ui` (invariante 12).

       O gatilho virou uma aba própria, em `devmode/ComponentPicker.tsx`,
       colada na borda esquerda acima da aba da barra de dev e acima de
       qualquer camada da UI. */
    avisosOpen: newsOpen,
    avisosSlot: (
      <NewsPop
        variant={newsVariant}
        browserControlsUrl="/assets/news/browser-controls.svg"
        iphoneMockupUrl="/assets/news/iphone-mockup.svg"
        onClose={dismissNews}
      />
    ),
    /* Sem SideMenu · Ajuda fica no TopMenu mesmo no variant Modern. */
    hideHelp: isModern && !hideSideMenu,
    onHelpClick: () => setHelpOpen(true),
    helpIcon: <Icon name="messages-square" variant="single" size={20} strokeWidth={1.67} />,
  };

  const shell = hideSideMenu ? (
    <div className={immersiveStyles.shell}>
      <TopMenu {...topMenuProps} />
      <div className={immersiveStyles.body}>
        <div className={immersiveStyles.main}>
          <div className={immersiveStyles.content}>{children}</div>
        </div>
      </div>
    </div>
  ) : (
    <AppShell
      topMenu={topMenuProps}
      sideMenu={{
        variant: sidebarVariant,
        mainNavItems,
        footerNavItems,
        activeId: activeModuleId,
        onSelect: navigateTo,
        onSubMenuSelect: navigateToSub,
        isCollapsed,
        onToggleCollapsed: toggleCollapsed,
        supportSlot: (
          <CommunicationHub
            items={communicationItems}
            role={currentProfile}
            userName={userFirstName}
            headerIcon={<Icon name="messages-square" variant="single" size={24} strokeWidth={1.67} />}
            triggerIcon={<Icon name="messages-square" variant="single" size={20} strokeWidth={1.67} />}
            compact
          />
        ),
      }}
      subHeader={{ variant: subHeaderVariant, tabs }}
    >
      {children}
    </AppShell>
  );

  return (
    <>
      {shell}

      {/* Preferências · pessoal pra todos os roles (admin igual aos demais). */}
      <PreferencesModal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title="Minhas Preferências"
        appearance={{
          themePreference,
          onThemePreferenceChange: setThemePreference,
        }}
        notifications={{
          data: NOTIF_DATA,
          toggles: notifToggles,
          onToggle: toggleNotif,
          webPush: {
            enabled: webPushEnabled,
            onChange: setWebPushEnabled,
          },
        }}
        language={{
          options: LANGUAGE_OPTIONS,
          selected: language,
          onSelect: setLanguage,
        }}
        menu={{
          variant: sidebarVariant,
          onVariantChange: setSidebarVariant,
        }}
      />

      {/* Configuração da empresa · só admin · aparência global + padrões. */}
      {currentProfile === 'admin' && (
        <CompanySettingsModal
          open={companySettingsOpen}
          onClose={() => setCompanySettingsOpen(false)}
          title="Configurações da Organização"
          appearance={{
            logoUrl: companyLogo,
            onLogoChange: handleCompanyLogoChange,
            headerColors,
            onHeaderColorsChange: setHeaderColors,
            fontOptions: FONT_OPTIONS,
            fontFamily,
            onFontFamilyChange: (id: string) => setFontFamily(id as FontFamily),
          }}
          defaults={{
            themeDefault: companyDefaults.theme,
            onThemeDefaultChange: setThemeDefault,
            languageOptions: LANGUAGE_OPTIONS,
            languageDefault: companyDefaults.language,
            onLanguageDefaultChange: setLanguageDefault,
            menuVariantDefault: companyDefaults.sidebarVariant,
            onMenuVariantDefaultChange: setSidebarVariantDefault,
          }}
        />
      )}

      <AccountSwitchModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        activeAccount={activeAccount}
        otherAccounts={otherAccounts}
        isAdmin={isAdmin}
        onSwitch={(account) => {
          setAccountModalOpen(false);
          onSwitchStart?.(account);
        }}
        onRemove={removeAccount}
      />

      {/* Fale conosco · Classic (ou qualquer shell sem SideMenu) abre pelo
          ícone Ajuda do TopMenu. No Modern com sidebar, o Hub vive no
          supportSlot. */}
      {(!isModern || hideSideMenu) && (
        <CommunicationHub
          items={communicationItems}
          role={currentProfile}
          userName={userFirstName}
          headerIcon={<Icon name="messages-square" variant="single" size={24} strokeWidth={1.67} />}
          open={helpOpen}
          onOpenChange={setHelpOpen}
          hideTrigger
        />
      )}

      <NotificationCentralModal
        open={notifOpen && currentProfile === 'admin'}
        onClose={closeNotif}
        adminName={activeAccount.name ?? 'Admin'}
      />
    </>
  );
}
