---
title: Routing · React Router + registry menu ↔ URL
updated: 2026-10-27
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

## Como navegar no código

- Use o hook `useNavigation()` (`navigateTo(moduleId)` / `navigateToSub(parentId, leafId)`) · ele resolve o path pelo registry. **Não** monte paths na mão.
- Precisa de link declarativo? Use `Link`/`Navigate` do `react-router`.
- `activeModuleId`/`activeSubNavId` são **derivados da URL** · read-only, não dá pra setar direto.

## Abas DENTRO de um módulo

Aba de módulo (as do `ModuleHeader`) também vive na URL · é o **terceiro**
segmento: `/goals/okrs/overview`, `/goals/okrs/settings`. Guardar aba em
`useState` é a mesma regressão que guardar rota: o link pra uma aba não existe,
o voltar do navegador pula o módulo inteiro e um F5 devolve a pessoa pra
primeira aba.

Como fazer (modelo: `modules/shared/okrs`):

1. A rota do módulo vira splat em `src/App.tsx`: `path="/goals/okrs/*"`. Com três
   segmentos nenhum placeholder `/${slug}/:sub` casa, e com o splat vazio o
   segmento estático ainda vence o dinâmico · `/goals/okrs` continua resolvendo.
2. A aba sai de `useParams()['*']`, e os valores do union de abas **são** os
   slugs · inglês, uma palavra.
3. O caminho base vem do registry (`pathForSub(parentId, leafId)`), nunca escrito
   à mão. A aba é concatenada; ela **não** entra no `routes.ts`, que mapeia item
   de menu · e aba não é item de menu. O `resolveNavFromPath` lê só os dois
   primeiros segmentos, então o destaque do menu não muda com a aba.
4. URL sem aba, com aba desconhecida ou com aba que o perfil não tem → `<Navigate
   replace>` pra aba default. Renderizar a default numa URL que diz outra coisa
   faz o endereço mentir, e o F5 seguinte leva a lugar nenhum.
5. "De onde eu vim" (ex. o Voltar do rodapé de Configurações) viaja no `state` da
   navegação, não em `useState` · assim pertence à entrada de histórico que levou
   até lá, e quem chega por deep link cai no fallback.

## Proibido (regressão pro soft routing)

- ❌ Guardar rota **ou aba de módulo** em `useState`/context próprio.
- ❌ `window.history.pushState`/`replaceState` direto ou eventos custom de navegação (`uc-navigate` e cia. foram removidos).
- ❌ Montar URL hardcoded fora do registry.

## UC Studio

O studio consome `next/navigation` via shim (`.../universidade/lib/next-navigation-shim.ts`), que hoje é um adaptador fino sobre o React Router. Rota montada como `/studio/*` (splat); o `StudioRouter` casa a rota internamente. O `?tab=conteudos|pessoas` é contrato interno da hub page · mantido em PT de propósito.
