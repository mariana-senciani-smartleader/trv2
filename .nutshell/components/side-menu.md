---
title: SideMenu · Classic e Modern
updated: 2026-04-18
author: allan
tags: [components, layout, navigation, sidebar]
related: [../architecture/004-profile-navigation.md, ../patterns/hover-popovers.md, ../patterns/animations.md, ../design-system/responsive.md]
---

# SideMenu

Dispatcher (`SideMenu.tsx`) escolhe entre `SideMenuClassic` (hover-popover) e `SideMenuModern` (accordion expandida) via `SidebarVariantContext`.

## Sizing

- Width: **95px** fixo
- `position: fixed`
- `z-index: 90`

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
