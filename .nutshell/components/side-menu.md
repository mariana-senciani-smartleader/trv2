---
title: SideMenu · Classic e Modern
updated: 2026-04-24
author: Allan Mineiro
tags: [components, layout, navigation, sidebar]
related: [../architecture/004-profile-navigation.md, ../patterns/hover-popovers.md, ../patterns/animations.md, ../design-system/responsive.md]
---

# SideMenu

Dispatcher (`SideMenu.tsx`) escolhe entre `SideMenuClassic` (hover-popover) e `SideMenuModern` (accordion expandida) via `SidebarVariantContext`.

## Sizing

- Width · **Classic: 95px** fixo · **Modern expandido: 230px** · **Modern colapsado: 68px**
- Controlado pela CSS var `--sl-sidebar-width` set pelo `SidebarVariantContext`
- `position: fixed`
- `z-index: 90`
- Transition · `width 0.24s cubic-bezier(0.16, 1, 0.3, 1)` (sidebar) + mesma curva no `AppShell .main { margin-left }` pra conteúdo acompanhar sem salto.

## Collapse (Modern apenas)

- **Estado** · `isCollapsed: boolean` no `SidebarVariantContext`, persistido em `localStorage.sl-sidebar-collapsed`, default `false`.
- **Toggle** · botão circular **flutuante** na borda direita do sidebar (half-overlapping o divisor com a área de conteúdo). `position: fixed` ancorado em `left: calc(var(--sl-sidebar-width) - 11px)` · acompanha o collapse sem salto via transição no próprio `left`. Ícone `PanelLeftClose` (quando expandido) / `PanelLeftOpen` (quando colapsado) do `lucide-react`, 14px. Padrão visual Notion / Linear / Confluence. **Não reserva espaço no layout do sidebar** · nav items (Início no topo) ficam na posição original.
- **Classic** · ignora a flag (largura 95px é fixa · já é compacto por design).
- **Collapsed behavior** · labels, chevrons e accordion inline escondidos via `[data-collapsed="true"]`. SupportCard vira só o botão de LifeBuoy. SmartApps footer vira ícone-only.
- **Submenus em collapsed** · hover no item com submenu abre **popover lateral** à direita (portaled em `document.body`, fixed positioning via `getBoundingClientRect`). Timeout 140ms pra cruzar gap entre item e popover. Animação `collapsedPopoverIn 0.18s cubic-bezier(0.16, 1, 0.3, 1)` (fade + slide-left + scale).
- **Clique em collapsed** · item com submenu não expande nada (popover cobre no hover) · item simples navega normalmente.
- **Acessibilidade** · toggle tem `aria-expanded={!isCollapsed}` + `aria-label` dinâmico. Items em collapsed recebem `aria-label` e `title` com o label pra screen readers + tooltip nativo.

## Items

- 10 módulos no nav principal + Smartapps no footer
- Ícones: SVGs custom duo-color (opacity 0.12 fill + stroke/path principal)
- Nav items vêm de `useNavigationItems()` filtrados pelo perfil ativo (ver [../architecture/004-profile-navigation.md](../architecture/004-profile-navigation.md))

## Cores · light mode

- Ativo: azul (`--sl-brand-700`)
- Smartapps: laranja (`--sl-orange-500`)

## Cores · dark mode

- Ativo: branco (`--sl-color-white`) + bold
- Inativo: `--sl-gray-500` (#6b7078)
- Smartapps: cobre (`#c4886a`)

## Responsivo

Usa `clamp()` com `vh` para gaps, paddings e icon sizes. Ver [../design-system/responsive.md](../design-system/responsive.md).

## Overflow "Mais"

- ResizeObserver calcula quantos itens cabem
- Exibe grid icon + popover com os excedentes

## Submenus

- Hover abre popover à direita (5px da borda do sidebar)
- Suporta itens simples, grupos expansíveis (chevron), badges "novo"
- Timeout 150ms para cruzar gap entre botão e popover (ver [../patterns/hover-popovers.md](../patterns/hover-popovers.md))
- Animação entrada: `subMenuIn 0.18s ease-out` (fade + slide-left + scale)
- Animação saída: `subMenuOut 0.15s ease-in`
- Posição: centralizado verticalmente em relação ao ícone do módulo

## Footer

- Item Smartapps sempre visível no bottom
- Mínimo 25px de gap acima
- **CRITICAL**: verificar `footerNavItems.length > 0` antes de renderizar. Array vazio (perfis sem Smartapps) causa crash em acessos `[0]`.

## Navigation items e submenus atuais

| Módulo       | Submenus                                                            |
|-------------|---------------------------------------------------------------------|
| Inicio      | -                                                                   |
| Jornada     | Ciclos, Configurar Moeda                                           |
| Marketplace | -                                                                   |
| Equipe      | Colaboradores, Matrizes, Hierarquia, Turnover, Recrutamento (novo), Reuniões (novo) |
| Metas       | Metas (Lista, Ciclos, Pendências), OKRs                            |
| Feedback    | Resultados (Overview, Engajamento, Relatórios), Feedbacks (Oferecidos, Solicitados, Da empresa) |
| Desempenho  | Formulários, Avaliações, Avaliação em Massa (novo), Avaliações Expressas (Dashboard, Avaliações, Pendentes, Automatizadas, Configurações), PDI |
| Treinamento | Resultados (Overview, Relatórios), Turmas, Conteúdos (Conteúdos, Validações), Trilhas, Avaliações (Reação, Eficácia), Facilitador (novo) |
| Sucessão    | -                                                                   |
| Pesquisas   | -                                                                   |
| **Smartapps** (footer) | -                                                         |
