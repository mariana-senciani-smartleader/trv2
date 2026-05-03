---
title: Walk-through DS 4 · master roadmap (handoff 2026-05-02)
author: Allan Mineiro
date: 2026-05-02
status: in-progress
next-chat-priority: continuar Modal · ainda há ajustes pendentes do Allan
related: [../references/figma-ds-4.md, ../references/ds4-audit-2026-04-29.md]
---

# Walk-through DS 4 · master roadmap

Este handoff lista **todos os itens originais** que o Allan passou no início da nossa missão de percorrer o Figma DS 4 item por item. Cada linha tem status (✅ feito · ⏳ pendente · ⛔ ignorar por decisão Allan · 🆕 criar do zero) e a lista de ajustes pendentes.

A ordem do Figma **não** é a do nosso component system · reorganizamos pra agrupar de forma eficiente. Decisão geral · criar grupo `Specials` no NutBook (elementos exclusivos que não reaproveitam).

## FOUNDATION

| Item | Figma node | Status | Notas |
|---|---|---|---|
| Colors | `1023:36350` | ✅ | Tokens em `packages/tokens/src/nutshell/tokens.css` |
| Typography | `18:1951` | ✅ | Escala display/text · classes utilitárias |
| Logos | — | ⛔ | Allan: não se aplica |
| Icons | `3463:407484` | ✅ | Lucide React · padrão atual |
| Icons duo color | `18521:817` | ✅ | Usado em SideMenu |
| Misc icons | `1025:31781` | ✅ | |
| Effect styles | `1030:33573` | ✅ | Shadows e blurs |
| Spacing, radius & grid | `5245:372829` | ✅ | Tokens canônicos |
| Design annotation | — | ⛔ | Allan: não se aplica |

## BASE COMPONENTS

| Item | Figma node | Status | Notas |
|---|---|---|---|
| Buttons | `1:1183` | ✅ | Tier 1 · prev chat · 9 variants × 4 tamanhos |
| Buttons groups | `16:399` | ⏳ | NOT DONE · 32 variants · Tier 1 |
| Badges | `12:539` | ⏳ | NOT DONE · Badge + Badge group |
| Tags | `3306:403749` | ✅ | Tier 1 · prev chat · 7 cores + dropdown |
| Dropdowns | `18:0` | ⏳ | **P0** · Dropdown + Select + _Select menu item · dep quebrada legacy precisa refactor |
| Inputs | `85:1269` | ✅ | Tier 1 · prev chat · 96 variants base |
| Text editors | `9291:557994` | ⏳ | NOT DONE |
| Toggles | `1102:4631` | ⏳ | NOT DONE · 64 variants (Default + Slim) |
| Checkboxes | `1097:63638` | ⏳ | NOT DONE · ~80 variants (com Indeterminate) |
| Radio group | `122:3484` | ⏳ | NOT DONE · 180+ variants (6 Types) |
| Avatar | `18:1350` | ✅ | **Tier 1 · esta sessão** · Avatar + AvatarGroup + AvatarLabelGroup · 6 sizes |
| Tooltip + HelpIcon | `1052:485` | ✅ | Tier 1 · prev chat |
| Progress indicators | `1154:89940` | ⏳ | NOT DONE · não varrido em deep |
| Sliders | `1086:1423` | ⏳ | NOT DONE · não-portado |
| Video player | `9316:559159` | ⏳ | NOT DONE · não varrido |
| Smartfilter | `18521:9290` | ⏳ | NOT DONE · não varrido |
| Top menu | — | ✅ | Allan: já criado e aprovado · sem necessidade Figma |
| Side menu | — | ✅ | Allan: já criado e aprovado · sem necessidade Figma |
| Emblemas e Emojis | `18521:37410` | ⏳ | **Specials** · Jornada · 6 medals + 120 emojis + 52 avatares 3D + ~50 emblemas |

## APPLICATION COMPONENTS

| Item | Figma node | Status | Notas |
|---|---|---|---|
| Card list simple | `19919:11923` | ⏳ | NOT DONE · usado em listas de relatórios |
| Page header | (várias) | ✅ | Allan: já temos todas variations · **VALIDAR se falta alguma** |
| Card header | — | ⛔ | Allan: ignorar |
| Section header (com botões à direita) | `1214:2269` | ⏳ | **Tarefa específica** · adicionar prop `actions` no ModuleHeader (variation com botões right) · ignorar a com search |
| Section footer | — | ⛔ | Allan: ignorar |
| Application navigation (Featured cards SideMenu) | `1157:90307` | ⏳ | NOT DONE · 13 variations (Upgrade CTA, Onboarding, Cookie, etc) · só temos 1 implementado (Suporte) · trazer as outras 12 |
| Modais | `172:4293` | ✅ | **Tier 1 · esta sessão** · 23 props · 3 tabs · maxHeight + scroll fade · Allan: ainda tem ajustes a fazer |
| Chats | `1050:146949` | ⏳ | NOT DONE · NOVO |
| Metric | `185:279` | ⏳ | NOT DONE · NOVO |
| Slideout menus | `231:922` | ⛔ | Allan: ignorar |
| Inline CTAs | `127:2907` | ⏳ | NOT DONE · "useful for grabbing user attention and leading them towards a desired action" · cobre legacy/inline-cta |
| Pagination | `225:7288` | ✅ | Tier 1 · prev chat · **mover entry pra junto de Tables** (ou separar Carousels) |
| Progress steps | `53:1288` | 🆕 | Allan: o atual é feio · **CRIAR NOVO**, Figma só como referência |
| Activity feeds | — | ⛔ | Allan: desatualizado · ignorar |
| Messaging | — | ⛔ | Allan: ignorar |
| Tabs | `43:0` | ⛔ | Allan: desatualizado · ignorar |
| Tables | `214:0` | ⏳ | NOT DONE · empties seguir nosso EmptyState (já animado) · só criar variations baseadas no que já temos |
| Breadcrumb | — | ⛔ | Allan: desatualizado · ignorar |
| Alerts & notification | `176:4256` | ⏳ | NOT DONE · auditar overlap legacy/notification |
| Date pickers | `1143:85678` | ⏳ | **P0** · seleção de período Pesquisas (Pulse, Clima), Jornada (deadlines) |
| Calendar | `7988:349308` | ⏳ | **P0** · agenda Início, deadlines Jornada |
| File upload | `1157:90306` | ⏳ | **P1** · onboarding (avatar, planilha colaboradores, importar dados) |

## Decisões transversais

### Reorganização do component system
A ordem do Figma **não é eficiente** pra busca · agrupamos por categoria visual no NutBook. Estrutura atual de grupos:

`foundations → layout → navigation → actions → data-display → feedback → overlays → charts → content → specials`

### Novo grupo · `Specials`
**TODO criar entry/grupo** · "Elementos exclusivos que não tem como ser reaproveitados (ex: Jornada · medals/emblemas/emojis)". Subtitle interno explicativo. Conforme surgirem componentes que não cabem nos grupos genéricos, criar entry no Specials.

Sementes já identificadas pra Specials:
- Jornada · medals + emblemas + emojis 3D + avatares 3D (`18521:37410`)
- Possíveis: WhiteboardWelcomeModal (Nutshell-only), DevFloatingBar (dev-only)

### Pagination ↔ Tables
Pagination está atualmente em `data-display` · Allan sugere mover pra junto de Tables (quando criarmos) ou separar carousel-related. Decisão · ao trabalhar Tables, reposicionar Pagination.

### Progress steps · do zero
Não copiar do Figma · Allan acha o atual feio · criar novo design do zero. Figma só de referência conceitual.

## Esta sessão (2026-05-02) · entregas

### Modal · Tier 1 expandido (`172:4293`)
Localização · `sml-ui/packages/components/src/Modal/`. 23 props no total. **Allan ainda tem ajustes pendentes a detalhar no próximo chat.**

Props novas adicionadas:
- `featuredIconShape` ('square' | 'circle') · circle = filled com bg secondary tint (DS 4 confirmation)
- `divider` (boolean) · override do auto-divider · força HR no header e actions
- `maxHeight` (number | string | 'viewport') · ativa scroll interno com header/actions sticky + fade indicator
- `xl` size (720px) · pra layouts multicoluna

Mudanças CSS:
- `.headerContent` text-md (16/24) ao invés de text-lg (18/28)
- HR dividers via pseudo-elements com negative horizontal margin (HR 100% width)
- `.bodyWrap` (scrollable) com negative margin · scrollbar colado na borda direita
- `.scrollFade` gradient bottom 32px · opacity controlada via JS

Showcase tabs (sml-ui/apps/nutbook/src/manifest/overlays.tsx):
- `featured-icon` (Modal Icon) · controles variant + shape + pattern + custom icon picker
- `hr-header-footer` (Modal HR) · toggle internal scroll · 2 pricing cards / 6 payment methods
- `hero-centered` (Hero centralizado) · 3 variants (team / calendar / ai)

### Avatar · NOVO Tier 1 (`18:1350`)
Localização · `sml-ui/packages/components/src/Avatar/`. 3 componentes:
- `Avatar` · 6 sizes (xs=24 a 2xl=64) · `src` ou `initials`+`color`+`textColor` · `ring`
- `AvatarGroup` · stacked overlapping · `showAdd` · cloneElement injeta size + ring
- `AvatarLabelGroup` · avatar + título + supportingText

6 fotos reais 256×256 JPEG em `apps/nutbook/public/assets/avatars/` (Bruno, Lana, Phoenix, Demi, Candice, Natali) extraídas via Figma MCP do node `1030:34389`.

**Bug histórico** · legacy `legacy/avatar/Avatar.tsx` causava barrel collision no rolldown · removido `export * from "./avatar/index.js"` em `legacy/index.ts`.

### NutBook · slots controls/wrapper + sharedStore
- `ExampleEntry` ganhou `controls?: () => ReactNode` (painel "Variações" entre description e canvas) e `wrapper?: (children) => ReactNode` (envolve tudo)
- `apps/nutbook/src/sharedStore.ts` · `useSharedState<T>` sincroniza state outer (controls) ↔ iframe (render) via `window.top` (same-origin)
- ComponentDetail.tsx renderiza `wrapper(<>controls + canvas</>)` quando declarado

## Próximo chat · ordem de ataque

1. **Continuar Modal** · Allan tem mais ajustes (não detalhados ainda) · perguntar quais ao começar
2. **Após Modal completo** · seguir item-by-item dos pendentes (⏳)

Sugestão de ordem (alinhada com P0 do audit + impacto em módulos ativos):

| Ordem | Item | Por quê |
|---|---|---|
| 1 | Modal · ajustes pendentes | Allan tem demanda · primeiro |
| 2 | Dropdowns / Select | P0 · dep pra forms Pesquisas, Configurações, Onboarding |
| 3 | Date picker + Calendar | P0 · Pesquisas (Pulse, Clima), Jornada (deadlines), Início (agenda) |
| 4 | Section header (prop `actions`) | Tarefa pequena · adicionar variation no ModuleHeader |
| 5 | Featured cards SideMenu (12 missing) | NOT DONE · trazer Onboarding/Cookie/etc |
| 6 | Tables + reposition Pagination | Bloco grande · agrupa lógica |
| 7 | Toggles + Checkboxes + Radio group | Form completion |
| 8 | Buttons groups + Badges | Completude actions |
| 9 | Alerts & notification | Audit overlap |
| 10 | File upload | P1 · onboarding |
| 11 | Inline CTAs | Conceito · cobre legacy |
| 12 | Metric + Chats | NOVOS |
| 13 | Card list simple | NOVO |
| 14 | Progress steps · 🆕 do zero | Não copiar Figma |
| 15 | Sliders + Text editors + Video player + Smartfilter + Progress indicators | Sem priorização ativa |
| 16 | **Specials grupo** · começar pela Jornada (`18521:37410`) | Conforme surgirem · começar pela Jornada |

## Convenções · onde tudo vive

| Tipo | Pasta |
|---|---|
| Componentes Tier 1 (sml-ui) | `sml-ui/packages/components/src/<X>/` |
| Showcase manifest (NutBook) | `sml-ui/apps/nutbook/src/manifest/<group>.tsx` |
| Tokens CSS | `sml-ui/packages/tokens/src/nutshell/tokens.css` |
| Public assets NutBook | `sml-ui/apps/nutbook/public/assets/` |
| Doc Nutshell | `smartleader-nutshell/.nutshell/` |
| Audit completo | `.nutshell/references/ds4-audit-2026-04-29.md` |
| Figma node IDs | `.nutshell/references/figma-ds-4.md` |

Tokens existentes (verificados):
- bg · `--sl-bg-primary` (white), `--sl-bg-secondary` (#fafafa)
- text · `--sl-text-primary` (#181d27), `--sl-text-secondary`, `--sl-text-tertiary`, `--sl-text-quaternary`, `--sl-text-placeholder`
- gray · `--sl-gray-100` (#f5f5f5)
- spacing · xs/sm/md/lg/xl/2xl/3xl/4xl
- text size · xs/sm/md/lg/xl
- brand · 50/100/500/600/700
- success/warning/error · 50/100/500/600

NÃO existe `--sl-bg-tertiary` · usar `--sl-gray-100`.

## Como retomar no próximo chat

1. **Ler este arquivo primeiro** · master roadmap consolidado
2. **Confirmar com Allan os ajustes pendentes do Modal** · começar por aí
3. **Seguir a ordem sugerida acima** após Modal completo
4. **Cada novo item** · sempre confrontar Figma vs legacy (se houver) · audit já tem maioria das decisões em `ds4-audit-2026-04-29.md`
5. **Build sanity** · `cd sml-ui && npm run build` deve passar
6. **Pra desenvolver** · `cd smartleader-nutshell && npm run nutshell:wake` (sobe Nutshell + NutBook)

## Pendências menores (housekeeping)

- [ ] CSS cleanup nos 3 modais Nutshell refatorados (CalendarSyncModal, BillingEntryDetailModal, CapContractModal) · ainda têm classes obsoletas no `.module.css`
- [ ] Outros 14 Tier 1 components props doc validation · só os mais recentes foram validados
- [ ] Setup:clean antes de commits · `npm run setup:clean` reverte yalc pra semver
- [ ] Validar se Page header tem TODAS as variations Figma (Allan acha que sim · confirmar)
- [ ] Criar grupo `specials` no NutBook (vazio + subtitle explicativo)
