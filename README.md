# Nutshell Smartleader

Frontend da plataforma Smartleader, migrado de Vue.js 2 para **React 19 + TypeScript**.

O projeto segue a filosofia **"Iniciativa Nutshell"** · tudo que o designer toca no Figma vira codigo real. O Design System 4.0 do Figma e a fonte de verdade para componentes, tokens e comportamentos visuais. Componentes canonicos vivem em [`@smartleader/ui`](https://github.com/Smartleader/sml-ui) (pacote npm) · o Nutshell consome.

---

## Setup · primeiros passos

### Pre-requisitos

Se voce nunca instalou alguma dessas ferramentas, segue um guia rapido pra cada uma · todas tem instalador visual (next-next-finish) pra Windows e macOS.

#### Obrigatorios

| Ferramenta | Pra que serve | Como instalar |
|---|---|---|
| **Git** | Versionamento de codigo · baixar e atualizar o projeto | Instalador oficial em [git-scm.com/downloads](https://git-scm.com/downloads). Windows · baixe o `.exe` e clique Next em tudo. macOS · `.dmg`. Linux · `apt install git` (Ubuntu/Debian) ou `dnf install git` (Fedora). Depois de instalar, confirme abrindo terminal e digitando `git --version` · deve aparecer um numero |
| **Node.js** >= 20 | Roda o JavaScript do projeto (testado em 20 e 24) | Site oficial · [nodejs.org](https://nodejs.org). Baixe a versao **LTS** (a esquerda na pagina), clique no instalador, Next em tudo. Confirme com `node --version` · deve aparecer `v20.x.x` ou maior. O `npm` ja vem junto · confirme com `npm --version` (>= 9) |
| **GitHub CLI (`gh`)** | Autentica voce no GitHub pra baixar nossos pacotes privados `@smartleader/*` | Instalador em [cli.github.com](https://cli.github.com). Windows · `.msi`. macOS · via [Homebrew](https://brew.sh) `brew install gh` ou pelo instalador `.pkg`. Linux · instrucoes por distro na pagina. Depois rode `gh auth login` e siga os passos no navegador (precisa ter conta no GitHub com acesso ao time Smartleader) |

#### Opcionais

| Ferramenta | Pra que serve | Como instalar |
|---|---|---|
| **Claude Code CLI** | Destrava atalhos (`/nutshell:wake`) e diagnostico automatico de erros de setup. Recomendado pro primeiro run | Instrucoes oficiais em [docs.claude.com/claude-code](https://docs.claude.com/claude-code) |
| **Acesso ao Figma DS 4.0** | Consultar designs originais (recomendado pra quem cria UI) | Conta no [Figma](https://figma.com) com acesso ao team Smartleader. Arquivo · [Smartleader System 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-) |
| **VS Code ou outro editor** | Editar codigo confortavelmente | [VS Code](https://code.visualstudio.com) e a recomendacao do time · instalador simples Windows/Mac/Linux |

> **Travou em algum desses passos?** Cada link oficial tem screenshots e troubleshooting. Se o problema for nosso (`@smartleader/*` nao baixa, porta travada, `gh auth` falha), rode `/nutshell:wake` no Claude Code · ele le os logs e diagnostica.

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

- auth GitHub pros pacotes `@smartleader/*` (gera o `.npmrc` via `gh auth login`) · OU detecta `../sml-ui` clonado ao lado e configura yalc (zero auth)
- clone do repo `sml-ui` ao lado (`../sml-ui`) · de onde o NutBook (catalogo dos componentes, porta 6006) e servido
- `npm install` no Nutshell + `pnpm install` no sml-ui
- subida do Vite (5173) e do NutBook (6006)

Se algum passo falhar (token expirado, SSH sem permissao, porta travada), o Claude le os logs em `/tmp/nutshell-dev.log` e `/tmp/showcase-dev.log` e diagnostica. No primeiro run vale a pena gastar token aqui · economiza tempo de debug manual.

#### Primeiro run · sem Claude Code (caminho manual)

```bash
npm run setup        # auth pros pacotes @smartleader/* (auto-detecta yalc se ../sml-ui existe)
git clone git@github.com:Smartleader/sml-ui.git ../sml-ui  # opcional · NutBook
npm install
npm run dev          # Vite em http://localhost:5173
```

#### Figma token (opcional · so quem regenera icones)

Se voce vai rodar scripts de regen do `Icon` (ex `extract-figma-duos.py`), configure o `FIGMA_TOKEN` em `../sml-ui/.env.local`:

```bash
cd ../sml-ui
cp .env.example .env.local
# edita .env.local · cola FIGMA_TOKEN=figd_xxxxx
```

Como gerar o token e boas praticas (expiracao 30 dias, scope minimo `File content · Read-only`, nunca compartilhar, revogar apos uso) em [`../sml-ui/.env.example`](../sml-ui/.env.example) e [`../sml-ui/CONTRIBUTING.md`](../sml-ui/CONTRIBUTING.md).

`npm run nutshell:wake` valida o token automaticamente e avisa se faltar · nao bloqueia o wake. Dev common que so consome componentes nao precisa.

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
| [@smartleader/ui](https://github.com/Smartleader/sml-ui) | 0.5.x | Pacote canonico de componentes (DS 4.0) |
| CSS Modules | nativo | Estilos scoped por componente |
| [Lucide React](https://lucide.dev) | 1.7 | Icones genericos (+ base do `Icon` Tier 1) |
| [@react-pdf/renderer](https://react-pdf.org) | 4.5 | Geracao de PDFs (Smart Connector receipts) |
| [ESLint](https://eslint.org) | 9 | Linting |

> **Sem Tailwind.** O projeto usa design tokens proprios via CSS Custom Properties (`--sl-*`). Tokens vivem em `@smartleader/ui-tokens` · Nutshell so consome.

## Scripts

| Comando | Descricao |
|---|---|
| `npm run setup` | Auth GitHub + gera `.npmrc` pros pacotes `@smartleader/*` (auto-detecta yalc se `../sml-ui` existe) |
| `npm run setup:clean` | Reverte yalc (restaura semver) antes de commitar `package.json` |
| `npm run dev` | Inicia o dev server (Vite) |
| `npm run build` | Type check + build de producao (`tsc -b && vite build`) |
| `npm run lint` | Executa ESLint |
| `npm run preview` | Preview do build de producao |
| `npm run nutshell:wake` | Sobe Nutshell (5173) + NutBook (6006) · idempotente, zero token Claude |
| `npm run nutshell:bye` | Derruba Nutshell + NutBook · SIGTERM com fallback SIGKILL |

Pre-commit hook (instalado pelo `npm run setup`) bloqueia commits com `package.json` apontando pra `file:.yalc/...` · garante que dependencias yalc-tainted nao vao pro git.

### Yalc · modo dev local vs registry

O Nutshell consome `@smartleader/ui` em dois modos:

| Modo | Quando | `package.json` aponta pra |
|---|---|---|
| **YALC LOCAL** | Dev day-to-day com `../sml-ui` clonado ao lado · pega mudanças do sml-ui sem precisar publicar | `file:.yalc/@smartleader/ui` |
| **REGISTRY** | Sem `../sml-ui` adjacente OU antes de commit · usa versao publicada no GitHub Packages | `^0.6.0` (semver) |

`npm run nutshell:wake` mostra no banner inicial qual modo está ativo + os comandos pra alternar. `npm run nutshell:bye` lembra de rodar `setup:clean` se yalc estiver ativo (antes de commitar mudanças no `package.json`).

**Fluxo completo (yalc):**

```bash
# 1. Primeiro setup (apos clone · cada dev faz uma vez)
npm run setup        # ativa yalc se ../sml-ui existe
npm install          # finaliza · resolve as deps yalc

# 2. Dia a dia
npm run nutshell:wake    # banner mostra "Modo YALC LOCAL"
npm run nutshell:bye

# 3. Antes de commitar mudanças no package.json
npm run setup:clean      # restaura semver (^0.6.0)
git add package.json package-lock.json
git commit               # pre-commit hook valida que nao tem file:.yalc/

# 4. Voltar pro yalc depois do commit
npm run setup            # re-ativa yalc
npm install              # finaliza
```

**Pra desligar yalc permanentemente** (consumir do registry sempre):

```bash
npm run setup:clean      # restaura semver
# nao rode npm run setup de novo · agora consome do GitHub Packages
```

Detalhes do bug histórico do yalc self-inject (já fixado · 3 layers) em `.nutshell/conventions/sml-ui-sync.md`.

### Slash commands (Claude Code)

Atalhos de sessao versionados em `.claude/commands/nutshell/`. Detalhes em [`.nutshell/conventions/slash-commands.md`](./.nutshell/conventions/slash-commands.md).

| Comando | Quando usar |
|---|---|
| `/nutshell:wake` | **Primeiro run + recovery.** Roda `scripts/dev-wake.sh` e Claude diagnostica erros (auth, clone do sml-ui, NutBook, porta). Dev-only, aborta em producao/CI. |
| `/nutshell:bye` | **Recovery only.** Use `npm run nutshell:bye` na rotina; volta aqui so se a porta ficar travada. |

### Claude Code · agent default (`.claude/settings.json`)

O repo versiona um `.claude/settings.json` fixando `"agent": "claude"`. Sem isso, plugins do marketplace Claude Code (ex. `brand-squad`) podem injetar um `agent: <chief>` como default global e qualquer `claude` rodado dentro do projeto abre em modo read-only. **Nao remover.**

Suas preferencias pessoais (permissoes de Bash, hooks locais) continuam em `.claude/settings.local.json` (gitignored) · prioridade maior, mergeado por cima. `permissions.allow` e unificado entre os dois.

## Memoria do projeto · `.nutshell/`

Toda decisao arquitetural, pattern, componente, convencao e regra de produto esta documentada em `.nutshell/`, organizada por dominio. O [CLAUDE.md](./CLAUDE.md) e um indice fino que aponta pra la.

```
.nutshell/
├── INDEX.md                  # Navegacao flat
├── AUTOUPDATE.md             # Protocolo de manutencao
├── architecture/             # Decisoes (stack, CSS, multi-account, dev mode)
├── design-system/            # Tokens, dark mode, tipografia, responsive
├── patterns/                 # Modal, chart, empty state, animations, popovers
├── components/               # Specs dos modulos (TopMenu, SideMenu, charts, Icon, SIA, etc)
├── modules/                  # Conhecimento por modulo (Smart Connector, Pesquisas, Jornada)
├── product/                  # Tom de voz, terminologia, mantras, regras de produto
├── conventions/              # TS, a11y, forms, CSS, git, contexts, hooks, lint, slash commands
├── handoffs/                 # Notes de sessao entre conversas
└── references/               # Fontes externas (Figma, Storybook, Vue legacy, audits)
```

## Estrutura do Projeto

Shell migrou 100% pro `@smartleader/ui` em 2026-04-28. O que sobrou aqui no Nutshell e fino · provider stack, configuracao por perfil, modulos de produto e dev-mode.

```
smartleader-nutshell/
├── .claude/commands/nutshell/            # Slash commands (wake, bye)
├── .nutshell/                            # Memoria viva do projeto
├── scripts/                              # dev-wake, dev-bye, setup-npm-auth, hooks
├── public/assets/                        # Logos da marca + assets Jornada (avatares + emblemas)
├── src/
│   ├── main.tsx                          # Entry point (provider stack)
│   ├── App.tsx                           # Root + DevMode + AppShellConnector
│   ├── config/
│   │   ├── navigation/{admin,leader,collaborator,superadmin}.tsx  # Nav items por perfil
│   │   └── icons/sideMenuIcons.tsx       # Icones SVG dos modulos
│   ├── contexts/                         # Theme, Profile, LinkedAccounts, DevMode,
│   │                                     #   FontFamily, SidebarVariant, TopMenuCustom, Navigation
│   ├── hooks/                            # useTheme, useProfile, useLinkedAccounts,
│   │                                     #   useDevMode, useFontFamily, useNavigation,
│   │                                     #   useNavigationItems, useSidebarVariant, useTopMenuCustom
│   ├── styles/tokens.css                 # Design tokens (:root + dark + --sl-dev-*)
│   ├── components/
│   │   ├── layout/                       # AppShellConnector, ProfileSwitchModal (dev-only)
│   │   └── devmode/                      # WhiteboardWelcomeModal, DevFloatingBar (dev-only)
│   └── modules/
│       ├── shared/inicio/                # Modulo Inicio (compartilhado)
│       ├── admin/smartapps/              # Smart Connector + panels (Api, Usage, Billing,
│       │                                 #   EndpointDetailModal, CapContractModal, Receipt)
│       ├── leader/                       # Modulos exclusivos lider
│       └── collaborator/                 # Modulos exclusivos colaborador
├── CLAUDE.md                             # Indice de invariantes + navegacao
├── index.html
├── package.json                          # @smartleader/ui consumido via npm (ou yalc em dev)
└── vite.config.ts
```

Componentes do shell (`TopMenu`, `SideMenu`, `Modal`, `Avatar`, `Spotlight`, etc.) sao todos importados de `@smartleader/ui` · nao tem mais copia local.

## Arquitetura

### App Shell

O layout principal e composto via `<AppShell>` do `@smartleader/ui`:

- **TopMenu** · Header fixo (66px) com logo, busca SIA, icones de notificacao e avatar do usuario
- **SideMenu** · Sidebar fixa com modulos de navegacao (Classic ou Modern · escolha do usuario), submenus em popover e sistema de overflow responsivo
- **Content area** · Onde os modulos renderizam · fundo cinza (`--sl-gray-100`)

### CSS Architecture

- **CSS Modules** para isolamento de estilos por componente (`.module.css`)
- **CSS Custom Properties** com prefixo `--sl-` para todos os design tokens (servidos por `@smartleader/ui-tokens`)
- **Sem classes globais** dentro de modulos · estilos compartilhados ficam em `src/styles/` ou viram componente em `@smartleader/ui`
- Classes em `camelCase` (ex: `.navItem`, `.menuIcon`)
- **Zero override local** de estilo do `@smartleader/ui` · CSS e fonte de verdade no pacote (invariante 12 do `CLAUDE.md`)

### Dark Mode

O tema escuro e nativo do projeto e funciona via:

1. `ThemeContext` gerencia `ThemePreference = 'light' | 'dark' | 'system'`
2. Modo `system` escuta `prefers-color-scheme` e reage em tempo real
3. Atributo `data-theme` no `<html>` controla a troca
4. Tokens em `tokens.css` sao sobrescritos no bloco `[data-theme="dark"]`
5. Todos os componentes que usam `var(--sl-*)` reagem automaticamente
6. Persistido no `localStorage` (key `sl-theme`)

Seletor de tema na modal de Preferencias (`PreferencesModal` do `@smartleader/ui`): 3 cards (Sistema, Claro, Escuro).

### Multi-Account Switching

Sistema de troca entre contas vinculadas (mesma ou diferentes empresas) usa componentes do `@smartleader/ui`:

- **AccountSwitchModal** · lista de contas com header fixo, body scrollavel, footer fixo (admin only)
- **AccountTransitionOverlay** · transicao animada full-screen sem page reload: esquilo Smartleader com efeito grayscale→cor, sweep bar laranja, progress shimmer
- **LinkedAccountsContext** (local) · gerencia contas vinculadas com persist em localStorage

### Navegacao por Perfil

Os menus do SideMenu sao filtrados por perfil (Admin/Lider/Colaborador/Superadmin):

- `src/config/navigation/{admin,leader,collaborator,superadmin}.tsx` · arquivos independentes por perfil
- `useNavigationItems()` hook retorna itens filtrados automaticamente
- Em modulo split por perfil, edita apenas a view do perfil ativo · `useProfile` + `localStorage.sl-profile` decide

### Dev Mode · Nutshell Whiteboard Creation

Modo de desenvolvimento para o time interno (detectado via `import.meta.env.DEV`):

- **WhiteboardWelcomeModal** · welcome com selecao de perfil, identidade dev-green (#0dbc79)
- **DevFloatingBar** · pill flutuante no bottom-center com perfil ativo e botao trocar
- Tokens `--sl-dev-*` com paleta verde terminal exclusiva do dev mode
- Superadmin role (paleta slate) acessivel via DevFloatingBar pra QA cross-tenant

## Modulos vivos

| Modulo | Status | Notas |
|---|---|---|
| **Inicio** | shared (todos os perfis) | Onboarding + atalhos · base da experiencia |
| **Smart Connector** | admin · em producao | Primeiro Smartapp · pos-contratacao, panels (Api/Usage/Billing), `EndpointDetailModal`, PDF receipts |
| **Pesquisas** | em construcao | 7 tipos canonicos: Pulse, e-NPS, Clima, Preferencia, Engajamento, Satisfacao, Psicossocial (NR-1). "Externa" e modo de distribuicao, nao tipo |
| **Jornada** | em construcao | Gamificacao · missoes, emblemas, SmartCoin (renomeavel pela empresa). 9 modulos conectados (Login, Perfil, Metas, Feedback, PDI, Treinamento, Desempenho, Inicio, Personalizadas) |
| **SIA · Smartleader IA** | em producao | IA conversacional consumida de `@smartleader/ui` · persona unica + ecossistema de skills plugaveis (system + custom com KB). Setup em `docs/sia-setup.md` |

Detalhes por modulo em `.nutshell/modules/` e `.nutshell/components/`.

## Design System

O Design System 4.0 do Figma e a fonte de verdade:

- **Figma DS 4.0**: [Smartleader System 4.0](https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-)
- **NutBook (catalogo visual)**: `http://localhost:6006` (sobe junto com `npm run nutshell:wake`)
- **Storybook (Vue, referencia historica)**: [Netlify](https://astounding-sable-748b83.netlify.app/?path=/docs/introduction--docs)

> Se houver conflito entre codigo e Figma, **o Figma prevalece**.

## Convencoes

- **Commits** em ingles com prefixos: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`
- **Variaveis e funcoes** em ingles · **textos de UI** em portugues
- **Tipagem estrita** · sem `any`, sem `@ts-ignore`, sem `as` pra silenciar erro
- **Cores** sempre via tokens (`var(--sl-*)`) · nunca hex hardcoded
- **Dark mode obrigatorio** em todo componente novo
- **Icones** · `<Icon>` do `@smartleader/ui` pros 1.172 nomes do DS 4.0 · Lucide React direto pra casos fora do catalogo
- **Sem em dash** (`—`) em textos autorados em portugues · usar `·`, `:`, `,`, `.`, ou `-` (hifen)

Detalhes completos em [`.nutshell/conventions/`](./.nutshell/conventions/).

## Status atual

Shell 100% migrado pro `@smartleader/ui`. Foco atual: evolucao dos modulos de produto · **Pesquisas** (7 tipos canonicos), **Jornada** (gamificacao com SmartCoin + 9 modulos conectados), **Smart Connector** (Smartapp piloto em producao). SIA migrou pro pacote em 2026-05. Detalhes em [`.nutshell/roadmap/current-phase.md`](./.nutshell/roadmap/current-phase.md).

## Contribuir

Convencao de branches, workflow de criar feature/modulo (8 passos), arvore de decisao local vs `@smartleader/ui`, quality gates e padroes obrigatorios (TS estrito, tokens, dark mode, names em ingles, sem em dash) detalhados em [`CONTRIBUTING.md`](./CONTRIBUTING.md).

### Branch naming · padroes e finalidades

Cria branch nova **para cada elemento** (modulo, tela, fluxo, fix, refactor). Nome **espelha o prefixo do commit**, em kebab-case lowercase, com scope-first (modulo/componente afetado). Padrao geral · `<prefixo>/<scope>-<short-name>`.

| Prefixo | Finalidade · quando usar | Exemplos |
|---|---|---|
| `feat/` | **Feature nova** · qualquer coisa que adiciona capacidade ao produto · modulo novo, tela nova, fluxo novo, integracao nova, componente novo. Use quando o resultado expande o que a Smartleader oferece pro usuario | `feat/pesquisas-pulse-detail`<br/>`feat/jornada-mission-modal`<br/>`feat/onboarding-collaborator-flow`<br/>`feat/superadmin-tenant-switch` |
| `fix/` | **Correcao de bug** · comportamento errado, crash, overflow, regressao, edge case que o usuario reporta ou voce descobre. Use quando ja existia mas estava quebrado | `fix/wake-pnpm-silent`<br/>`fix/avatar-dropdown-overflow`<br/>`fix/sidebar-overflow-popover` |
| `refactor/` | **Refatoracao sem mudar comportamento** · reorganizar arquivos, simplificar logica, extrair hook, melhorar performance sem mudar UX. Se o usuario nota a diferenca, e `feat`, nao `refactor` | `refactor/profile-context-split`<br/>`refactor/navigation-config`<br/>`refactor/onboarding-step-engine` |
| `style/` | **CSS, tokens locais, tipografia** · mudancas puramente visuais sem mexer em logica. Pode ser ajuste de paleta, espacamento, fonte, animacao | `style/jornada-palette-tweaks`<br/>`style/dev-floating-bar`<br/>`style/dark-mode-borders` |
| `docs/` | **Documentacao** · README, `.nutshell/`, comentarios significativos, ADRs. Mudanca que nao afeta o build/runtime, so a documentacao | `docs/icon-coverage-report`<br/>`docs/contributing`<br/>`docs/onboarding-step-types` |
| `chore/` | **Build, deps, scripts, hooks** · tudo que mexe na infra do projeto sem mexer no produto. Bump de dependencia, ajuste de script `npm run`, novo hook git, atualizacao de CI | `chore/bump-sml-ui-0-5-5`<br/>`chore/dev-wake-timeout`<br/>`chore/eslint-yalc-ignore` |

**Regras gerais**:

- **kebab-case** · palavras separadas por `-` (nao `_` nem espaco nem camelCase)
- **lowercase** · sempre em minusculas
- **ingles** · igual codigo · texto de UI fica em PT-BR mas branch/commit em EN
- **curto** · ate 4-5 palavras depois do prefixo
- **scope-first** · primeiro o modulo/componente afetado, depois o detalhe (`feat/pesquisas-pulse-detail` · nao `feat/pulse-detail-pesquisas`)

> **Em duvida entre 2 prefixos?** Pergunta · "o usuario nota a diferenca?" · se sim, e `feat` ou `fix`. Se nao, e `refactor`, `style`, `docs` ou `chore`.

Workflow completo de criar feature/modulo (8 passos), arvore de decisao local vs `@smartleader/ui`, quality gates e padroes obrigatorios em [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Historico · marcos

- **Pre-abril 2026** · Bootstrap React 19 + TS · migracao do Vue.js 2. Shell skeleton (TopMenu, SideMenu, SubHeader, ContentContainer, ModuleHeader) · Dark mode · PreferencesModal · CalendarSyncModal · system theme · Multi-account switching com transition overlay · Dev Mode (Whiteboard Creation, profile-based navigation). Smart Connector como Smartapp piloto (panels Api/Usage/Billing, EndpointDetailModal, PDF receipts, charts SVG). Pesquisas product page.
- **2026-04-20 a 24 · evolucao dos modulos de produto** · NewsPop (random-variant news overlay) · Inicio split por perfil · Jornada SmartApp page (gamificacao com avatares + emblemas) · Marketplace com cycle states · SmartApp detail (Smart Connector + SIA).
- **2026-04-25 · invariante 9** · Refactor de Contexts pra `XContext.ts` + `XProvider.tsx` (HMR compatibility).
- **2026-04-26 a 27** · Consumer de `@sml/ui` (depois `@smartleader/ui`) via yalc · GitHub Packages auth + Dependabot · auto-detect yalc no setup script.
- **2026-04-28 · Fase 8 · shell migration completa** · Nutshell consome 100% do `@smartleader/ui`. Sobrou local so dev-only (`devmode/`) + AppShellConnector + ProfileSwitchModal.
- **2026-04-29 a 30** · Wake/bye scripts self-healing · DS 4 audit (13 gaps Figma↔codigo) · SIA visual identity · invariante 12 (zero override local de CSS do pacote).
- **2026-05-02** · 7 UX mantras como decision filter · namespace `nutshell:*` nos scripts (era `wake`/`bye` solto) · yalc-aware dev-wake com sync detection.
- **2026-05-04 · `@smartleader/ui` 0.3.0** · UsagePanel migrado pro pacote · AreaChart local descontinuado (consumir LineChart com `fill=true` do pacote).
- **2026-05-10 a 11** · Superadmin role (Apple-style shell + paleta slate) · SIA consumida do `@smartleader/ui` (skills permanecem como product knowledge do Nutshell) · bumps `@smartleader/ui` 0.4.0 → 0.5.4 · dev-wake hardening (NODE_OPTIONS heap 4GB + setsid + disown).
- **2026-05-12** · Icon DS 4.0 (1.172 nomes canonicos) referencias + spec · dev-wake hardening v2 (timeout 120s + reporter=append-only · pnpm install visivel) · README modernization (Roadmap → Status atual) + CONTRIBUTING.md com branch convention `feat/<scope>-<short-name>` · remocao de paths absolutos hardcoded em refs.

## Licenca

Projeto privado · Smartleader.
