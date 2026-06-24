import { type CSSProperties, type ReactNode, useState } from 'react';
import {
  Compass,
  Key,
  LogOut,
  Network,
  Settings,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import {
  AppShell,
  AccountSwitchModal,
  CommunicationHub,
  Icon,
  NewsPop,
  PreferencesModal,
} from '@smartleader/ui';
import type { CommunicationHubItem } from '@smartleader/ui';
import BR from 'country-flag-icons/react/3x2/BR';
import ES from 'country-flag-icons/react/3x2/ES';
import US from 'country-flag-icons/react/3x2/US';
import DE from 'country-flag-icons/react/3x2/DE';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import { useCompanyDefaults } from '../../hooks/useCompanyDefaults';
import { useFontFamily } from '../../hooks/useFontFamily';
import { useLanguage } from '../../hooks/useLanguage';
import { useLinkedAccounts } from '../../hooks/useLinkedAccounts';
import { useNavigation } from '../../hooks/useNavigation';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNewsPop } from '../../hooks/useNewsPop';
import { useProfile } from '../../hooks/useProfile';
import { useSiaActions } from '@smartleader/ui';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import { useTheme } from '../../hooks/useTheme';
import { useTopMenuCustom } from '../../hooks/useTopMenuCustom';
import { NOTIF_DATA, buildDefaultNotifState } from '../../config/notifications';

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
  const { activeModuleId, navigateTo } = useNavigation();
  const { mainNavItems, footerNavItems } = useNavigationItems();
  const { open: openSia } = useSiaActions();
  const { currentProfile } = useProfile();
  const { language, setLanguage } = useLanguage();
  const {
    defaults: companyDefaults,
    setThemeDefault,
    setLanguageDefault,
    setSidebarVariantDefault,
  } = useCompanyDefaults();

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
  const [notifToggles, setNotifToggles] = useState(buildDefaultNotifState);

  function toggleNotif(key: string) {
    setNotifToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const avatarPrimaryItems = [
    { label: 'Meu Perfil', icon: <User /> },
    { label: 'Minha Carreira', icon: <Compass /> },
    { label: 'Estratégia', icon: <Settings /> },
    { label: 'Alterar senha', icon: <Key /> },
  ];

  const avatarSecondaryItems = [
    { label: 'Configuração', icon: <Settings /> },
    {
      label: 'Preferências',
      icon: <SlidersHorizontal />,
      onClick: () => setPrefsOpen(true),
    },
    { label: 'Sair', icon: <LogOut /> },
  ];

  const accountActionLabel = otherAccounts.length > 0
    ? `Gerenciar contas (${otherAccounts.length + 1})`
    : 'Gerenciar conta';

  return (
    <>
      <AppShell
        topMenu={{
          logoUrl: '/assets/logos/smartleader-logo.svg',
          user: { name: 'Bruno Delorence', avatarUrl: '/assets/avatar-default.jpg' },
          avatarPrimaryItems,
          avatarSecondaryItems,
          avatarAccount: {
            label: `${activeAccount.company.name} · ${ROLE_LABELS[activeAccount.role]}`,
            actionLabel: accountActionLabel,
            onClick: () => setAccountModalOpen(true),
          },
          /* Colaborador acessa o organograma direto pelo header · saiu do
             sidemenu pra não ocupar espaço de menu lateral. */
          leftAction: currentProfile === 'collaborator'
            ? {
                icon: <Network size={22} color="#F9FAFB" strokeWidth={1.5} />,
                ariaLabel: 'Organograma',
                onClick: () => navigateTo('hierarquia'),
              }
            : undefined,
          onSiaClick: openSia,
          avisosOpen: newsOpen,
          avisosSlot: (
            <NewsPop
              variant={newsVariant}
              browserControlsUrl="/assets/news/browser-controls.svg"
              iphoneMockupUrl="/assets/news/iphone-mockup.svg"
              onClose={dismissNews}
            />
          ),
          hideHelp: isModern,
          onHelpClick: () => setHelpOpen(true),
          helpIcon: <Icon name="messages-square" variant="single" size={20} strokeWidth={1.67} />,
        }}
        sideMenu={{
          variant: sidebarVariant,
          mainNavItems,
          footerNavItems,
          activeId: activeModuleId,
          onSelect: navigateTo,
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

      <PreferencesModal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        /* Admin também define o padrão da empresa · subtítulo reflete isso. */
        subtitle={
          currentProfile === 'admin'
            ? 'Personalize sua experiência e defina o padrão da empresa'
            : undefined
        }
        appearance={{
          themePreference,
          onThemePreferenceChange: setThemePreference,
          /* Customização de cabeçalho e tipografia é exclusiva do admin ·
             leader/collaborator só veem o Tema da interface. Omitir as props
             esconde as seções (PreferencesModal as renderiza só quando presentes).
             O padrão de tema da empresa também é admin-only. */
          ...(currentProfile === 'admin' && {
            headerColors,
            onHeaderColorsChange: setHeaderColors,
            fontOptions: FONT_OPTIONS,
            fontFamily,
            onFontFamilyChange: (id: string) => setFontFamily(id as 'inter' | 'nunito-sans'),
            themeCompanyDefault: companyDefaults.theme,
            onThemeCompanyDefaultChange: setThemeDefault,
          }),
        }}
        notifications={{
          data: NOTIF_DATA,
          toggles: notifToggles,
          onToggle: toggleNotif,
        }}
        language={{
          options: LANGUAGE_OPTIONS,
          selected: language,
          onSelect: setLanguage,
          ...(currentProfile === 'admin' && {
            companyDefault: companyDefaults.language,
            onCompanyDefaultChange: setLanguageDefault,
          }),
        }}
        menu={{
          variant: sidebarVariant,
          onVariantChange: setSidebarVariant,
          ...(currentProfile === 'admin' && {
            companyDefault: companyDefaults.sidebarVariant,
            onCompanyDefaultChange: setSidebarVariantDefault,
          }),
        }}
      />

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

      {/* Fale conosco · no menu Classic não há card de suporte na sidebar,
          então o ícone Ajuda do TopMenu abre a mesma modal (controlado,
          sem trigger próprio). No Modern, o CommunicationHub vive no
          supportSlot da sidebar. */}
      {!isModern && (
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
    </>
  );
}
