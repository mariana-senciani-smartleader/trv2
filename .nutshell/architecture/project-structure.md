---
title: Project structure · árvore anotada
updated: 2026-04-18
author: allan
tags: [architecture, structure]
related: [001-stack.md]
---

# Project structure

Árvore anotada do repo. Mantida como referência humana. Código é a fonte de verdade; atualizar quando a estrutura mudar significativamente.

```
smartleader-nutshell/
├── CLAUDE.md                         # Índice fino: invariantes + guia de navegação pra .nutshell/
├── .nutshell/                        # Memória viva do projeto (ver .nutshell/README.md)
├── index.html                        # Entry HTML (favicon.png, title "Nutshell")
├── public/
│   ├── favicon.png                   # Favicon Smartleader (PNG 32x27)
│   └── assets/
│       ├── avatar-default.jpg        # Avatar padrão do usuário
│       ├── logos/
│       │   ├── smartleader-logo.svg     # Logo completo (TopMenu)
│       │   ├── smartleader-squirrel.svg # Esquilo isolado (transição de conta)
│       │   └── smartleader-wordmark.svg # Logotipo escrito
│       └── icons/flag-br.svg         # Bandeira BR (dropdown idioma)
├── src/
│   ├── main.tsx                      # Entry point (providers stack)
│   ├── App.tsx                       # Root: AppShell + DevMode + TransitionOverlay
│   ├── config/
│   │   ├── navigation/
│   │   │   ├── types.ts              # NavItemData, SubMenuItem, NavigationConfig
│   │   │   ├── admin.tsx             # Nav items do Admin (10 módulos + Smartapps)
│   │   │   ├── leader.tsx            # Nav items do Líder (9 módulos, sem Smartapps)
│   │   │   ├── collaborator.tsx      # Nav items do Colaborador (4 módulos)
│   │   │   └── index.ts              # getNavItemsForProfile(): mapa central
│   │   └── icons/
│   │       └── sideMenuIcons.tsx     # SVGs custom duo-color dos módulos
│   ├── contexts/
│   │   ├── ThemeContext.tsx             # Tema: light | dark | system
│   │   ├── ProfileContext.tsx           # Perfil dev mode: admin | leader | collaborator
│   │   ├── LinkedAccountsContext.tsx    # Contas vinculadas (multi-account switching)
│   │   ├── DevModeContext.tsx           # Dev mode: import.meta.env.DEV, welcome modal
│   │   ├── FontFamilyContext.tsx        # Fonte: Inter | Nunito Sans
│   │   ├── SidebarVariantContext.tsx    # Menu: classic | modern
│   │   └── TopMenuCustomContext.tsx     # Cores customizadas do header
│   ├── hooks/
│   │   ├── useTheme.ts               # { theme, preference, setPreference, isDark }
│   │   ├── useProfile.ts             # { currentProfile, setProfile, profileInfo }
│   │   ├── useLinkedAccounts.ts      # { accounts, switchAccount, addAccount, removeAccount }
│   │   ├── useDevMode.ts             # { isDevMode, showWelcome, dismissWelcome }
│   │   ├── useFontFamily.ts          # { fontFamily, setFontFamily }
│   │   ├── useNavigationItems.ts     # Nav items filtrados pelo perfil ativo
│   │   ├── useSidebarVariant.ts      # { isModern, setVariant }
│   │   └── useTopMenuCustom.ts       # { colors, setColors }
│   ├── styles/
│   │   ├── tokens.css                # Design tokens (:root + dark + dev mode --sl-dev-*)
│   │   ├── typography.css            # Classes utilitárias de tipografia
│   │   └── global.css                # Reset, base styles, scrollbar, transitions
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx/css         # Shell principal
│   │   │   ├── TopMenu.tsx/css          # Header fixo (ícones Figma DS 4.0)
│   │   │   ├── SideMenu.tsx             # Dispatcher (Classic ou Modern)
│   │   │   ├── SideMenuClassic.tsx      # Sidebar hover-popover (95px)
│   │   │   ├── SideMenuModern.tsx       # Sidebar accordion expandida
│   │   │   ├── AvatarDropdown.tsx       # Dropdown do usuário + contas vinculadas
│   │   │   ├── PreferencesModal.tsx     # Preferências (tema, notificações, idioma, menu, fonte)
│   │   │   ├── AccountSwitchModal.tsx   # Multi-account switching + add account flow
│   │   │   ├── AccountTransitionOverlay.tsx # Transição animada de troca de conta
│   │   │   ├── ProfileSwitchModal.tsx   # Troca de perfil dev mode
│   │   │   ├── SubHeader.tsx/css        # Sub-header contextual
│   │   │   └── ContentContainer.tsx     # Card wrapper de conteúdo
│   │   ├── devmode/
│   │   │   ├── WhiteboardWelcomeModal.tsx # Welcome modal dev mode (green identity)
│   │   │   └── DevFloatingBar.tsx       # Barra flutuante dev mode (bottom-center)
│   │   └── shared/
│   │       └── ModuleHeader/            # Header de módulo (hero + tabs)
│   ├── modules/
│   │   ├── shared/inicio/            # Módulo Início (compartilhado entre perfis)
│   │   ├── admin/                    # Módulos exclusivos admin
│   │   ├── leader/                   # Módulos exclusivos líder
│   │   └── collaborator/             # Módulos exclusivos colaborador
├── package.json
├── tsconfig.json
└── vite.config.ts
```
