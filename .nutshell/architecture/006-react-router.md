---
title: ADR 006 · React Router substitui roteamento soft
updated: 2026-07-13
author: claude
tags: [architecture, adr, navigation, routing, react-router]
related: [004-profile-navigation.md, ../conventions/routing.md, ../components/side-menu.md]
---

# ADR 006 · React Router substitui o roteamento soft

## Contexto

Antes desta decisão o Nutshell tinha **duas camadas de roteamento soft** sem URL real:

1. **Shell externo** · `NavigationContext` guardava `activeModuleId`/`activeSubNavId` em `useState`; o `ModuleRouter` em `App.tsx` fazia `switch` por id (com o hack `MODULE_IDS` pra resolver folha de submenu → módulo). Nada refletia na URL: sem deep link, sem back/forward, refresh perdia o estado.
2. **UC Studio interno** · subsistema portado do Next.js (`StudioRouter` + shim `next-navigation-shim`) que usava `window.history` + evento custom `uc-navigate` + `useSyncExternalStore`. O `NavigationProvider` fazia uma ponte frágil (`syncStudioUrl`/`isStudioPath`) só pra manter `/studio…` em sincronia com o shell.

## Decisão

**React Router (v7) é a única fonte de verdade do roteamento.** URL de verdade pra tudo, o menu dirige e reflete a navegação real, e o UC Studio compartilha o mesmo histórico.

Princípio de baixo blast radius: **a API do `useNavigation()` não mudou** (`activeModuleId`, `activeSubNavId`, `navigateTo`, `navigateToSub`). O `AppShellConnector` e o `SuperAdminShell` continuam iguais; o SideMenu do `@smartleader/ui` continua prop-driven (zero override · invariante #12). Só a implementação por trás virou React Router.

## Arquitetura

- **`src/main.tsx`** · `<BrowserRouter>` envolve toda a árvore de providers (acima do `NavigationProvider`, que usa hooks de router).
- **`src/config/navigation/routes.ts`** · registry único menu ↔ URL. `MODULE_SLUGS` (id top-level → slug), `SUB_SLUGS[parent][leaf]` (folha → slug), mapa especial do UC (`/studio…`). Helpers `pathForModule`, `pathForSub`, `resolveNavFromPath` (URL → `{activeModuleId, activeSubNavId}`). Absorveu o antigo `uc-studio-routes.ts` (removido).
- **`src/contexts/NavigationProvider.tsx`** · adaptador fino: deriva `activeModuleId`/`activeSubNavId` de `useLocation()` (derived state · sem `setState` em effect); `navigateTo`/`navigateToSub` chamam `navigate()`. Reset pra `/home` na troca de perfil. `NavigationContext.ts` ficou inalterado.
- **`src/App.tsx`** · `<Routes>` (componente `ModuleRoutes`) substitui o `switch` do `ModuleRouter`. Rotas reais explícitas (`/home`, `/team/org-chart`, `/team/recruitment`, `/training/*`, `/studio/*`, `/onboarding`, `/smartapps`, `/org-chart`) + placeholders gerados do registry (todo outro item de menu → renderiza Início mas com URL própria). Compartilhado por AppShell e SuperAdminShell.
- **UC Studio unificado** · `next-navigation-shim.ts` virou adaptador sobre `useNavigate`/`useLocation`/`useSearchParams`; `next-link-shim.tsx` navega via `useRouter()`. O `StudioRouter` mantém seu `matchStudioRoute` manual e `parseRouteParams` (rota montada como `/studio/*` splat · não precisa declarar `:id` no react-router).

## Esquema de URL

Slugs em **inglês**, termos compostos **hifenizados** (`/team/org-chart`, `/mass-evaluation`, `/express-settings`). O id interno de menu continua o mesmo (PT herdado); o registry é o tradutor id → slug. Exceção: o query interno do studio (`?tab=conteudos|pessoas`) é contrato pré-existente da hub page, mantido em PT (fora do escopo do slug).

## Consequências

- Deep link, back/forward e refresh funcionam em todos os módulos.
- Adicionar item de menu **exige** slug no registry · o guardrail `check:routes` falha cedo se esquecer.
- `MODULE_IDS`/`ModuleRouter`/`uc-studio-routes.ts`/eventos `uc-navigate` foram removidos.
- Menu segue como fonte de estrutura (ADR 004); o registry é a fonte da URL.

## Alternativas consideradas

- **Slugs derivados do id (PT)** · zero tabela, mas URLs em PT · rejeitado (padrão do time é inglês).
- **Manter o shim do UC coexistindo** · duas fontes de histórico, risco de back/forward dessincronizar · rejeitado em favor da unificação.
