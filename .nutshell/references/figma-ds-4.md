---
title: Figma · Design System 4.0
updated: 2026-04-29
author: Allan Mineiro
tags: [references, figma, design-system]
related: [../conventions/component-checklist.md, ./ds4-audit-2026-04-29.md]
---

# Figma · Design System 4.0

**Fonte de verdade visual do projeto.** Se houver conflito com o código, **o Figma prevalece**.

## URL

https://www.figma.com/design/x8Hq9BAeFfuLoiU8fwPO6Y/Smartleader-System--4.0-

## File Key

`x8Hq9BAeFfuLoiU8fwPO6Y`

## Node IDs de referência

| Seção                    | Node ID        | Descrição                              |
|--------------------------|----------------|----------------------------------------|
| Colors                   | `1023:36350`   | Paleta completa (corrigido 2026-04-29) |
| Color variables          | `6472:97620`   | Variáveis de cor                       |
| Color utility variables  | `6487:347428`  | Variáveis utilitárias (bg, text, border) |
| Typography               | `18:1951`      | Escala tipográfica (corrigido 2026-04-29) |
| Misc icons               | `1025:31781`   | Ícones miscelâneos (NOVO)              |
| Icons Monocolor          | `3463:407484`  | Ícones monocolor                       |
| Icons Duo Color          | `18521:817`    | Ícones bicolor (usados no SideMenu)    |
| Effect styles            | `1030:33573`   | Shadows e blurs                        |
| Spacing, radius & grid   | `5245:372829`  | Escala de espaçamento e radius         |
| Application Navigation   | `82:1862`      | Sidebar + Header nav (Smartleader-specific) |
| Menu Superior            | `18521:36399`  | Top menu (TopMenu canônico Nutshell)   |
| Side Menu                | `18738:398`    | Side menu (canvas vazio · canônico em `19668:13591`) |
| Page Headers             | `1239:122640`  | Module header (12 variants)            |
| Submenus                 | `19700:14012`  | Submenus 12 variants (componentKey `0e3a739c`) |
| Módulos Desktop          | `18692:42526`  | Telas completas desktop                |
| Módulos Mobile           | `18714:302645` | Telas completas mobile                 |
| **BASE COMPONENTS**      |                |                                        |
| Buttons                  | `1:1183`       | 5 component_sets (Button, close X, utility, destructive, loading icon) |
| Button groups            | `16:399`       | 32 variants                            |
| Badges                   | `12:539`       | Badge + Badge group                    |
| Tags                     | `3306:403749`  | 72 variants                            |
| Dropdowns                | `18:0`         | Dropdown + Select + _Select menu item  |
| Inputs                   | `85:1269`      | 96 variants Input field + Textarea + Verification + Input-Chat |
| Text editors             | `9291:557994`  | (não varrido)                          |
| Toggles                  | `1102:4631`    | 64 variants (Default + Slim)           |
| Checkboxes               | `1097:63638`   | ~80 variants (com Indeterminate)       |
| Radio group              | `122:3484`     | 180+ variants (6 Types)                |
| Avatar                   | `18:1350`      | Avatar + group + label group + 3D-Avatar |
| Tooltip                  | `1052:485`     | 14 variants + Help icon (28 variants)  |
| Progress indicators      | `1154:89940`   | (não varrido em deep)                  |
| Sliders                  | `1086:1423`    | (não-portado · gap)                    |
| Video player             | `9316:559159`  | (não varrido)                          |
| Smartfilter              | `18521:9290`   | (não varrido)                          |
| **Emblemas e Emojis** *(Specials)* | `18521:37410` | Pacote Jornada · 6 medals + 120 emojis + 52 avatares 3D + ~50 emblemas |
| **APPLICATION COMPONENTS** |              |                                        |
| Card list simple         | `19919:11923`  | NOVO · lista de itens                  |
| Section header (botões)  | `1214:2269`    | Variant Page header · adicionar prop `actions` no ModuleHeader |
| Featured cards SideMenu  | `1157:90307`   | 13 Types (Upgrade CTA, Onboarding, Cookie, etc) · hoje só Support |
| Modais                   | `172:4293`     | 60+ Types                              |
| Chats                    | `1050:146949`  | NOVO                                   |
| Metric                   | `185:279`      | NOVO                                   |
| Inline CTAs              | `127:2907`     | Conceito · cobre legacy/inline-cta     |
| Pagination               | `225:7288`     | Mover entry pra `data-display`         |
| Progress steps           | `53:1288`      | (Allan: criar novo · só referência)    |
| Tables                   | `214:0`        | (empties · usar nosso EmptyState)      |
| Alerts & notification    | `176:4256`     | NOVO · auditar overlap legacy/notification |
| Date pickers             | `1143:85678`   | **P0** · não-portado                   |
| Calendar                 | `7988:349308`  | **P0** · não-portado                   |
| File upload              | `1157:90306`   | **P1** · não-portado                   |
| Tabs                     | `43:0`         | (Allan: desatualizado · ignorar)       |
| Slideout menus           | `231:922`      | (Allan: ignorar)                       |

## Library official

A library oficial é **Smartleader System (4.0)** · libraryKey `lk-ead8efa16224a97153b99d87aefdeac97490635cc5d357d7b9c481d933fc8837999b51c7a3ffd3e50f862f094532f0cac80329d4b587042ccf36c0783947721d`. Use esse key em `search_design_system` (param `includeLibraryKeys`) pra filtrar resultados.

## Pages do file (canvas IDs · varredura 2026-04-29)

| Page | Canvas ID | Conteúdo |
|---|---|---|
| ❖ FOUNDATIONS | `925:34508` | Cores, tipografia, spacing, shadows |
| ↳ Application navigation | `82:1862` | TopMenu + SideMenu Smartleader + dropdown menu + nav items |
| ↳ Inputs | `85:1269` | Input field (96 variants) + Verification + Textarea + Mega input + Input-Chat |
| ↳ Modals | `172:4293` | Modal (60+ Types) + _Modal actions + _Modal header + Pop-over |
| ↳ Tables | `214:0` | Table + Table cell (16 Types) + Table header cell + Lead action |
| ↳ Tabs | `43:0` | Horizontal/Vertical tabs + Group-Tabs (Smartleader) + _Tab button base |
| ↳ Slideout menus | `231:922` | Slide out menu (24 Types × Desktop/Mobile) |
| ↳ Side Menu (vazio) | `18738:398` | Movido para `Menu lateral` em Application navigation |

## Smartleader-specific (dentro de Application navigation `82:1862`)

| Componente | Node ID | Equivalência código |
|---|---|---|
| Menu-superior | `18521:36399` | `TopMenu` (Tier 1 canônico) |
| Menu lateral | `19668:13591` | `SideMenu` (Tier 1 canônico) · Mode=Light/Dark |
| Menu (avatar dropdown) | `19608:11723` | `AvatarDropdown` (Tier 1 canônico) |
| Menu icones | `19659:7551` | 14 ícones do menu (icon-inicio, icon-jornada, etc) |
| Nav_menu_button | `19659:8136` | SideMenu item · 6 variants |
| Nav_menu_bar | `19700:13940` | SideMenu Modern · 14 variants |
| Submenus | `19700:14012` (componentKey `0e3a739c...`) | submenuConfigs no SideMenu · 12 variants (6 módulos × Light/Dark) |
| menu side/Variant5 | `19608:11808` | Subnav items |
| Top-menu-mobile | `18738:874` | (não-portado · gap mobile) |

## Component keys mapeados (auditoria 2026-04-29)

Capturados via `search_design_system`. Use em `get_design_context` quando o Figma desktop estiver aberto com o nó selecionado.

| Componente | componentKey (prefixo) | Equivalência código |
|---|---|---|
| Buttons/Button | `061bc569...` | legacy/button |
| Buttons/Button close X | `d6be28aa...` | (variant · ausente) |
| Buttons/Button utility | `3b8504de...` | (variant · ausente) |
| Buttons/Button destructive | `7143b2c4...` | legacy/button (variants destructive-*) |
| Buttons/Button loading icon | `8fefaedd...` | legacy/button (loading prop) |
| Button group | `58bb24e4...` | legacy/button-group |
| Social button | `a64847a2...` | legacy/social-button |
| Social button groups | `a42a4f81...` | (ausente) |
| Input field | `a4ef120d...` | legacy/input |
| Textarea input field | `1bc50654...` | legacy/textarea |
| Verification code input field | `a3926a13...` | legacy/verification-code-input |
| Select | `fcee9609...` | (não-portado · dep quebrada) |
| Checkbox | `88cbdf52...` | legacy/checkbox |
| Toggle | `13d2c307...` | legacy/toggle |
| Radio group | `82544237...` | legacy/radio-group |
| Radio group item | `1439f6f4...` | legacy/radio-group |
| File upload | `2a581e8e...` | (não-portado) |
| Date picker modal | `f32f1a1f...` | (não-portado) |
| Tag | `bc2fcbbc...` | legacy/tag |
| _Tag count | `0c6a378a...` | legacy/tag (auxiliar) |
| Badge | `aada8caa...` | legacy/badge |
| Badge group | `ac4b5de8...` | legacy/badge-group |
| Mobile app store badge | `54d592d2...` | legacy/mobile-app-store-badge |
| Avatar | `d0ecd475...` | legacy/avatar |
| Avatar group | `c7edd5e6...` | (ausente) |
| Avatar label group | `7264a628...` | (ausente) |
| 3D-Avatar | `143922ca...` | (ausente) |
| Avatar profile photo | `05f035de...` | (ausente · variant) |
| _Avatar add button | `ad281d79...` | (auxiliar) |
| Notification | `49ad8f10...` | legacy/notification |
| Verified tick | `257e0d47...` | (ausente) |
| Company logo | `a771fccc...` | (ausente) |
| Card header | `bbc75414...` | legacy/card-header |
| Page header | `a0402a49...` | legacy/page-header (overlap c/ ModuleHeader) |
| Table cell | `675f92c5...` | legacy/table |
| Table cell lead action | `bb53cb89...` | legacy/table |
| Table header cell | `7c004416...` | legacy/table |
| Pie chart | `1db101a3...` | legacy/pie-chart |
| Line and bar chart | `275eaf89...` | legacy/line-and-bar-chart |
| Breadcrumbs | `1b91df18...` | legacy/breadcrumbs |
| Pagination | `e066329d...` | legacy/pagination |
| Horizontal tabs | `72dcea81...` | legacy/horizontal-tabs |
| Vertical tabs | `9080de9f...` | (não-portado) |
| Dropdown | `4bba3497...` | (não-portado) |
| Submenus | `0e3a739c...` | (embutido em SideMenu) |
| Modal | `c39971e4...` | legacy/modal |
| Smartfilter - Modal drawer | `5551ecdf...` | legacy/smart-filter |
| Slide out menu | `0872ae11...` | legacy/slide-out-menu |
| Pop-over | `ef7e5b2d...` | (não-portado) |
| Tooltip | `6760022f...` | legacy/tooltip |
| Text editor tooltip | `a8433578...` | (variant · ausente) |
| Help icon | `ae09831...` | legacy/help-icon |
| Empty state | `c119748c...` | EmptyState (main) |
| Illustration | `a6852cdf...` | legacy/illustration |
| Background pattern decorative | `f6c03ac9...` | (asset · ausente) |
| Background pattern | `2a4d33f1...` | (asset · ausente) |
| Message | `45c59c28...` | legacy/message |
| Progress bar | `65b3427e...` | legacy/progress-bar |
| Progress circle | `2e207ed2...` | legacy/progress-circle |
| Progress steps · minimal icons connected | `4a79247c...` | (variant · ausente) |
| Progress steps · icons with text | `5d92e8cf...` | (variant · ausente) |
| Progress steps · minimal icons | `11d88fdc...` | (variant · ausente) |
| Progress steps · text with line | `0f969ff8...` | (variant · ausente) |
| Progress steps · icons centered | `b5502923...` | legacy/progress-steps-icons-centered |
| Loading indicator | `b71148862...` | legacy/loading-indicator |
| Code snippet | `c09fc3ec...` | legacy/code-snippet |
| Content divider | `3d903764...` | legacy/content-divider |
| File type icon | `8e288e2d...` | (ausente) |
| Medals | `482dad31...` | (Jornada-specific · embarcado no Nutshell) |
| Emblemas-avaliação | `7cb0763d...` | (Jornada-specific) |
| Ratings badge | (item) | (ausente) |

## Como usar

1. Usar Figma MCP pra extrair tokens, medidas e comportamentos direto do arquivo.
2. Antes de criar qualquer componente, consultar o DS 4.0 (ver [../conventions/component-checklist.md](../conventions/component-checklist.md)).
3. Se divergir, ajustar o código, não o Figma.
4. Pra varrer a library: `search_design_system` com `includeLibraryKeys: ['lk-ead8efa1...3947721d']`. `get_design_context` exige seleção no Figma desktop.
5. Última auditoria de gaps código ↔ Figma: [ds4-audit-2026-04-29.md](./ds4-audit-2026-04-29.md).
