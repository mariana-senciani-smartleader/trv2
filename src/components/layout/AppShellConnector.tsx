import { type ReactNode, useEffect, useMemo, useState } from 'react';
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
import type { LinkedAccount } from '../../contexts/LinkedAccountsContext';
import { useFontFamily } from '../../hooks/useFontFamily';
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
  const { activeModuleId, navigateTo } = useNavigation();
  const { mainNavItems, footerNavItems } = useNavigationItems();
  const { open: openSia } = useSiaActions();
  const { currentProfile } = useProfile();

  const communicationItems: CommunicationHubItem[] = [
    {
      id: 'ouvidoria',
      label: 'Abrir chamado na Ouvidoria',
      icon: <Icon name="message-chat-circle" variant="duo" size={20} />,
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

  /* Workaround · `@smartleader/ui@0.7.0` SideMenu não dispara onSelect em items
     leaf do submenu (clique silenciosamente vira noop). Remover quando o fix
     descrito em `.sml-ui-pending/2026-05-22-sidemenu-leaf-onselect.md` for
     aplicado no sml-ui. Aqui interceptamos clicks em buttons com classe
     contendo "subMenuItem", mapeamos label → id via config de navegação, e
     disparamos navigateTo. */
  const submenuLabelToId = useMemo(() => {
    const map = new Map<string, string>();
    const collect = (items: typeof mainNavItems) => {
      items.forEach((nav) => {
        nav.subMenu?.forEach((sub) => {
          const subHasChildren = (sub.children?.length ?? 0) > 0;
          if (!subHasChildren) {
            map.set(sub.label.trim().toLowerCase(), sub.id);
          } else {
            sub.children?.forEach((nested) => {
              map.set(nested.label.trim().toLowerCase(), nested.id);
            });
          }
        });
      });
    };
    collect(mainNavItems);
    collect(footerNavItems);
    return map;
  }, [mainNavItems, footerNavItems]);

  useEffect(() => {
    if (submenuLabelToId.size === 0) return;
    function handler(e: MouseEvent) {
      const target = (e.target as Element | null)?.closest('button');
      if (!target) return;
      const className = typeof target.className === 'string' ? target.className : '';
      if (!className.includes('subMenuItem')) return;
      const firstChild = target.firstChild;
      const label = (firstChild?.textContent ?? '').trim().toLowerCase();
      if (!label) return;
      const id = submenuLabelToId.get(label);
      if (!id) return;
      navigateTo(id);
    }
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [submenuLabelToId, navigateTo]);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [language, setLanguage] = useState('pt-BR');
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
              headerIcon={<Icon name="headphones-03" variant="duo" size={24} />}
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
