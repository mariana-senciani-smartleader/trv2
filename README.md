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
├── public/
│   ├── favicon.png
│   └── assets/
│       ├── avatar-default.jpg
│       ├── logos/smartleader-logo.svg
│       └── icons/flag-br.svg
├── src/
│   ├── main.tsx                          # Entry point
│   ├── App.tsx                           # Root component
│   ├── contexts/
│   │   └── ThemeContext.tsx               # Provider de tema (light/dark)
│   ├── hooks/
│   │   └── useTheme.ts                   # Hook: { theme, isDark, toggleTheme }
│   ├── styles/
│   │   ├── tokens.css                    # Design tokens (:root + dark mode)
│   │   ├── typography.css                # Classes utilitarias de tipografia
│   │   └── global.css                    # Reset e base styles
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx              # Shell principal
│   │   │   ├── TopMenu.tsx               # Header fixo
│   │   │   ├── SideMenu.tsx              # Sidebar de navegacao
│   │   │   ├── AvatarDropdown.tsx        # Dropdown do usuario
│   │   │   ├── PreferencesModal.tsx      # Modal de preferencias (tema, notificacoes, idioma, menu)
│   │   │   ├── SubHeader.tsx             # Sub-header contextual
│   │   │   └── ContentContainer.tsx      # Card wrapper de conteudo
│   │   └── shared/
│   │       └── ModuleHeader/             # Header de modulo (hero + tabs)
│   └── modules/
│       └── inicio/
│           ├── index.tsx                 # Modulo Inicio (tabs: Timeline, Agenda, Vagas)
│           └── components/
│               ├── AgendaEmptyState.tsx   # Empty state da tab Agenda
│               └── CalendarSyncModal.tsx  # Modal de sincronizacao de agenda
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

1. `ThemeContext` gerencia o estado `'light' | 'dark'`
2. Atributo `data-theme` no `<html>` controla a troca
3. Tokens em `tokens.css` sao sobrescritos no bloco `[data-theme="dark"]`
4. Todos os componentes que usam `var(--sl-*)` reagem automaticamente
5. Persistido no `localStorage` (key `sl-theme`)

Toggle disponivel no **AvatarDropdown** > "Modo Escuro".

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
- [x] **Phase 1.6** — PreferencesModal, CalendarSyncModal, AgendaEmptyState
- [ ] **Phase 2** — Migracao do modulo Inicio
- [ ] **Phase 3** — Modulos adicionais + migracao completa do Vue.js

## Licenca

Projeto privado — Smartleader.
