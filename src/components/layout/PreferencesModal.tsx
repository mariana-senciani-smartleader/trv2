import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SlidersHorizontal, Palette, Bell, Globe, PanelLeft, X, Search } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useSidebarVariant } from '../../hooks/useSidebarVariant';
import { useTopMenuCustom } from '../../hooks/useTopMenuCustom';
import { useFontFamily } from '../../hooks/useFontFamily';
import styles from './PreferencesModal.module.css';

type TabId = 'appearance' | 'notifications' | 'language' | 'menu';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const tabs: Tab[] = [
  { id: 'appearance', label: 'Aparência', icon: <Palette size={16} strokeWidth={1.67} /> },
  { id: 'notifications', label: 'Notificações', icon: <Bell size={16} strokeWidth={1.67} /> },
  { id: 'language', label: 'Idioma', icon: <Globe size={16} strokeWidth={1.67} /> },
  { id: 'menu', label: 'Menu', icon: <PanelLeft size={16} strokeWidth={1.67} /> },
];

const HEADER_BG_COLORS = [
  '#101828', '#1e1b4b', '#1e3a5f', '#14532d',
  '#4c1d95', '#6b21a8', '#831843', '#78350f',
];

const HEADER_BORDER_COLORS = [
  '#ef6820', '#f59e0b', '#10b981', '#3b82f6',
  '#8b5cf6', '#ec4899', '#f43f5e', '#14b8a6',
];

function ThemePreview({ variant }: { variant: 'light' | 'dark' }) {
  const isLight = variant === 'light';
  return (
    <div className={isLight ? styles.themePreviewLight : styles.themePreviewDark}>
      <div className={styles.themePreviewNav} />
      <div className={styles.themePreviewSidebar}>
        <div className={styles.themePreviewSidebarItems}>
          <div className={styles.themePreviewSidebarDot} />
          <div className={styles.themePreviewSidebarLine} />
          <div className={styles.themePreviewSidebarLine} />
          <div className={styles.themePreviewSidebarLine} />
          <div className={styles.themePreviewSidebarLine} />
        </div>
      </div>
      <div className={styles.themePreviewContent} />
      <div className={`${styles.themePreviewContent} ${styles.themePreviewContentAlt}`} />
    </div>
  );
}

function CustomColorPicker({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const pickerRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.customPickerWrapper}>
      <button
        className={styles.colorSwatchCustom}
        onClick={() => pickerRef.current?.click()}
        aria-label="Cor personalizada"
        type="button"
      />
      <input
        ref={pickerRef}
        type="color"
        className={styles.customPickerColorInput}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

interface FontOption {
  id: 'inter' | 'nunito-sans';
  name: string;
  family: string;
  preview: string;
}

const FONT_OPTIONS: FontOption[] = [
  { id: 'inter', name: 'Inter', family: "'Inter', sans-serif", preview: 'A tipografia define a personalidade.' },
  { id: 'nunito-sans', name: 'Nunito Sans', family: "'Nunito Sans', sans-serif", preview: 'A tipografia define a personalidade.' },
];

function AppearanceTab() {
  const { preference, setPreference } = useTheme();
  const { colors, setColors } = useTopMenuCustom();
  const { fontFamily, setFontFamily } = useFontFamily();

  return (
    <>
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleRow}>
            <span className={styles.sectionTitle}>Tema da Interface</span>
            <span className={styles.betaBadge}>Beta</span>
          </div>
          <span className={styles.sectionSubtitle}>Selecione ou customize seu Tema</span>
        </div>
        <div className={styles.themeCards}>
          <div className={styles.themeCard} onClick={() => setPreference('system')}>
            <div className={`${styles.themeCardPreview} ${preference === 'system' ? styles.themeCardPreviewSelected : ''}`}>
              <div className={styles.themePreviewSystem}>
                <div className={styles.themePreviewSystemLight}>
                  <div className={styles.themePreviewNav} />
                  <div className={styles.themePreviewSidebar}>
                    <div className={styles.themePreviewSidebarItems}>
                      <div className={styles.themePreviewSidebarDot} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                    </div>
                  </div>
                  <div className={styles.themePreviewContent} />
                  <div className={`${styles.themePreviewContent} ${styles.themePreviewContentAlt}`} />
                </div>
                <div className={styles.themePreviewSystemDark}>
                  <div className={styles.themePreviewNav} />
                  <div className={styles.themePreviewSidebar}>
                    <div className={styles.themePreviewSidebarItems}>
                      <div className={styles.themePreviewSidebarDot} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                      <div className={styles.themePreviewSidebarLine} />
                    </div>
                  </div>
                  <div className={styles.themePreviewContent} />
                  <div className={`${styles.themePreviewContent} ${styles.themePreviewContentAlt}`} />
                </div>
              </div>
              <div className={`${styles.themeCardRadio} ${preference === 'system' ? styles.themeCardRadioSelected : ''}`}>
                {preference === 'system' && <div className={styles.themeCardRadioDot} />}
              </div>
            </div>
            <span className={styles.themeCardLabel}>Sistema</span>
          </div>
          <div className={styles.themeCard} onClick={() => setPreference('light')}>
            <div className={`${styles.themeCardPreview} ${preference === 'light' ? styles.themeCardPreviewSelected : ''}`}>
              <ThemePreview variant="light" />
              <div className={`${styles.themeCardRadio} ${preference === 'light' ? styles.themeCardRadioSelected : ''}`}>
                {preference === 'light' && <div className={styles.themeCardRadioDot} />}
              </div>
            </div>
            <span className={styles.themeCardLabel}>Tema Claro</span>
          </div>
          <div className={styles.themeCard} onClick={() => setPreference('dark')}>
            <div className={`${styles.themeCardPreview} ${styles.themeCardPreviewDark} ${preference === 'dark' ? styles.themeCardPreviewSelected : ''}`}>
              <ThemePreview variant="dark" />
              <div className={`${styles.themeCardRadio} ${styles.themeCardRadioDark} ${preference === 'dark' ? styles.themeCardRadioSelected : ''}`}>
                {preference === 'dark' && <div className={styles.themeCardRadioDot} />}
              </div>
            </div>
            <span className={styles.themeCardLabel}>Tema Escuro</span>
          </div>
        </div>
      </div>

      <hr className={styles.sectionDivider} />

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Cor do Cabeçalho</span>
          <span className={styles.sectionSubtitle}>Selecione uma cor para o fundo do cabeçalho</span>
        </div>
        <div className={styles.colorPicker}>
          {HEADER_BG_COLORS.map((color) => (
            <button
              key={color}
              className={`${styles.colorSwatch} ${colors.headerBg === color ? styles.colorSwatchSelected : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => setColors({ ...colors, headerBg: color })}
              aria-label={`Cor ${color}`}
              type="button"
            />
          ))}
        </div>
      </div>

      <hr className={styles.sectionDivider} />

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Cor da Borda do Cabeçalho</span>
          <span className={styles.sectionSubtitle}>Selecione uma cor para a borda inferior do cabeçalho</span>
        </div>
        <div className={styles.colorPicker}>
          {HEADER_BORDER_COLORS.map((color) => (
            <button
              key={color}
              className={`${styles.colorSwatch} ${colors.headerBorder === color ? styles.colorSwatchSelected : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => setColors({ ...colors, headerBorder: color })}
              aria-label={`Cor ${color}`}
              type="button"
            />
          ))}
          <CustomColorPicker
            value={colors.headerBorder}
            onChange={(val) => setColors({ ...colors, headerBorder: val })}
          />
        </div>
      </div>

      <hr className={styles.sectionDivider} />

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Tipografia</span>
          <span className={styles.sectionSubtitle}>Selecione a fonte utilizada na plataforma</span>
        </div>
        <div className={styles.fontCards}>
          {FONT_OPTIONS.map((font) => {
            const isSelected = fontFamily === font.id;
            return (
              <button
                key={font.id}
                className={`${styles.fontCard} ${isSelected ? styles.fontCardSelected : ''}`}
                onClick={() => setFontFamily(font.id)}
                type="button"
              >
                <div className={styles.fontCardPreview} style={{ fontFamily: font.family }}>
                  <span className={styles.fontCardSample}>Aa</span>
                  <span className={styles.fontCardText}>{font.preview}</span>
                </div>
                <div className={styles.fontCardFooter}>
                  <div className={`${styles.fontCardRadio} ${isSelected ? styles.fontCardRadioSelected : ''}`}>
                    {isSelected && <div className={styles.themeCardRadioDot} />}
                  </div>
                  <span className={styles.fontCardName}>{font.name}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

type NotifChannel = 'central' | 'email';

interface NotifItem {
  label: string;
  channels: NotifChannel[];
  defaults?: Partial<Record<NotifChannel, boolean>>;
}

interface NotifGroup {
  name: string;
  items: NotifItem[];
}

interface NotifSection {
  module: string;
  channels: NotifChannel[];
  groups: NotifGroup[];
}

const NOTIF_DATA: NotifSection[] = [
  {
    module: 'Treinamento',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'Fórum',
        items: [
          { label: 'Novos tópicos', channels: ['central', 'email'] },
          { label: 'Novos comentários em tópicos criados por você', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Perfil',
    channels: ['central'],
    groups: [
      {
        name: 'Cadastros',
        items: [
          { label: 'Alteração no perfil do colaborador', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Feedback',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'Feedback',
        items: [
          { label: 'Novos Feedbacks', channels: ['central', 'email'] },
          { label: 'Novas respostas à solicitações de feedbacks', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Marketplace',
    channels: ['central'],
    groups: [
      {
        name: 'Pedidos',
        items: [
          { label: 'Novo pedido', channels: ['central'] },
        ],
      },
      {
        name: 'Alerta de estoque',
        items: [
          { label: 'Alerta de estoque baixo', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Metas',
    channels: ['central'],
    groups: [
      {
        name: 'Validação de metas',
        items: [
          { label: 'Nova meta aguardando validação', channels: ['central'], defaults: { central: true } },
          { label: 'Meta revisada aguardando validação', channels: ['central'], defaults: { central: true } },
        ],
      },
      {
        name: 'Apuração de metas',
        items: [
          { label: 'Resultado da apuração', channels: ['central'] },
        ],
      },
    ],
  },
  {
    module: 'Desempenho',
    channels: ['central', 'email'],
    groups: [
      {
        name: 'PDI',
        items: [
          { label: 'Alteração no Status do PDI', channels: ['central', 'email'] },
          { label: 'PDI em Atraso', channels: ['central', 'email'] },
        ],
      },
    ],
  },
  {
    module: 'Reuniões',
    channels: ['central'],
    groups: [
      {
        name: 'Reuniões 1:1',
        items: [
          { label: 'Lembrete de reunião', channels: ['central'] },
        ],
      },
    ],
  },
];

const CHANNEL_LABELS: Record<NotifChannel, string> = {
  central: 'Smartleader',
  email: 'Email',
};

function buildDefaultState(): Record<string, boolean> {
  const state: Record<string, boolean> = {};
  for (const section of NOTIF_DATA) {
    for (const group of section.groups) {
      for (const item of group.items) {
        for (const ch of item.channels) {
          const key = `${section.module}:${group.name}:${item.label}:${ch}`;
          state[key] = item.defaults?.[ch] ?? false;
        }
      }
    }
  }
  return state;
}

function NotificationsTab() {
  const [search, setSearch] = useState('');
  const [toggles, setToggles] = useState(buildDefaultState);

  function handleToggle(key: string) {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const query = search.toLowerCase().trim();

  const filtered = NOTIF_DATA.map((section) => {
    const groups = section.groups
      .map((group) => {
        const items = group.items.filter(
          (item) =>
            !query ||
            item.label.toLowerCase().includes(query) ||
            group.name.toLowerCase().includes(query) ||
            section.module.toLowerCase().includes(query),
        );
        return { ...group, items };
      })
      .filter((g) => g.items.length > 0);
    return { ...section, groups };
  }).filter((s) => s.groups.length > 0);

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>Preferências de Notificações</span>
        <span className={styles.sectionSubtitle}>Configure como e quando deseja receber notificações</span>
      </div>

      <div className={styles.notifSearchWrapper}>
        <Search size={16} strokeWidth={1.67} className={styles.notifSearchIcon} />
        <input
          type="text"
          className={styles.notifSearchInput}
          placeholder="Pesquisar notificações"
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.notifSections}>
        {filtered.map((section) => (
          <div key={section.module}>
            <div className={styles.notifModuleTitle}>{section.module}</div>

            {section.groups.map((group) => (
              <div key={group.name} className={styles.notifGroup}>
                <div className={styles.notifGroupHeader}>
                  <span className={styles.notifGroupName}>{group.name}</span>
                  <div className={styles.notifChannelLabels}>
                    {section.channels.map((ch) => (
                      <span key={ch} className={styles.notifChannelLabel}>
                        {CHANNEL_LABELS[ch]}
                      </span>
                    ))}
                  </div>
                </div>

                {group.items.map((item) => (
                  <div key={item.label} className={styles.notifItem}>
                    <span className={styles.notifItemLabel}>{item.label}</span>
                    <div className={styles.notifItemToggles}>
                      {section.channels.map((ch) => {
                        const key = `${section.module}:${group.name}:${item.label}:${ch}`;
                        const hasChannel = item.channels.includes(ch);
                        return (
                          <div key={ch} className={styles.notifToggleSlot}>
                            {hasChannel && (
                              <button
                                className={`${styles.toggle} ${(toggles[key] ?? false) ? styles.toggleOn : ''}`}
                                onClick={() => handleToggle(key)}
                                type="button"
                                aria-label={`${item.label} - ${CHANNEL_LABELS[ch]}`}
                              >
                                <span className={styles.toggleKnob} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface LanguageOption {
  id: string;
  label: string;
  flag: string;
}

const languages: LanguageOption[] = [
  { id: 'pt-br', label: 'Português (Brasil)', flag: '/assets/icons/flag-br.svg' },
  { id: 'en-us', label: 'English (US)', flag: '/assets/icons/flag-us.svg' },
  { id: 'es-es', label: 'Español (España)', flag: '/assets/icons/flag-es.svg' },
];

function LanguageTab() {
  const [selected, setSelected] = useState('pt-br');

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>Idioma da Plataforma</span>
        <span className={styles.sectionSubtitle}>Selecione o idioma de exibição</span>
      </div>
      {languages.map((lang) => (
        <button
          key={lang.id}
          className={`${styles.languageOption} ${selected === lang.id ? styles.languageOptionSelected : ''}`}
          onClick={() => setSelected(lang.id)}
          type="button"
        >
          <img
            src={lang.flag}
            alt={lang.id}
            className={styles.languageFlag}
          />
          <span className={styles.languageName}>{lang.label}</span>
        </button>
      ))}
    </div>
  );
}

function ClassicMenuPreview() {
  return (
    <>
      <div className={styles.menuPreviewNav}>
        <div className={styles.menuPreviewNavDots}>
          <div className={styles.menuPreviewNavDot} />
          <div className={styles.menuPreviewNavDot} />
          <div className={styles.menuPreviewNavDot} />
        </div>
      </div>
      <div className={styles.menuPreviewSidebarClassic}>
        <div className={`${styles.menuPreviewIconDot} ${styles.menuPreviewIconDotActive}`} />
        <div className={styles.menuPreviewIconDot} />
        <div className={styles.menuPreviewIconDot} />
        <div className={styles.menuPreviewIconDot} />
        <div className={styles.menuPreviewIconDot} />
      </div>
      <div className={`${styles.menuPreviewContent} ${styles.menuPreviewContentCard1} ${styles.menuPreviewContentCard1Classic}`} />
      <div className={`${styles.menuPreviewContent} ${styles.menuPreviewContentCard2} ${styles.menuPreviewContentCard2Classic}`} />
    </>
  );
}

function ModernMenuPreview() {
  return (
    <>
      <div className={styles.menuPreviewNav}>
        <div className={styles.menuPreviewNavDots}>
          <div className={styles.menuPreviewNavDot} />
          <div className={styles.menuPreviewNavDot} />
          <div className={styles.menuPreviewNavDot} />
        </div>
      </div>
      <div className={styles.menuPreviewSidebarModern}>
        <div className={`${styles.menuPreviewModernItem} ${styles.menuPreviewModernItemActive}`}>
          <div className={`${styles.menuPreviewModernDot} ${styles.menuPreviewModernDotActive}`} />
          <div className={`${styles.menuPreviewModernLine} ${styles.menuPreviewModernLineActive}`} />
        </div>
        <div className={styles.menuPreviewModernItem}>
          <div className={styles.menuPreviewModernDot} />
          <div className={styles.menuPreviewModernLine} />
        </div>
        <div className={styles.menuPreviewModernItem}>
          <div className={styles.menuPreviewModernDot} />
          <div className={styles.menuPreviewModernLine} />
        </div>
        <div className={styles.menuPreviewModernItem}>
          <div className={styles.menuPreviewModernDot} />
          <div className={styles.menuPreviewModernLine} />
        </div>
        <div className={styles.menuPreviewModernItem}>
          <div className={styles.menuPreviewModernDot} />
          <div className={styles.menuPreviewModernLine} />
        </div>
      </div>
      <div className={`${styles.menuPreviewContent} ${styles.menuPreviewContentCard1} ${styles.menuPreviewContentCard1Modern}`} />
      <div className={`${styles.menuPreviewContent} ${styles.menuPreviewContentCard2} ${styles.menuPreviewContentCard2Modern}`} />
    </>
  );
}

function MenuTab() {
  const { isModern, setVariant } = useSidebarVariant();

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>Estilo do Menu</span>
        <span className={styles.sectionSubtitle}>Escolha o layout do menu lateral</span>
      </div>
      <div className={styles.menuCards}>
        <div className={styles.menuCard} onClick={() => setVariant('classic')}>
          <div className={`${styles.menuCardPreview} ${!isModern ? styles.menuCardPreviewSelected : ''}`}>
            <ClassicMenuPreview />
            <div className={`${styles.themeCardRadio} ${!isModern ? styles.themeCardRadioSelected : ''}`}>
              {!isModern && <div className={styles.themeCardRadioDot} />}
            </div>
          </div>
          <span className={styles.menuCardLabel}>Padrão</span>
        </div>
        <div className={styles.menuCard} onClick={() => setVariant('modern')}>
          <div className={`${styles.menuCardPreview} ${isModern ? styles.menuCardPreviewSelected : ''}`}>
            <ModernMenuPreview />
            <div className={`${styles.themeCardRadio} ${isModern ? styles.themeCardRadioSelected : ''}`}>
              {isModern && <div className={styles.themeCardRadioDot} />}
            </div>
          </div>
          <span className={styles.menuCardLabel}>Expandido</span>
        </div>
      </div>
    </div>
  );
}

const TAB_CONTENT: Record<TabId, () => React.JSX.Element> = {
  appearance: AppearanceTab,
  notifications: NotificationsTab,
  language: LanguageTab,
  menu: MenuTab,
};

interface PreferencesModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PreferencesModal({ open, onClose }: PreferencesModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>('appearance');
  const [canScrollDown, setCanScrollDown] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const checkScroll = useCallback(() => {
    const el = contentRef.current;
    if (!el) { setCanScrollDown(false); return; }
    setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 2);
  }, []);

  useEffect(() => {
    if (!open) return;
    const el = contentRef.current;
    if (el) el.scrollTop = 0;
    requestAnimationFrame(checkScroll);
  }, [activeTab, open, checkScroll]);

  if (!open) return null;

  const TabContent = TAB_CONTENT[activeTab];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.headerIcon}>
            <SlidersHorizontal strokeWidth={1.67} />
          </div>
          <div className={styles.headerText}>
            <span className={styles.headerTitle}>Preferências</span>
            <span className={styles.headerSubtitle}>Personalize sua experiência na plataforma</span>
          </div>
          <button className={styles.closeButton} onClick={onClose} type="button" aria-label="Fechar">
            <X strokeWidth={1.67} />
          </button>
        </div>

        <div className={styles.body}>
          <nav className={styles.sidebar}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`${styles.sidebarItem} ${activeTab === tab.id ? styles.sidebarItemActive : ''}`}
                onClick={() => setActiveTab(tab.id)}
                type="button"
              >
                <span className={styles.sidebarItemIcon}>{tab.icon}</span>
                <span className={styles.sidebarItemLabel}>{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className={styles.content} ref={contentRef} onScroll={checkScroll}>
            <TabContent />
          </div>

          <div className={`${styles.scrollFade} ${canScrollDown ? styles.scrollFadeVisible : ''}`} />
        </div>

        <div className={styles.footer}>
          <button className={styles.buttonCancel} onClick={onClose} type="button">
            Cancelar
          </button>
          <button className={styles.buttonSave} onClick={onClose} type="button">
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
