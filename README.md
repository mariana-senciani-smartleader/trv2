# Nutshell Smartleader

Frontend da plataforma Smartleader, migrado de Vue.js 2 para **React 19 + TypeScript**.

O projeto segue a filosofia **"Iniciativa Nutshell"** · tudo que o designer toca no Figma vira codigo real. O Design System 4.0 do Figma e a fonte de verdade para componentes, tokens e comportamentos visuais.

---

## Setup · primeiros passos

### Pre-requisitos

- [Node.js](https://nodejs.org) >= 18 (testado em 18 e 20)
- npm >= 9
- Acesso ao [Figma DS 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-) (opcional mas recomendado)
- [Claude Code CLI](https://docs.claude.com/claude-code) instalado (opcional, destrava atalhos)

### Clonar e rodar · fluxo recomendado

```bash
git clone git@github.com:Smartleader/nutshell-smartleader.git
cd nutshell-smartleader
```

#### Primeiro run · com Claude Code (recomendado)

```
/nutshell:wake
```

Esse slash command roda o script de wake (`scripts/dev-wake.sh`) e o Claude fica disponivel pra te tirar de qualquer enrosco do primeiro setup:

- auth GitHub pros pacotes `@smartleader/*` (gera o `.npmrc` via `gh auth login`)
- clone do repo `sml-ui` ao lado (`../sml-ui`) · de onde o NutBook (catalogo dos componentes, porta 6006) e servido
- `npm install` no Nutshell + `pnpm install` no sml-ui
- subida do Vite (5173) e do NutBook (6006)

Se algum passo falhar (token expirado, SSH sem permissao, porta travada), o Claude le os logs em `/tmp/nutshell-dev.log` e `/tmp/showcase-dev.log` e diagnostica. No primeiro run vale a pena gastar token aqui · economiza tempo de debug manual.

#### Primeiro run · sem Claude Code (caminho manual)

```bash
npm run setup        # auth pros pacotes @smartleader/* (abre browser)
git clone git@github.com:Smartleader/sml-ui.git ../sml-ui  # opcional · NutBook
npm install
npm run dev          # Vite em http://localhost:5173
```

#### Rotina diaria · depois do primeiro setup ok

```bash
npm run nutshell:wake  # sobe Nutshell (5173) + NutBook (6006) · zero token Claude
npm run nutshell:bye   # derruba ambos · idempotente
```

`npm run nutshell:wake` chama o mesmo script que o slash command, mas sem invocar o Claude. Use ele 99% do tempo · so volta pro `/nutshell:wake` se algum dia o script falhar e voce quiser diagnostico.

### Encerrar a sessao

```bash
npm run nutshell:bye   # rotina · derruba Nutshell + NutBook
```

Recovery (porta travada e nem `kill -9` resolveu) · use `/nutshell:bye` no Claude Code pra diagnostico.

### Primeiro contato com o codigo

Antes de criar ou alterar componentes, leia (em ordem):

1. [`CLAUDE.md`](./CLAUDE.md) · invariantes e guia de navegacao por tarefa
2. [`.nutshell/INDEX.md`](./.nutshell/INDEX.md) · memoria viva do projeto, organizada por dominio
3. [`.nutshell/conventions/component-checklist.md`](./.nutshell/conventions/component-checklist.md) · checklist obrigatorio antes de criar componente

---

## Tech Stack

| Tecnologia | Versao | Funcao |
|---|---|---|
| [React](https://react.dev) | 19 | UI library |
| [TypeScript](https://www.typescriptlang.org) | 6 | Tipagem estatica |
| [Vite](https://vite.dev) | 8 | Build tool e dev server |
| [CSS Modules](https://github.com/css-modules/css-modules) | nativo | Estilos scoped por componente |
| [Lucide React](https://lucide.dev) | 1.7 | Icones genericos |
| [@react-pdf/renderer](https://react-pdf.org) | 4.5 | Geracao de PDFs (Smart Connector receipts) |
| [ESLint](https://eslint.org) | 9 | Linting |

> **Sem Tailwind.** O projeto usa design tokens proprios via CSS Custom Properties (`--sl-*`).

## Scripts

| Comando | Descricao |
|---|---|
| `npm run setup` | Auth GitHub + gera `.npmrc` pros pacotes `@smartleader/*` |
| `npm run setup:clean` | Reverte yalc (restaura semver) antes de commitar `package.json` |
| `npm run dev` | Inicia o dev server (Vite) |
| `npm run build` | Type check + build de producao (`tsc -b && vite build`) |
| `npm run lint` | Executa ESLint |
| `npm run preview` | Preview do build de producao |
| `npm run nutshell:wake` | Sobe Nutshell (5173) + NutBook (6006) · idempotente, zero token Claude |
| `npm run nutshell:bye` | Derruba Nutshell + NutBook · SIGTERM com fallback SIGKILL |

### Slash commands (Claude Code)

Atalhos de sessao versionados em `.claude/commands/nutshell/`. Detalhes em [`.nutshell/conventions/slash-commands.md`](./.nutshell/conventions/slash-commands.md).

| Comando | Quando usar |
|---|---|
| `/nutshell:wake` | **Primeiro run + recovery.** Roda `scripts/dev-wake.sh` e Claude diagnostica erros (auth, clone do sml-ui, NutBook, porta). Dev-only, aborta em producao/CI. |
| `/nutshell:bye` | **Recovery only.** Use `npm run nutshell:bye` na rotina; volta aqui so se a porta ficar travada. |

## Memoria do projeto · `.nutshell/`

Toda decisao arquitetural, pattern, componente, convencao e regra de produto esta documentada em `.nutshell/`, organizada por dominio. O [CLAUDE.md](./CLAUDE.md) e um indice fino que aponta pra la.

```
.nutshell/
├── INDEX.md                  # Navegacao flat
├── AUTOUPDATE.md             # Protocolo de manutencao
├── architecture/             # Decisoes (stack, CSS, multi-account, dev mode)
├── design-system/            # Tokens, dark mode, tipografia, responsive
├── patterns/                 # Modal, chart, empty state, animations, popovers
├── components/               # Specs do shell (TopMenu, SideMenu, AppShell, etc)
├── modules/                  # Conhecimento por modulo (Smart Connector, Pesquisas)
├── product/                  # Tom de voz, terminologia, regras de produto
├── conventions/              # TS, a11y, forms, CSS, git, slash commands
├── roadmap/                  # Phases e estado atual
└── references/               # Fontes externas (Figma, Storybook, Vue legacy)
```

## Estrutura do Projeto

```
smartleader-nutshell/
├── .claude/commands/nutshell/            # Slash commands (wake, bye)
├── .nutshell/                            # Memoria viva do projeto
├── public/assets/logos/                  # SVGs da marca (esquilo, wordmark, logo)
├── src/
│   ├── main.tsx                          # Entry point (provider stack)
│   ├── App.tsx                           # Root + DevMode + TransitionOverlay
│   ├── config/
│   │   ├── navigation/{admin,leader,collaborator}.tsx  # Nav items por perfil
│   │   └── icons/sideMenuIcons.tsx       # Icones SVG dos modulos
│   ├── contexts/                         # 8 contexts (Theme, Profile, LinkedAccounts,
│   │                                     #   DevMode, FontFamily, SidebarVariant,
│   │                                     #   TopMenuCustom, Navigation)
│   ├── hooks/                            # 9 hooks (useTheme, useProfile, useLinkedAccounts,
│   │                                     #   useDevMode, useFontFamily, useNavigation,
│   │                                     #   useNavigationItems, useSidebarVariant, useTopMenuCustom)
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
│       ├── admin/
│       │   └── smartapps/                # SmartAppDetail + data.ts + panels/
│       │       ├── panels/               # ApiPanel, UsagePanel, BillingPanel,
│       │       │                         #   EndpointDetailModal, CapContractModal,
│       │       │                         #   Receipt, BillingEntryDetailModal
│       │       └── panels/charts/        # AreaChart, BarChart (SVG)
│       ├── leader/                       # Modulos exclusivos lider (a migrar)
│       └── collaborator/                 # Modulos exclusivos colaborador (a migrar)
├── CLAUDE.md                             # Indice de invariantes + navegacao
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── eslint.config.js
```

## Arquitetura

### App Shell

O layout principal e composto por:

- **TopMenu** · Header fixo (66px) com logo, busca SIA, icones de notificacao e avatar do usuario
- **SideMenu** · Sidebar fixa (95px) com 10 modulos de navegacao + Smartapps, submenus em popover e sistema de overflow responsivo
- **Content area** · Area principal com fundo cinza (`--sl-gray-100`) onde os modulos renderizam seu conteudo

### CSS Architecture

- **CSS Modules** para isolamento de estilos por componente (`.module.css`)
- **CSS Custom Properties** com prefixo `--sl-` para todos os design tokens
- **Sem classes globais** dentro de modulos · estilos compartilhados ficam em `src/styles/` ou `src/components/shared/`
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

- **Modal com sidebar** (referencia: `PreferencesModal`) · header + sidebar nav + content scrollavel + footer. Sizing: `height: min(80vh, 720px)`, `min-height: 400px`. Altura fixa evita que a modal pule de tamanho ao trocar de tab.
- **Modal simples** (referencia: `CalendarSyncModal`) · hero com ilustracao animada + body + footer. Width: 480px. Animacao de entrada com spring feel (scale + translate + overshoot).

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

- **AccountSwitchModal** (480px) · lista de contas com header fixo, body scrollavel, footer fixo (admin only)
- **AccountTransitionOverlay** · transicao animada full-screen sem page reload: esquilo Smartleader com efeito grayscale→cor, sweep bar laranja, progress shimmer
- **LinkedAccountsContext** · gerencia contas vinculadas com persist em localStorage

### Navegacao por Perfil

Os menus do SideMenu sao filtrados por perfil (Admin/Lider/Colaborador):

- `src/config/navigation/{admin,leader,collaborator}.tsx` · arquivos independentes por perfil
- `useNavigationItems()` hook retorna itens filtrados automaticamente
- Admin: 10 modulos + Smartapps · Lider: 9 modulos · Colaborador: 4 modulos

### Dev Mode · Nutshell Whiteboard Creation

Modo de desenvolvimento para o time interno (detectado via `import.meta.env.DEV`):

- **WhiteboardWelcomeModal** · welcome com selecao de perfil, identidade dev-green (#0dbc79)
- **DevFloatingBar** · pill flutuante no bottom-center com perfil ativo e botao trocar
- Tokens `--sl-dev-*` com paleta verde terminal exclusiva do dev mode

### Smart Connector (Smartapp)

Primeiro Smartapp com fluxo pos-contratacao completo, em `src/modules/admin/smartapps/`:

- **Panels**: `ApiPanel`, `UsagePanel`, `BillingPanel` com graficos SVG proprios
- **EndpointDetailModal** interativo com exemplos em 6 linguagens
- **Receipt** (PDF via `@react-pdf/renderer`) para extratos de billing
- Charts custom: `AreaChart`, `BarChart` com labels HTML fora do SVG

### Pesquisas (product page)

Product page do modulo Pesquisas com identidade propria:

- 6 rich features com visuais animados proprios (nao reutilizados)
- `PesquisasVoiceCallout` com emojis flutuantes
- 4 SVGs mockup de tipos de pesquisa
- FAQ
- Variante `sectionBlockFlush` para blocks sem padding horizontal

### Responsividade

- SideMenu usa `clamp()` com `vh` para compressao fluida · sem media queries
- Layout do content e fluido com `max-width: 1440px` + `margin: 0 auto`
- Sistema de overflow no SideMenu: `ResizeObserver` calcula itens visiveis e mostra excedentes em popover

## Design System

O Design System 4.0 do Figma e a fonte de verdade:

- **Figma DS 4.0**: [Smartleader System 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-)
- **Storybook (Vue, referencia visual)**: [Netlify](https://astounding-sable-748b83.netlify.app/?path=/docs/introduction--docs)

> Se houver conflito entre codigo e Figma, **o Figma prevalece**.

## Convencoes

- **Commits** em ingles com prefixos: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`
- **Variaveis e funcoes** em ingles · **textos de UI** em portugues
- **Tipagem estrita** · sem `any`, sem `@ts-ignore`, sem `as` pra silenciar erro
- **Cores** sempre via tokens (`var(--sl-*)`) · nunca hex hardcoded
- **Icones do SideMenu**: SVGs custom duo-color · icones genericos: Lucide React
- **Sem em dash** (`—`) em textos autorados em portugues · usar `·`, `:`, `,`, `.`, ou `-` (hifen)

Detalhes completos em [`.nutshell/conventions/`](./.nutshell/conventions/).

## Roadmap

- [x] **Phase 1** · Shell skeleton (TopMenu, SideMenu, SubHeader, ContentContainer, ModuleHeader)
- [x] **Phase 1.5** · Dark mode, submenus, responsive sidebar, overflow system
- [x] **Phase 1.6** · PreferencesModal, CalendarSyncModal, AgendaEmptyState, font family
- [x] **Phase 1.7** · System theme preference, TopMenu icons from Figma DS 4.0
- [x] **Phase 1.8** · Multi-account switching, animated transition overlay
- [x] **Phase 1.9** · Dev mode (Whiteboard Creation, profile-based navigation)
- [x] **Phase 1.10** · Smart Connector panels (Api, Usage, Billing, EndpointDetailModal, PDF receipts, SVG charts)
- [x] **Phase 1.11** · Pesquisas product page (rich features, voice callout, mockup SVGs, FAQ)
- [ ] **Phase 2** · Migracao do modulo Inicio (em andamento)
- [ ] **Phase 3** · Modulos adicionais + migracao completa do Vue.js

Estado atual detalhado em [`.nutshell/roadmap/current-phase.md`](./.nutshell/roadmap/current-phase.md).

## Licenca

Projeto privado · Smartleader.
