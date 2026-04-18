# CLAUDE.md — Smartleader Nutshell

## Project Overview
**Iniciativa Nutshell** — Tudo que o designer toca no Figma vira código real.

Frontend Smartleader migrado de Vue.js 2 para React 19 + TypeScript.
O shell (TopMenu, SideMenu, SubHeader, ContentContainer) é a base para todos os módulos.
Designers e devs usam Figma MCP para construir telas production-ready.

## Tech Stack
- **React 19** + **TypeScript 6**
- **Vite 8** (build tool — manter build rápido é prioridade)
- **CSS Modules** para estilos scoped (sem Tailwind — usamos design tokens próprios)
- **CSS Custom Properties** para theming (light/dark via `[data-theme]`)
- **Lucide React** para ícones genéricos + SVGs custom para ícones do SideMenu (duo-color)
- **Inter** font (Google Fonts)

## Project Structure
```
smartleader-nutshell/
├── CLAUDE.md                         # Este arquivo — regras do projeto
├── index.html                        # Entry HTML (favicon.png, title "Nutshell")
├── public/
│   ├── favicon.png                   # Favicon Smartleader (PNG 32x27)
│   └── assets/
│       ├── avatar-default.jpg        # Avatar padrão do usuário
│       ├── logos/
│       │   ├── smartleader-logo.svg  # Logo completo (TopMenu)
│       │   ├── smartleader-squirrel.svg # Esquilo isolado (transição de conta)
│       │   └── smartleader-wordmark.svg # Logotipo escrito
│       └── icons/flag-br.svg         # Bandeira BR (dropdown idioma)
├── src/
│   ├── main.tsx                      # Entry point (providers stack)
│   ├── App.tsx                       # Root: AppShell + DevMode + TransitionOverlay
│   ├── config/
│   │   ├── navigation/
│   │   │   ├── types.ts             # NavItemData, SubMenuItem, NavigationConfig
│   │   │   ├── admin.tsx            # Nav items do Admin (10 módulos + Smartapps)
│   │   │   ├── leader.tsx           # Nav items do Líder (9 módulos, sem Smartapps)
│   │   │   ├── collaborator.tsx     # Nav items do Colaborador (4 módulos, sem Smartapps)
│   │   │   └── index.ts            # getNavItemsForProfile() — mapa central
│   │   └── icons/
│   │       └── sideMenuIcons.tsx    # SVGs custom duo-color dos módulos
│   ├── contexts/
│   │   ├── ThemeContext.tsx          # Tema: light | dark | system (prefers-color-scheme)
│   │   ├── ProfileContext.tsx        # Perfil dev mode: admin | leader | collaborator
│   │   ├── LinkedAccountsContext.tsx # Contas vinculadas (multi-account switching)
│   │   ├── DevModeContext.tsx        # Dev mode: import.meta.env.DEV, welcome modal
│   │   ├── FontFamilyContext.tsx     # Fonte: Inter | Nunito Sans
│   │   ├── SidebarVariantContext.tsx # Menu: classic | modern
│   │   └── TopMenuCustomContext.tsx  # Cores customizadas do header
│   ├── hooks/
│   │   ├── useTheme.ts              # { theme, preference, setPreference, isDark }
│   │   ├── useProfile.ts            # { currentProfile, setProfile, profileInfo }
│   │   ├── useLinkedAccounts.ts     # { accounts, switchAccount, addAccount, removeAccount }
│   │   ├── useDevMode.ts            # { isDevMode, showWelcome, dismissWelcome }
│   │   ├── useFontFamily.ts         # { fontFamily, setFontFamily }
│   │   ├── useNavigationItems.ts    # Retorna nav items filtrados pelo perfil ativo
│   │   ├── useSidebarVariant.ts     # { isModern, setVariant }
│   │   └── useTopMenuCustom.ts      # { colors, setColors }
│   ├── styles/
│   │   ├── tokens.css               # Design tokens (:root + dark + dev mode --sl-dev-*)
│   │   ├── typography.css           # Classes utilitárias de tipografia
│   │   └── global.css               # Reset, base styles, scrollbar, transitions
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx/css     # Shell principal
│   │   │   ├── TopMenu.tsx/css      # Header fixo (ícones Figma DS 4.0)
│   │   │   ├── SideMenu.tsx         # Dispatcher (Classic ou Modern)
│   │   │   ├── SideMenuClassic.tsx  # Sidebar hover-popover (95px)
│   │   │   ├── SideMenuModern.tsx   # Sidebar accordion expandida
│   │   │   ├── AvatarDropdown.tsx   # Dropdown do usuário + contas vinculadas
│   │   │   ├── PreferencesModal.tsx # Preferências (tema, notificações, idioma, menu, fonte)
│   │   │   ├── AccountSwitchModal.tsx # Multi-account switching + add account flow
│   │   │   ├── AccountTransitionOverlay.tsx # Transição animada de troca de conta
│   │   │   ├── ProfileSwitchModal.tsx # Troca de perfil dev mode
│   │   │   ├── SubHeader.tsx/css    # Sub-header contextual
│   │   │   └── ContentContainer.tsx # Card wrapper de conteúdo
│   │   ├── devmode/
│   │   │   ├── WhiteboardWelcomeModal.tsx # Welcome modal dev mode (green identity)
│   │   │   └── DevFloatingBar.tsx   # Barra flutuante dev mode (bottom-center)
│   │   └── shared/
│   │       └── ModuleHeader/        # Header de módulo (hero + tabs)
│   ├── modules/
│   │   ├── shared/inicio/           # Módulo Início (compartilhado entre perfis)
│   │   ├── admin/                   # Módulos exclusivos admin
│   │   ├── leader/                  # Módulos exclusivos líder
│   │   └── collaborator/            # Módulos exclusivos colaborador
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## CSS Architecture Rules

### CRITICAL: Module Isolation
- Cada módulo DEVE ter seu próprio CSS Module (`[name].module.css`)
- NUNCA usar classes globais dentro de módulos
- Estilos compartilhados vão em `src/styles/` ou `src/components/shared/`
- Usar CSS custom properties de `tokens.css` para TODOS os valores visuais
- Se um estilo é usado por 2+ módulos → mover para shared. Senão → manter local

### CSS Naming Convention
- CSS Module classes: `camelCase` (ex: `.navItem`, `.menuIcon`)
- CSS custom properties: `--sl-{category}-{name}` (ex: `--sl-bg-primary`)
- Prefixo `--sl-` evita conflitos com libs externas

### CRITICAL: Dark Mode em Novos Componentes
- Todo novo componente DEVE funcionar em light e dark mode
- Usar APENAS tokens (`var(--sl-*)`) para cores — NUNCA hardcode hex
- Exceção: elementos que precisam manter cor fixa independente do tema (ex: SIA button usa `color: #fafafa` fixo porque fica sobre fundo escuro em ambos os temas)
- Se um componente precisa de estilo específico para dark, usar `[data-theme="dark"] .className` no CSS Module
- Testar visualmente ambos os temas antes de considerar pronto

## Dark Mode Architecture

### Como funciona
1. `ThemeContext` gerencia `ThemePreference = 'light' | 'dark' | 'system'`
2. `'system'` escuta `window.matchMedia('(prefers-color-scheme: dark)')` e reage em tempo real
3. O provider seta `data-theme` attribute no `<html>` element com o tema resolvido
4. Persiste no `localStorage` key `'sl-theme'` (aceita 'light', 'dark' ou 'system')
5. `tokens.css` tem bloco `[data-theme="dark"]` que sobrescreve os tokens de `:root`
6. Todos os componentes que usam `var(--sl-*)` reagem automaticamente
7. Transição suave via `transition: color 0.3s ease, background-color 0.3s ease` no body
8. Dark mode é **sempre fixo** — nunca customizável por cliente. Light mode terá customização futura

### Seletor de Tema
- 3 cards na tab Aparência das Preferências: **Sistema**, **Tema Claro**, **Tema Escuro**
- Card "Sistema" tem preview split (metade light + metade dark)
- Usa `preference` (o que o usuário escolheu) e `theme` (o resolvido)
- Chama `toggleTheme()` do `useTheme()` hook

### Filosofia Visual — Layers Sutis
O dark mode usa progressão suave de ~5-8 hex points entre camadas:
```
Base (#111418) → Surface (#1a1d23) → Elevated (#22262e)
```
- **Base** (`--sl-gray-100`): fundo da área de conteúdo
- **Surface** (`--sl-bg-primary`): cards, hero, sidebar — levemente mais claro que base
- **Elevated** (`--sl-bg-secondary`): popovers, hovers, dropdowns
- **TopMenu** (`--sl-topmenu-bg: #0d0f14`): mais escuro que surface

### Textos — Nunca branco puro
- Primary: `#e4e5e7` (off-white suave)
- Secondary: `#b0b4bb`
- Tertiary: `#8b8f96`
- Quaternary: `#6b7078`

### Cores de destaque — Desaturadas
- Brand blue: `--sl-brand-700: #6ba3eb` (suave, não vibrante)
- Error red: `--sl-error-500: #e5534b` (muted)
- Smartapps icon: `#c4886a` (cobre suave em vez de laranja vibrante)

### SideMenu no Dark Mode
- Item **ativo**: branco (`--sl-color-white`) + bold — NÃO usa azul
- Item **inativo**: `--sl-gray-500` (#6b7078) — cinza discreto, sem bold
- Pattern diferente do light mode (que usa `--sl-brand-700` azul para ativo)

### Regras para novos tokens dark
- Backgrounds: usar a hierarquia Base → Surface → Elevated
- Textos: off-white e cinzas suaves, nunca `#ffffff` puro
- Gray scale: invertida mas com tons suaves
- Borders: quase invisíveis (`#262b33`, `#333840`)
- Brand/Error/Warning/Success: desaturar, ajustar tons baixos (25/50/100)
- TopMenu: já é dark — ajustes mínimos
- **NUNCA usar hex hardcoded para cores** — usar tokens. Exceção documentada: cores fixas sobre fundos que não mudam (ex: SIA button `color: #fafafa`)

## Design Tokens (Light Mode — `:root`)

### Colors
```css
/* Background */
--sl-bg-primary: #ffffff;
--sl-bg-secondary: #fafafa;

/* Text */
--sl-text-primary: #181d27;
--sl-text-secondary: #414651;
--sl-text-tertiary: #535862;
--sl-text-quaternary: #717680;
--sl-text-placeholder: #98a2b3;

/* Border */
--sl-border-primary: #d5d7da;
--sl-border-secondary: #e9eaeb;

/* Gray Scale (Light) */
--sl-gray-25: #fdfdfd → --sl-gray-950: #0a0d12

/* Brand (Blue): --sl-brand-25 (#f5faff) → --sl-brand-950 (#2c1c5f) */
/* Error (Red): --sl-error-25 → --sl-error-700 */
/* Warning (Orange): --sl-warning-25 → --sl-warning-700 */
/* Success (Green): --sl-success-25 → --sl-success-700 */
/* Orange: --sl-orange-500: #ef6820 */
```

### Typography
```css
--sl-font-family-display: 'Inter', sans-serif;
--sl-font-family-body: 'Inter', sans-serif;
--sl-font-regular: 400;  --sl-font-medium: 500;
--sl-font-semibold: 600;  --sl-font-bold: 700;
/* Display: 2xl (72px) → xs (24px) */
/* Text: xl (20px) → xs (12px) */
```

### Spacing
```css
--sl-spacing-xs: 4px → --sl-spacing-10xl: 128px
```

### Border Radius
```css
--sl-radius-xs: 4px → --sl-radius-full: 9999px
```

### Layout
```css
--sl-container-max-width: 1440px;
--sl-sidebar-width: 95px;
--sl-topmenu-height: 66px;
--sl-subheader-height: 48px;
--sl-paragraph-max-width: 720px;
```

## Component Specifications

### AppShell (Layout Principal)
- `.main` background: `var(--sl-gray-100)` (cinza — destaca o conteúdo)
- `.content` tem `padding: 32px` em todos os lados (respiro do sidemenu)
- Filhos do AppShell controlam seu próprio layout (não são wrappados em ContentContainer)
- Layout fluido — sem `min-width` fixo, sem scroll lateral

### TopMenu
- Height: 66px fixo, position: fixed, z-index: 100
- Background: `--sl-topmenu-bg` (escuro em ambos os temas)
- Border bottom: `--sl-topmenu-border-bottom-width` solid `--sl-topmenu-border-bottom`
  - Light: 3px laranja (#EF6820)
  - Dark: 1px cor da borda do sidebar (sutil, menos marcante)
- Search input: placeholder "Pergunte a SIA", `caret-color` suave no dark (`--sl-text-tertiary`)
- Ícones (Bell, Megaphone, HelpCircle): **duo-color** — `fill: rgba(255, 255, 255, 0.12)` + stroke branco, tamanho 22px
- **SIA button**: gradient com dark mode override
  - SVG separado em 3 camadas: estrela principal (estática) + 2 sparkles (animados)
  - Sparkles piscam suavemente com twinkle staggerado (8s e 11s, opacity fade)
  - Sparkle inferior deslocado 2px para direita (assimetria orgânica)
- Avatar: imagem circular 32px (`/assets/avatar-default.jpg`)
- **Customização futura (light mode only)**: tokens `--sl-topmenu-bg`, `--sl-topmenu-border-bottom`, `--sl-topmenu-border-bottom-width` serão configuráveis por cliente. Dark mode sempre fixo.

### SideMenu
- Width: **95px** fixo, position: fixed, z-index: 90
- 10 módulos no nav principal + Smartapps no footer
- Ícones: SVGs custom duo-color (opacity 0.12 fill + stroke/path principal)
- **Light**: ativo em azul (`--sl-brand-700`), Smartapps em laranja (`--sl-orange-500`)
- **Dark**: ativo em branco + bold, inativo em `--sl-gray-500`, Smartapps em cobre (`#c4886a`)
- **Responsivo**: usa `clamp()` com `vh` para gaps, paddings e icon sizes
- **Overflow "Mais"**: ResizeObserver calcula quantos itens cabem, exibe grid icon + popover com os excedentes
- **Submenus**: hover abre popover à direita (5px da borda do sidebar)
  - Suporta itens simples, grupos expansíveis (chevron), badges "novo"
  - Timeout 150ms para cruzar gap entre botão e popover
  - Animação entrada: `subMenuIn 0.18s ease-out` (fade + slide-left + scale)
  - Animação saída: `subMenuOut 0.15s ease-in` (fade-out suave)
  - Posição: centralizado verticalmente em relação ao ícone do módulo
- Footer item (Smartapps): sempre visível no bottom, mínimo 25px de gap acima

### SideMenu — Navigation Items & Submenus
| Módulo       | Submenus                                                            |
|-------------|---------------------------------------------------------------------|
| Inicio      | —                                                                   |
| Jornada     | Ciclos, Configurar Moeda                                           |
| Marketplace | —                                                                   |
| Equipe      | Colaboradores, Matrizes, Hierarquia, Turnover, Recrutamento (novo), Reuniões (novo) |
| Metas       | Metas → (Lista, Ciclos, Pendências), OKRs                         |
| Feedback    | Resultados → (Overview, Engajamento, Relatórios), Feedbacks → (Oferecidos, Solicitados, Da empresa) |
| Desempenho  | Formulários, Avaliações, Avaliação em Massa (novo), Avaliações Expressas → (Dashboard, Avaliações, Pendentes, Automatizadas, Configurações), PDI |
| Treinamento | Resultados → (Overview, Relatórios), Turmas, Conteúdos → (Conteúdos, Validações), Trilhas, Avaliações → (Reação, Eficácia), Facilitador (novo) |
| Sucessão    | —                                                                   |
| Pesquisas   | —                                                                   |
| **Smartapps** (footer) | —                                                        |

### ModuleHeader (Shared)
- **Hero**: full-width white bg, negative margins para escapar o padding do `.content`
- **heroContent**: max-width 1440px, centralizado
- Title: display-sm (30px) semibold + badges opcionais
- Subtitle: text-md medium, text-quaternary
- **Tabs card**: max-width 1440px, margin-top negativo (overlap com hero)
  - Inner bar: bg-secondary, rounded-lg, button-style tabs
  - Tab ativo: white bg + shadow-sm

### ContentContainer
- Estilo **card**: white bg, border-radius 12px, border secondary, shadow-xs
- max-width: 1440px, padding: 24px
- Usado pelos módulos para wrapping de conteúdo sobre o fundo cinza

### Modal Pattern (referência: PreferencesModal)
Padrão reutilizável para todas as modais do sistema:
- **Sizing responsivo**: `height: min(80vh, 720px)`, `min-height: 400px`
  - Adapta ao viewport mas nunca ultrapassa 720px em telas grandes
  - Safety net de 400px para telas pequenas
  - Altura fixa evita que a modal pule de tamanho ao trocar conteúdo interno
- **Overlay**: `position: fixed`, `inset: 0`, `z-index: 300`, `rgba(10, 13, 18, 0.4)`
- **Container**: `bg-primary`, `border-radius: radius-2xl (16px)`, shadow padrão
- **Estrutura**: header (icon + title + subtitle + close) → body (sidebar nav + content scrollável) → footer (cancel + save)
- **Body**: `flex: 1`, `min-height: 360px`, `position: relative` — garante área de conteúdo estável
- **Content area**: `overflow-y: auto` — faz scroll quando conteúdo excede
- **Scroll fade indicator**: gradiente na base da content area que indica conteúdo abaixo
  - Div `.scrollFade` como irmão do `.content` dentro do `.body`, posição absoluta `bottom: 0`
  - `background: linear-gradient(to bottom, transparent, var(--sl-bg-primary))`, `height: 48px`
  - `pointer-events: none` — não bloqueia interação com conteúdo
  - Controlado via `useRef` + `onScroll` — visível quando `scrollTop + clientHeight < scrollHeight`
  - Recalcula ao trocar de tab via `useEffect` + `requestAnimationFrame`
  - Transição suave `opacity 0.2s ease`
- **Fechar**: click no overlay, botão X, tecla Escape
- **Props**: `open: boolean` + `onClose: () => void` — controlado pelo pai
- **Animação saída**: estado `closing` com setTimeout para manter no DOM durante animação

### CRITICAL: Radio buttons — contexto posicional
- `.themeCardRadio` usa `position: absolute` — projetado para ficar sobre o preview dos theme cards (que tem `position: relative`)
- **NUNCA reutilizar `.themeCardRadio` em contextos flex/inline** — o `position: absolute` faz o elemento sair do fluxo
- Para radio indicators em layouts flex (ex: font cards, listas), criar classe própria **sem** `position: absolute`
- Manter mesmas dimensões (20x20px), border-radius, cores e dot pattern

### Modal Pattern — Variante Simples (referência: CalendarSyncModal)
Para modais menores sem sidebar nav:
- **Width**: 480px, `max-width: calc(100vw - 48px)`
- **Estrutura**: hero (ilustração) → body (título + conteúdo) → footer
- **Animação entrada**: spring feel — `scale(0.92) translateY(16px)` → overshoot `scale(1.015)` → settle (0.4s cubic-bezier)
- **Animação saída**: `scale(0.95) translateY(8px)` com fade (0.25s)
- **Elementos staggered**: itens internos com `animation-delay` escalonado (0.15s, 0.25s, 0.35s)

### Empty State Pattern (referência: AgendaEmptyState)
Padrão para estados vazios quando funcionalidade não está conectada/configurada:
- **Layout**: flex column, centralizado, padding generoso (`spacing-9xl` top)
- **Ilustração**: ícone Lucide dentro de círculo pulsante (`brand-50` bg) + dots flutuantes
- **Texto**: título `text-lg/semibold` + subtítulo `text-sm/regular` em `text-tertiary`
- **CTA**: botão primário (`brand-600`, `radius-md`) com ícone + label
- **Animações**: float (4s), pulse (3s), floatDot (3-4s) — todas `ease-in-out infinite`
- Dentro de `ContentContainer` para manter o card visual

### AvatarDropdown
- Width: 280px, position: absolute, z-index: 200
- Header: avatar image (`/assets/avatar-default.jpg`) + nome + cargo
- Itens: Meu Perfil, Estratégia, Alterar senha | Português (mudar idioma — tag usa tokens `--sl-bg-secondary` e `--sl-border-secondary`), Preferências de notificações, **Modo Escuro** (Beta + toggle) | Sair | Perfil Administrativo (botão Acessar)
- Todos os elementos usam tokens — funciona corretamente em ambos os temas

### Segmented Control Pattern
Pill compacto reutilizável pra filtros e abas contextuais. Referências: range filter do `AreaChart` em `UsagePanel` (1D/5D/1M/3M/6M/1A), language tabs no `EndpointDetailModal` (cURL/JS/React/Vue/Node/Python).

- Container: `inline-flex`, `padding: 3px`, `bg-secondary`, border-secondary, `radius-md`
- Opção: `padding: 6px 12px`, `text-xs/semibold`, cor `text-tertiary`
- Opção ativa: `bg-primary` + `box-shadow: 0 1px 2px 0 rgba(16,24,40,0.05)` + `text-primary`
- Dark mode ativo: `bg: var(--sl-gray-200)` + `box-shadow: 0 1px 2px 0 rgba(0,0,0,0.4)`
- Hover inativo: muda pra `text-secondary`
- Acessibilidade: `role="tablist"` no container + `role="tab"` + `aria-selected` em cada opção

### Charts — Labels HTML fora do SVG (referência: AreaChart)
Quando um chart SVG usa `preserveAspectRatio="none"` com `width="100%"` pra fluidez, os `<text>` internos esticam/comprimem junto com o container. Solução: render labels como `<span>` HTML absolutamente posicionados em percentual abaixo do SVG — texto HTML não escala.

- Container wrap: `div.area-chart-wrap { position: relative; width: 100% }`
- SVG mantém `preserveAspectRatio="none"`
- Labels row: `div.area-chart-labels { position: relative; height: 18px }`
- Cada label: `position: absolute; left: X%; transform: translateX(-50%)`
- Edge fix: primeiro label `translateX(0)`, último `translateX(-100%)` pra não clipar nas bordas
- Aplicar a qualquer chart SVG novo que precise de legibilidade em larguras variáveis

## Responsive Patterns

### SideMenu — clamp() com viewport height
```css
/* Gaps comprimem de 16px para 2px conforme viewport diminui */
gap: clamp(2px, 1.5vh, 16px);
/* Padding vertical comprime de 16px para 4px */
padding: clamp(4px, 2vh, 16px) var(--sl-spacing-md);
/* Ícones comprimem de 24px para 18px */
width: clamp(18px, 3vh, 24px);
```
- Sem media queries — transição contínua/suave
- `overflow-y: auto` como safety net em viewports extremos (<650px)

### Content Layout — Fluido
- `.content` padding: 32px garante respiro em todos os lados
- Sem `min-width` — tela encolhe naturalmente com a viewport
- Filhos com `max-width: 1440px; margin: 0 auto` centralizam quando há espaço

## Animation Patterns

### Popovers (submenus e overflow "Mais")
```css
/* Entrada */
@keyframes subMenuIn {
  from { opacity: 0; transform: translateX(-6px) scale(0.97); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
/* Saída */
@keyframes subMenuOut {
  from { opacity: 1; transform: translateX(0) scale(1); }
  to   { opacity: 0; transform: translateX(-6px) scale(0.97); }
}
```
- Entrada: 0.18s ease-out
- Saída: 0.15s ease-in
- `transform-origin: left center`
- Estado `closing` mantém popover no DOM durante animação de saída

### Hover Popovers — Timeout Pattern
- `onMouseEnter` → show (clear any hide timeout)
- `onMouseLeave` → setTimeout(hide, 150ms)
- Popover `onMouseEnter` → clear timeout
- Popover `onMouseLeave` → setTimeout(hide, 150ms)
- Permite cruzar gap entre trigger e popover sem piscar

### Modais — Entrada/Saída com estado `closing`
```css
/* Overlay */
@keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes overlayOut { from { opacity: 1; } to { opacity: 0; } }

/* Modal spring entrance */
@keyframes modalIn {
  0%  { opacity: 0; transform: scale(0.92) translateY(16px); }
  60% { opacity: 1; transform: scale(1.015) translateY(-2px); }
  100%{ opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes modalOut {
  0%  { opacity: 1; transform: scale(1) translateY(0); }
  100%{ opacity: 0; transform: scale(0.95) translateY(8px); }
}
```
- Entrada: 0.4s `cubic-bezier(0.16, 1, 0.3, 1)` — spring feel
- Saída: 0.25s `ease-in`
- Estado `closing` via useState + setTimeout(onClose, 250ms)
- Classe `.modalClosing` aplicada durante saída para manter no DOM

### Transitions padrão
- Tema (dark mode): `color 0.3s ease, background-color 0.3s ease`
- Toggle switch: `0.2s ease` (background + knob transform)
- Tab hover/active: `0.15s` (color + border-color)
- Chevron rotation: `0.15s transform`

## Design Sources (fontes vivas)

### Figma — Design System 4.0
- **URL**: https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-
- **File Key**: `x8Hq9BAeFfuLoiU8fwPO6Y`
- Este é o arquivo FONTE DE VERDADE. Se houver conflito com o código, **o Figma prevalece**.

#### Node IDs de referência
| Seção                    | Node ID        | Descrição                              |
|--------------------------|----------------|----------------------------------------|
| Colors                   | `5225:371288`  | Paleta completa                        |
| Color variables          | `6472:97620`   | Variáveis de cor                       |
| Color utility variables  | `6487:347428`  | Variáveis utilitárias (bg, text, border)|
| Typography               | `1023:36826`   | Escala tipográfica                     |
| Logos                    | `1083:118533`  | Logomark, logotipo                     |
| Icons Monocolor          | `3463:407484`  | Ícones monocolor                       |
| Icons Duo Color          | `18521:817`    | Ícones bicolor (usados no SideMenu)    |
| Shadows & Effects        | `1030:33573`   | Shadows e blurs                        |
| Spacing & Radius         | `5245:372829`  | Escala de espaçamento e radius         |
| Application Navigation   | `82:1862`      | Sidebar + Header nav                   |
| Menu Superior            | `18521:36399`  | Top menu (variantes)                   |
| Side Menu                | `18738:398`    | Side menu                              |
| Page Headers             | `1239:122640`  | Module header (component set)          |
| Submenus                 | `19659:9763`   | Submenus dos módulos                   |
| Módulos Desktop          | `18692:42526`  | Telas completas desktop                |
| Módulos Mobile           | `18714:302645` | Telas completas mobile                 |
| Buttons                  | `1:1183`       | Componentes de botão                   |
| Inputs                   | `85:1269`      | Campos de input                        |
| Tabs                     | `43:0`         | Componentes de tabs                    |
| Tables                   | `214:0`        | Componentes de tabela                  |
| Modals                   | `172:4293`     | Componentes de modal                   |
| Slideout menus           | `231:922`      | Drawers/slide-out panels               |

### Storybook (referência visual do Vue)
- **URL**: https://astounding-sable-748b83.netlify.app/?path=/docs/introduction--docs
- Referência visual e de comportamento, NÃO fonte de código
- Quando divergir do Figma, **o Figma prevalece**

## Development Rules

### CRITICAL: Checklist Antes de Criar Qualquer Componente
Antes de iniciar a construção de qualquer elemento novo, OBRIGATORIAMENTE revisar:
1. As seções **Development Rules**, **Dark Mode Architecture** e **CSS Architecture Rules** deste arquivo
2. Consultar o Figma DS 4.0 para o componente correspondente
3. Verificar se já existe um componente shared reutilizável antes de criar novo
4. Confirmar que `npm run build` passa antes E depois das mudanças

### Figma-First
1. Novos componentes DEVEM ser baseados no Design System 4.0 do Figma
2. Usar Figma MCP para extrair tokens, medidas e comportamentos
3. Se houver conflito entre código e Figma, ajustar o código
4. A **Design Squad** tem acesso completo ao DS 4.0 e é responsável por criar novos elementos que sigam o estilo visual do DS, mesmo quando não existam componentes prontos no Figma. Devem combinar tokens, patterns e princípios visuais existentes para produzir elementos coerentes com o sistema

### Code Quality & Lint
1. Usar CSS custom properties de `tokens.css` — NUNCA hardcode cores, spacing ou font sizes
2. Cada módulo tem CSS isolado — verificar se estilo é shared ou module-specific
3. Components usam TypeScript com interfaces de props explícitas
4. Preferir function declarations com typed props em vez de `React.FC`
5. Icons do SideMenu: SVGs custom duo-color. Icons genéricos: Lucide React
6. Cada component file exporta um único default component
7. `npm run lint` deve passar sem erros — corrigir warnings antes de commitar
8. Nunca usar `any` — tipar tudo explicitamente. Se necessário, usar `unknown` e fazer type narrowing
9. Nunca usar `@ts-ignore` ou `@ts-expect-error` — resolver o erro real
10. Evitar `console.log` em código commitado — usar apenas durante debug
11. Props opcionais devem ter valores default quando fizer sentido semântico
12. Evitar prop drilling excessivo — se 3+ níveis, considerar Context
13. Nomes de variáveis e funções em inglês. Textos de UI (labels, placeholders) em português

### Copy & Tom de Voz
1. **Textos em português NÃO usam "—" (em dash).** Alternativas:
   - `·` (middle dot) para separadores inline: "Pulse · Sentimentos"
   - `:` para categoria/valor: "Tipo: Pulse"
   - `,` para enumerações
   - `.` para separar em frases curtas
   - `-` (hífen) só para compostos lexicais
2. Regra vale para tudo que for autorado: copy de UI, labels em SVG, descriptions, FAQs, commit messages, comentários
3. Ao editar texto pré-existente autorado pelo usuário, não alterar em dashes dele a não ser que peça
4. Regras de conteúdo específicas de produtos (ex: 7 tipos canônicos de Pesquisas) ficam em `~/.claude/projects/<project>/memory/project_*.md`

### TypeScript Strict
1. Interfaces para props de componentes — sempre exportar se forem reutilizáveis
2. Enums: preferir `type` unions (`type Variant = 'primary' | 'secondary'`) em vez de `enum`
3. Arrays de dados estáticos (nav items, menu items): tipar com `as const` ou interface explícita
4. Event handlers: tipar o evento (`React.MouseEvent`, `React.ChangeEvent<HTMLInputElement>`)
5. Refs: sempre tipar o elemento (`useRef<HTMLDivElement>(null)`)
6. Nunca usar assertion `as` para silenciar erros — resolver a tipagem correta

### Formulários & Validação
1. Inputs DEVEM ter `label` associado (via `htmlFor` ou wrapper `<label>`)
2. Inputs DEVEM ter `name` attribute para acessibilidade e forms
3. Campos obrigatórios: usar `required` attribute + validação visual (borda vermelha com `--sl-error-500`)
4. Mensagens de erro: exibir abaixo do campo, font-size `--sl-text-sm`, color `--sl-error-600`
5. Validação no `onBlur` (não a cada keystroke) — melhor UX e performance
6. Máscaras de input (CPF, telefone, CEP): aplicar via `onChange` com regex
7. Campos de email: validar formato no front + backend
8. Campos de senha: mínimo 8 caracteres, feedback visual de força (futuro)
9. Formulários DEVEM ter `noValidate` no `<form>` para usar validação custom, nunca a nativa do browser
10. Botão submit: desabilitar durante envio (loading state), reabilitar após resposta

### Acessibilidade (a11y)
1. Botões DEVEM ter `aria-label` quando o conteúdo é apenas ícone
2. Inputs DEVEM ter `placeholder` descritivo + `label` visível ou `aria-label`
3. Modais e dropdowns: gerenciar `aria-expanded`, `aria-haspopup`, `role`
4. Cores devem ter contraste suficiente (mínimo WCAG AA 4.5:1 para texto)
5. Elementos interativos devem ser focáveis via teclado (Tab order natural)
6. Imagens devem ter `alt` descritivo (ou `alt=""` se decorativa)

### Dark Mode (obrigatório para novos componentes)
1. Todo novo componente DEVE funcionar em light e dark
2. Usar APENAS tokens para cores
3. Se precisar de override dark-specific: `[data-theme="dark"] .className`
4. Testar visualmente em ambos os temas
5. Elementos com cor fixa (ex: ícones sobre fundo sempre escuro): hardcode justificado com comentário

### Performance
1. Build deve ser mantido rápido (<500ms) — monitorar conforme projeto cresce
2. Evitar dependências desnecessárias — avaliar bundle size antes de adicionar
3. CSS Modules geram hash scoped — sem conflitos, sem bloat
4. Conforme o sistema cresce, reciclar código: extrair padrões repetidos para shared/
5. Futuro: considerar lazy loading de módulos quando houver routing
6. Imagens: usar formatos otimizados (WebP/AVIF), comprimir antes de adicionar ao projeto
7. SVGs inline para ícones — evitar requests HTTP extras
8. Evitar re-renders desnecessários: `useCallback` para handlers passados como props, `useMemo` para cálculos pesados

### Responsive
1. SideMenu usa `clamp()` com `vh` para compressão fluida — sem media queries
2. Layout do content é fluido com `max-width` + `margin: 0 auto`
3. Padding 32px no `.content` garante respiro em todas as resoluções

### Git & Commits
1. Commits em inglês, descritivos e concisos
2. Prefixos: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`
3. Nunca commitar arquivos sensíveis (.env, credenciais, tokens)
4. Nunca commitar `console.log` ou código de debug

## Commands Reference
```bash
npm install          # Install dependencies
npm run dev          # Start dev server (Vite)
npm run build        # Type check + build (tsc -b && vite build)
npm run lint         # ESLint
npm run preview      # Preview production build
```

## Legacy Vue Project
```
/home/allansmineiro/projetos/sml/volumes/app
```
Frontend Vue.js 2 atual. REST API via Laravel (token-based auth).

## Multi-Account Switching Architecture

### Contas vinculadas (LinkedAccountsContext)
- `LinkedAccount` = { id, name, email, avatarUrl, company, role }
- Mock: 3 contas (Admin Smartleader, Líder Smartleader, Admin Acme Corp)
- `switchAccount(id)` — troca instantânea via context (sem reload)
- `addAccount` / `removeAccount` — gerenciamento de contas
- `isAdmin` — derivado da conta ativa, controla visibilidade do "Adicionar conta"
- Persiste no `localStorage` (`sl-linked-accounts`, `sl-active-account`)

### AccountSwitchModal (480px)
- **Estrutura**: header fixo → body scrollável → footer fixo (admin only)
- **Footer fixo**: "Adicionar conta" sempre visível no bottom, `border-top` + `box-shadow`
- Conta ativa: card destacado (brand-50 bg), não clicável
- Outras contas: cards clicáveis com hover, trash on hover
- Remover: confirmação inline no card (flex-wrap + full-width)
- Add flow: step "Mesma empresa" / "Outra empresa" com back navigation

### Transição de conta (AccountTransitionOverlay)
- **Sem `window.location.reload()`** — tudo via React state (zero flash)
- Overlay full-screen z-index 9999, fundo navy `#101828` (cor da marca)
- Esquilo SVG (`smartleader-squirrel.svg`) em círculo 100px com efeito grayscale → cor
- Sweep bar gradiente laranja `#ef6820 → #f79009 → #fec84b`
- Pulse rings laranja ao redor do esquilo
- Avatar do user 52px sobreposto ao esquilo
- Wordmark SVG abaixo, "Carregando seu ambiente", progress shimmer
- Entrada: 400ms delay → `onReady` → switch context → hold 1s → exit fade 500ms
- `prefers-reduced-motion`: crossfade simples sem spatial motion

### CRITICAL: Callbacks estáveis em overlays com reload/transition
- `useCallback` com `[]` deps + refs para valores mutáveis
- Nunca colocar `switchAccount` ou funções de context nas deps de `useCallback` — são instáveis
- Usar `useRef` para armazenar callbacks e targets: `onReadyRef.current = onReady`
- SessionStorage/payload: ler no module scope (fora do componente) para evitar StrictMode double-mount

## Navigation por Perfil

### Arquitetura
- `src/config/navigation/{admin,leader,collaborator}.tsx` — arquivos independentes por perfil
- `getNavItemsForProfile(profile)` — mapa central em `src/config/navigation/index.ts`
- `useNavigationItems()` hook — lê `ProfileContext` → retorna `{ mainNavItems, footerNavItems }`
- SideMenuClassic e SideMenuModern consomem via hook, não import direto

### Regras de visibilidade
- **Smartapps**: apenas Admin (`footerNavItems` vazio para Líder e Colaborador)
- **CRITICAL**: SideMenu DEVE verificar `footerNavItems.length > 0` antes de renderizar footer — array vazio causa crash em acessos `[0]`

### Perfis atuais
| Perfil | Módulos | Smartapps |
|--------|---------|-----------|
| Admin | 10 (todos) + Smartapps | Sim |
| Líder | 9 (Início, Jornada, Marketplace, Equipe, Metas, Feedback, Desempenho, Treinamento, Pesquisas) | Não |
| Colaborador | 4 (Início, Metas, Feedback, Treinamento) | Não |

## Dev Mode — Nutshell Whiteboard Creation

### Detecção
- `import.meta.env.DEV` (Vite) — `true` quando `npm run dev`
- `DevModeContext` gerencia welcome modal via `sessionStorage` (1x por sessão de aba)

### Identidade visual — dev-green (#0dbc79)
- Tokens `--sl-dev-*` em `tokens.css` — paleta verde terminal (VS Code/Figma Dev Mode)
- Surfaces: sempre dark (`#0c0c0f → #26263a`), independente do tema do usuário
- Profile gradients: Admin amber, Leader indigo, Collaborator cyan
- **Verde é EXCLUSIVO do dev mode** — nunca usar em elementos voltados ao cliente

### WhiteboardWelcomeModal (2 steps)
- Step 1 — Welcome: ícone Sparkles + "Bem-vindo ao **Whiteboard**" + "Iniciar sessão"
- Step 2 — Profile select: hero dot-grid + 3 profile cards staggered
- Ao selecionar perfil: seta `ProfileContext` + dismissa welcome

### DevFloatingBar
- Pill glassmorphism fixo no bottom-center, z-index 400
- Status dot verde pulsante + "WHITEBOARD CREATION" + perfil atual + "Trocar"
- Some quando modal está aberta (`opacity: 0, pointer-events: none`)

## Smart Connector Panels
Arquitetura pós-contratação do produto Smart Connector API. Todos os arquivos em `src/modules/admin/smartapps/panels/`.

### Estrutura
- `ApiPanel.tsx` — Base URL + Auth (CopyableField) + lista de endpoints com legenda de status (Operacional/Instabilidade/Indisponível)
- `UsagePanel.tsx` — KPIs (chamadas/erros/limite), alert banner de threshold, 2 charts (histórico + por endpoint)
- `BillingPanel.tsx` — summary strip (**Próximo vencimento**/Em aberto/Lançamentos — nunca expor "Total pago" ao cliente), extrato com search + detail modal
- `CapContractModal.tsx` — contratação de pacote CAP (select → success step com auto-dismiss)
- `EndpointDetailModal.tsx` — modal de doc técnica interativa
- `BillingEntryDetailModal.tsx` — detalhe de um lançamento do extrato
- `Receipt.tsx` + `receiptGenerator.tsx` — geração PDF do recibo via `@react-pdf/renderer`
- `charts/AreaChart.tsx`, `charts/BarChart.tsx` — SVG puros, sem deps

### EndpointDetailModal — interativo
Modal 720px com inputs de query params que live-update 6 code snippets em abas segmented-control:
- **cURL** (bash), **JavaScript** (fetch + URLSearchParams), **React** (custom hook com useEffect/useState), **Vue** (Composition API + axios), **Node** (axios), **Python** (requests)
- URL preview no topo atualiza em tempo real conforme dev edita os inputs
- Tipos preservados: números sem aspas, booleans como `True`/`False` em Python, `true`/`false` em JS, aspas em strings
- Body params (POST) — tabela de referência + `buildSampleBody` monta JSON agrupando `users[].field` pelo array root
- Reset de state via **`key={endpoint?.id}` prop** (remount) em vez de setState-in-effect — pattern idiomático React
- Scroll fade indicator pattern (ver Modal Pattern) aplicado no body
- Status legend inline no header do card "Endpoints disponíveis" (dot colorido + label)

### Mock data flow
`data.ts` exporta `SMART_APPS`. Cada endpoint tem `docs?: EndpointDocs` opcional:
- `summary`, `queryParams[]`, `requestBody[]`, `responseExample` (JSON string)
- `rateLimit`, `statusCodes[]`, `notes` (banner warning pra endpoints degraded)

Mocks realistas prontos pros 8 endpoints do Smart Connector — user substitui por doc real quando disponível (estrutura da UI é dinâmica, não muda).

## SmartApps Product Pages — Shared Patterns
Todos os produtos em `src/modules/admin/smartapps/` compartilham a estrutura `SmartAppDetail.tsx` + `data.ts`. Cada produto declara seu conteúdo via objeto `SmartAppProduct`, e a UI renderiza blocos de seção reutilizáveis.

### Section Block Variants
Cada `<section className={styles.sectionBlock + variant}>` tem um fundo distinto. Variantes:
- `sectionBlockGlow` — fundo com circuit SVG + ellipse glow (overview block)
- `sectionBlockSoft` — gradient + dot-grid pattern (features block)
- `sectionBlockPlain` — fundo neutro com radial bloom (pricing/proCallout)
- `sectionBlockTinted` — `bg-secondary` (FAQ/steps)
- **`sectionBlockFlush`** — `padding: 0`, conteúdo edge-to-edge (ex: Pesquisas voiceCallout ocupa a section toda)

### Feature Visuals (`FeatureVisual` type)
Cada feature em `SmartAppFeature` pode ter `title` + `description` + `visual`. O `visual` mapeia pra um SVG inline com animação de hover.

**Variantes atuais** (definidas no union `FeatureVisual`):
- **Smart Connector**: `bi`, `code`, `realtime`, `monitor`, `security`, `sync`
- **Pesquisas**: `builder`, `formats`, `live`, `emojis`, `actionflow`, `anon`
- Mapeamentos soltos: `insight`, `game`, `assistant`, `shop` reaproveitam gradients/animações existentes

**Para adicionar um visual novo**:
1. Estender o union `FeatureVisual` em `data.ts`
2. Adicionar entrada em `FEATURE_VARIANT_CLASS` (map pra classe CSS do gradient) em `SmartAppDetail.tsx`
3. Adicionar `case` no switch `FeatureVisualArt` com o SVG e `className` nos elementos animáveis
4. CSS: gradient `.featureVisualX` + override dark + classes de animação com triggers no `richFeatureCard:hover`
5. Adicionar as novas classes de animação ao bloco `@media (prefers-reduced-motion: reduce)` pra desligar

### Product-Specific Callouts
Entre features e FAQ, por padrão renderiza:
- `PricingSection` (se o produto tem `pricingPlans`) — ex: Smart Connector
- `.proCallout` genérico (senão) — pills de features `proOnly`

Um produto pode substituir isso por um callout único via check `product.id === '<id>'`. **Exemplo**: `PesquisasVoiceCallout` tem 12 emojis flutuando animados + texto de voz/engajamento + 3 stats. Usa `sectionBlockFlush` pra ocupar a seção inteira.

### Title/Subtitle Customization
`SmartAppProduct` aceita campos opcionais:
- `featuresTitle?` e `featuresSubtitle?` — sobrescrevem o cabeçalho da features section (fallback: strings genéricas do Smart Connector)

### Produtos com conteúdo específico documentado em memória
- **Pesquisas**: 7 tipos canônicos (Clima, Pulse/Sentimentos, e-NPS/NPS, Preferência, Engajamento, Satisfação, Psicossocial NR-1) em `memory/project_pesquisas_types.md`. "Distribuição externa" é modo de envio, não tipo.

## Current Phase
**Phase 1** ✅ Shell skeleton (TopMenu, SideMenu, SubHeader, ContentContainer, ModuleHeader)
**Phase 1.5** ✅ Dark mode infrastructure, submenus, responsive sidebar, overflow system
**Phase 1.6** ✅ PreferencesModal, CalendarSyncModal, AgendaEmptyState, font family selector
**Phase 1.7** ✅ System theme preference, TopMenu icons from Figma DS 4.0
**Phase 1.8** ✅ Multi-account switching (AccountSwitchModal, AccountTransitionOverlay)
**Phase 1.9** ✅ Dev mode (Whiteboard Creation welcome, DevFloatingBar, profile-based navigation)
**Phase 1.10** ✅ Smart Connector post-contract panels (Api/Usage/Billing + interactive endpoint docs modal com 6-language code generation)
**Phase 1.11** ✅ Pesquisas product page (6 rich features com visuais animados próprios, PesquisasVoiceCallout com emojis flutuantes, 4 SVGs mockup, FAQ, sectionBlockFlush)
**Phase 2**: First module migration (Início — em andamento)
**Phase 3**: Additional modules + full migration from Vue.js
