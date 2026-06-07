import { type ReactNode, useState } from 'react';
import {
  Key,
  LogOut,
  Settings,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import {
  AppShell,
  AccountSwitchModal,
  NewsPop,
  PreferencesModal,
} from '@smartleader/ui';
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import { useFontFamily } from '../../hooks/useFontFamily';
import { useLinkedAccounts } from '../../hooks/useLinkedAccounts';
import { useNavigation } from '../../hooks/useNavigation';
import { useNavigationItems } from '../../hooks/useNavigationItems';
import { useNewsPop } from '../../hooks/useNewsPop';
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

const LANGUAGE_OPTIONS = [
  { id: 'pt-BR', label: 'Português (Brasil)' },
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
  const { open: openSia } = useSiaActions();

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [language, setLanguage] = useState('pt-BR');
  const [notifToggles, setNotifToggles] = useState(buildDefaultNotifState);

  function toggleNotif(key: string) {
    setNotifToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const avatarPrimaryItems = [
    { label: 'Meu Perfil', icon: <User /> },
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
        }}
        sideMenu={{
          variant: sidebarVariant,
          mainNavItems,
          footerNavItems,
          activeId: activeModuleId,
          onSelect: navigateTo,
          onSubMenuSelect: navigateToSub,
          isCollapsed,
          onToggleCollapsed: toggleCollapsed,
        }}
        subHeader={{ variant: subHeaderVariant, tabs }}
      >
        {children}
      </AppShell>

      <PreferencesModal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        appearance={{
          themePreference,
          onThemePreferenceChange: setThemePreference,
          headerColors,
          onHeaderColorsChange: setHeaderColors,
          fontOptions: FONT_OPTIONS,
          fontFamily,
          onFontFamilyChange: (id) => setFontFamily(id as 'inter' | 'nunito-sans'),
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
        }}
        menu={{
          variant: sidebarVariant,
          onVariantChange: setSidebarVariant,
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
    </>
  );
}
