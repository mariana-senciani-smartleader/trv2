---
title: Routing · React Router + registry menu ↔ URL
updated: 2026-09-09
author: claude
tags: [conventions, routing, react-router, navigation]
related: [../architecture/006-react-router.md, ../architecture/004-profile-navigation.md]
---

# Routing · convenção

React Router (v7) é a única fonte de verdade do roteamento (ver [ADR 006](../architecture/006-react-router.md)). Regras operacionais pra mexer em navegação.

## Fonte única: o registry

`src/config/navigation/routes.ts` mapeia todo id de menu → slug de URL:

- `MODULE_SLUGS` · id de módulo top-level → slug (`inicio: 'home'`, `equipe: 'team'`, …)
- `SUB_SLUGS[parentId][leafId]` · folha de submenu → slug (vira `/${moduleSlug}/${leafSlug}`)
- UC é especial · folhas `uc-*` apontam pras rotas reais do studio (`/studio…`)

Slugs em **inglês**, termos compostos com **hífen** (`org-chart`, `mass-evaluation`, `express-settings`). Único dentro do mesmo parent (o reverse lookup é escopado por parent).

## Como adicionar um item de menu navegável

1. Adiciona o item no nav config do perfil (`src/config/navigation/{admin,leader,collaborator,superadmin}.tsx`) · ver [ADR 004](../architecture/004-profile-navigation.md).
2. Registra o slug no `routes.ts` (`MODULE_SLUGS` se top-level, `SUB_SLUGS[parent]` se folha).
3. Se o item tem módulo dedicado, adiciona a `<Route>` em `ModuleRoutes` (`src/App.tsx`). Sem módulo próprio → nada a fazer, o placeholder gerado renderiza o Início com URL própria.

O guardrail `npm run check:routes` (roda em `predev`/`prebuild` e no pre-commit) **falha** se um id selecionável não tiver slug · impede o item "que não faz nada".

## Módulo fora do rail (nav própria)

Módulo que **não** tem ícone no rail não pode usar o submenu do shell: o
`SideMenu` do `@smartleader/ui` só renderiza submenu de item que está em
`mainNavItems`/`footerNavItems`. Nesse caso o menu do módulo é componente do
próprio módulo, mas as regras acima continuam valendo integralmente:

1. Registra os slugs no `routes.ts` do mesmo jeito (`MODULE_SLUGS` + `SUB_SLUGS[parent]`).
   Entrada no registry sem item de nav correspondente **não** falha o `check:routes`
   (ele valida nav config → registry, não o contrário).
2. Adiciona o slug top-level a `REAL_ROOTS` (`src/App.tsx`) **e** declara a
   `<Route>` (splat, se o módulo tem rotas internas). Sem entrar em `REAL_ROOTS`,
   o `/${slug}/:sub` gerado em `PLACEHOLDER_PATHS` vence o splat no ranking do
   React Router e o módulo nunca renderiza.
3. O menu do módulo lê o item ativo de `activeSubNavId` e navega com
   `navigateToSub(moduleId, leafId)`. Estado local só pra coisa visual
   (grupo aberto/fechado).

Referência: [módulo Setup](../modules/setup.md).

## Como navegar no código

- Use o hook `useNavigation()` (`navigateTo(moduleId)` / `navigateToSub(parentId, leafId)`) · ele resolve o path pelo registry. **Não** monte paths na mão.
- Precisa de link declarativo? Use `Link`/`Navigate` do `react-router`.
- `activeModuleId`/`activeSubNavId` são **derivados da URL** · read-only, não dá pra setar direto.

## Proibido (regressão pro soft routing)

- ❌ Guardar rota em `useState`/context próprio.
- ❌ `window.history.pushState`/`replaceState` direto ou eventos custom de navegação (`uc-navigate` e cia. foram removidos).
- ❌ Montar URL hardcoded fora do registry.

## UC Studio

O studio consome `next/navigation` via shim (`.../universidade/lib/next-navigation-shim.ts`), que hoje é um adaptador fino sobre o React Router. Rota montada como `/studio/*` (splat); o `StudioRouter` casa a rota internamente. O `?tab=conteudos|pessoas` é contrato interno da hub page · mantido em PT de propósito.
