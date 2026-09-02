import { type CSSProperties, type ReactNode, useCallback, useState } from 'react';
import {
  Compass,
  Key,
  LogOut,
  Settings,
  SlidersHorizontal,
  User,
  Crosshair,
  X,
} from 'lucide-react';
import {
  AppShell,
  AccountSwitchModal,
  CommunicationHub,
  CompanySettingsModal,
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
import type { FontFamily } from '../../contexts/FontFamilyContext';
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
import { useComponentPicker } from '../../hooks/useComponentPicker';
import {
  PICKER_TOGGLE_LABEL_OFF,
  PICKER_TOGGLE_LABEL_ON,
} from '../devmode/componentSource';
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
  const { active: pickerActive, toggle: togglePicker } = useComponentPicker();
  const { variant: sidebarVariant, setVariant: setSidebarVariant, isModern, isCollapsed, toggleCollapsed } = useSidebarVariant();
  const { isOpen: newsOpen, variant: newsVariant, dismiss: dismissNews } = useNewsPop();
  const { activeAccount, otherAccounts, isAdmin, removeAccount } = useLinkedAccounts();
  const { activeModuleId, navigateTo, navigateToSub } = useNavigation();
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
    { label: 'Meu Perfil', icon: <User /> },
    { label: 'Minha Carreira', icon: <Compass /> },
    { label: 'Estratégia', icon: <Settings /> },
    { label: 'Alterar senha', icon: <Key /> },
  ];

  const avatarSecondaryItems = [
    /* Configuração da empresa · só admin (aparência global + padrões). */
    ...(currentProfile === 'admin'
      ? [{ label: 'Configurações da Organização', icon: <Settings />, onClick: () => setCompanySettingsOpen(true) }]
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
          /* Seletor de componente · dev-only, porque a localização vem do
             `_debugStack` do fiber, que o React não popula em produção.

             Usa a forma de OBJETO do `leftAction` (um botão), que é o contrato
             do `@smartleader/ui` publicado · assim a ferramenta funciona em
             qualquer instalação, sem depender de versão nova do pacote. O
             estado ligado aparece na troca do ícone, já que o contrato antigo
             não tem prop de estado.

             O slot ficou livre porque a alça de reabrir a DevFloatingBar voltou
             pra própria barra. */
          leftAction: import.meta.env.DEV
            ? {
                /* `Crosshair` e `X` são ícones antigos do lucide · o range
                   declarado é `^1.24.0` e quem instalou há meses não
                   necessariamente tem os nomes recentes. Ícone inexistente vira
                   `undefined` e quebra o render. */
                icon: pickerActive ? (
                  <X size={20} strokeWidth={2.4} />
                ) : (
                  <Crosshair size={20} strokeWidth={2} />
                ),
                ariaLabel: pickerActive
                  ? PICKER_TOGGLE_LABEL_ON
                  : PICKER_TOGGLE_LABEL_OFF,
                onClick: togglePicker,
              }
            : undefined,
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
