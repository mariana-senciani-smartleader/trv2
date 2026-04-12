# Nutshell Smartleader

Frontend da plataforma Smartleader, migrado de Vue.js 2 para **React 19 + TypeScript**.

O projeto segue a filosofia **"Iniciativa Nutshell"** — tudo que o designer toca no Figma vira codigo real. O Design System 4.0 do Figma e a fonte de verdade para componentes, tokens e comportamentos visuais.

## Tech Stack

| Tecnologia | Versao | Funcao |
|---|---|---|
| [React](https://react.dev) | 19 | UI library |
| [TypeScript](https://www.typescriptlang.org) | 6 | Tipagem estatica |
| [Vite](https://vite.dev) | 8 | Build tool e dev server |
| [CSS Modules](https://github.com/css-modules/css-modules) | — | Estilos scoped por componente |
| [Lucide React](https://lucide.dev) | 1.7 | Icones genericos |
| [ESLint](https://eslint.org) | 9 | Linting |

> **Sem Tailwind** — o projeto usa design tokens proprios via CSS Custom Properties (`--sl-*`).

## Pre-requisitos

- [Node.js](https://nodejs.org) >= 18
- npm >= 9

## Instalacao

```bash
git clone git@github.com:Smartleader/nutshell-smartleader.git
cd nutshell-smartleader
npm install
```

## Scripts

| Comando | Descricao |
|---|---|
| `npm run dev` | Inicia o dev server (Vite) |
| `npm run build` | Type check + build de producao (`tsc -b && vite build`) |
| `npm run lint` | Executa ESLint |
| `npm run preview` | Preview do build de producao |

## Estrutura do Projeto

```
smartleader-nutshell/
├── public/assets/logos/                  # SVGs da marca (esquilo, wordmark, logo)
├── src/
│   ├── main.tsx                          # Entry point (provider stack)
│   ├── App.tsx                           # Root + DevMode + TransitionOverlay
│   ├── config/
│   │   ├── navigation/{admin,leader,collaborator}.tsx  # Nav items por perfil
│   │   └── icons/sideMenuIcons.tsx       # Icones SVG dos modulos
│   ├── contexts/                         # 7 contexts (Theme, Profile, LinkedAccounts,
│   │                                     #   DevMode, FontFamily, SidebarVariant, TopMenuCustom)
│   ├── hooks/                            # 8 hooks (useTheme, useProfile, useLinkedAccounts,
│   │                                     #   useDevMode, useFontFamily, useNavigationItems, etc.)
│   ├── styles/tokens.css                 # Design tokens (:root + dark + --sl-dev-*)
│   ├── components/
│   │   ├── layout/                       # Shell, TopMenu, SideMenu (Classic/Modern),
│   │   │                                 #   AvatarDropdown, PreferencesModal,
│   │   │                                 #   AccountSwitchModal, AccountTransitionOverlay,
│   │   │                                 #   ProfileSwitchModal
│   │   ├── devmode/                      # WhiteboardWelcomeModal, DevFloatingBar
│   │   └── shared/ModuleHeader/
│   └── modules/
│       ├── shared/inicio/                # Modulo Inicio (compartilhado)
│       ├── admin/                        # Modulos exclusivos admin
│       ├── leader/                       # Modulos exclusivos lider
│       └── collaborator/                 # Modulos exclusivos colaborador
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── eslint.config.js
```

## Arquitetura

### App Shell

O layout principal e composto por:

- **TopMenu** — Header fixo (66px) com logo, busca SIA, icones de notificacao e avatar do usuario
- **SideMenu** — Sidebar fixa (95px) com 10 modulos de navegacao + Smartapps, submenus em popover e sistema de overflow responsivo
- **Content area** — Area principal com fundo cinza (`--sl-gray-100`) onde os modulos renderizam seu conteudo

### CSS Architecture

- **CSS Modules** para isolamento de estilos por componente (`.module.css`)
- **CSS Custom Properties** com prefixo `--sl-` para todos os design tokens
- **Sem classes globais** dentro de modulos — estilos compartilhados ficam em `src/styles/` ou `src/components/shared/`
- Classes em `camelCase` (ex: `.navItem`, `.menuIcon`)

### Dark Mode

O tema escuro e nativo do projeto e funciona via:

1. `ThemeContext` gerencia `ThemePreference = 'light' | 'dark' | 'system'`
2. Modo `system` escuta `prefers-color-scheme` e reage em tempo real
3. Atributo `data-theme` no `<html>` controla a troca
4. Tokens em `tokens.css` sao sobrescritos no bloco `[data-theme="dark"]`
5. Todos os componentes que usam `var(--sl-*)` reagem automaticamente
6. Persistido no `localStorage` (key `sl-theme`)

Seletor de tema na modal de Preferencias: 3 cards (Sistema, Claro, Escuro).

### Modais

O projeto estabelece dois padroes de modal reutilizaveis:

- **Modal com sidebar** (referencia: `PreferencesModal`) — header + sidebar nav + content scrollavel + footer. Sizing: `height: min(80vh, 720px)`, `min-height: 400px`. Altura fixa evita que a modal pule de tamanho ao trocar de tab.
- **Modal simples** (referencia: `CalendarSyncModal`) — hero com ilustracao animada + body + footer. Width: 480px. Animacao de entrada com spring feel (scale + translate + overshoot).

Ambas usam: overlay z-index 300, fechar via click no overlay / botao X / Escape, estado `closing` para animacao de saida.

### Empty States

Padrao para estados vazios (funcionalidade nao conectada/configurada):

- Ilustracao animada (icone Lucide + circulo pulsante + dots flutuantes)
- Titulo + subtitulo descritivo
- Botao CTA primario
- Dentro de `ContentContainer` para manter o card visual

Referencia: `AgendaEmptyState`.

### Multi-Account Switching

Sistema de troca entre contas vinculadas (mesma ou diferentes empresas):

- **AccountSwitchModal** (480px) — lista de contas com header fixo, body scrollavel, footer fixo (admin only)
- **AccountTransitionOverlay** — transicao animada full-screen sem page reload: esquilo Smartleader com efeito grayscale→cor, sweep bar laranja, progress shimmer
- **LinkedAccountsContext** — gerencia contas vinculadas com persist em localStorage

### Navegacao por Perfil

Os menus do SideMenu sao filtrados por perfil (Admin/Lider/Colaborador):

- `src/config/navigation/{admin,leader,collaborator}.tsx` — arquivos independentes por perfil
- `useNavigationItems()` hook retorna itens filtrados automaticamente
- Admin: 10 modulos + Smartapps | Lider: 9 modulos | Colaborador: 4 modulos

### Dev Mode — Nutshell Whiteboard Creation

Modo de desenvolvimento para o time interno (detectado via `import.meta.env.DEV`):

- **WhiteboardWelcomeModal** — welcome com selecao de perfil, identidade dev-green (#0dbc79)
- **DevFloatingBar** — pill flutuante no bottom-center com perfil ativo e botao trocar
- Tokens `--sl-dev-*` com paleta verde terminal exclusiva do dev mode

### Responsividade

- SideMenu usa `clamp()` com `vh` para compressao fluida — sem media queries
- Layout do content e fluido com `max-width: 1440px` + `margin: 0 auto`
- Sistema de overflow no SideMenu: `ResizeObserver` calcula itens visiveis e mostra excedentes em popover

## Design System

O Design System 4.0 do Figma e a fonte de verdade:

- **Figma DS 4.0**: [Smartleader System 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-)
- **Storybook (Vue — referencia visual)**: [Netlify](https://astounding-sable-748b83.netlify.app/?path=/docs/introduction--docs)

> Se houver conflito entre codigo e Figma, **o Figma prevalece**.

## Convencoes

- **Commits** em ingles com prefixos: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`
- **Variaveis e funcoes** em ingles; **textos de UI** em portugues
- **Tipagem estrita** — sem `any`, sem `@ts-ignore`
- **Cores** sempre via tokens (`var(--sl-*)`) — nunca hex hardcoded
- **Icones do SideMenu**: SVGs custom duo-color. Icones genericos: Lucide React

## Roadmap

- [x] **Phase 1** — Shell skeleton (TopMenu, SideMenu, SubHeader, ContentContainer, ModuleHeader)
- [x] **Phase 1.5** — Dark mode, submenus, responsive sidebar, overflow system
- [x] **Phase 1.6** — PreferencesModal, CalendarSyncModal, AgendaEmptyState, font family
- [x] **Phase 1.7** — System theme preference, TopMenu icons from Figma DS 4.0
- [x] **Phase 1.8** — Multi-account switching, animated transition overlay
- [x] **Phase 1.9** — Dev mode (Whiteboard Creation, profile-based navigation)
- [ ] **Phase 2** — Migracao do modulo Inicio
- [ ] **Phase 3** — Modulos adicionais + migracao completa do Vue.js

## Licenca

Projeto privado — Smartleader.
