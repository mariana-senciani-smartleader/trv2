---
title: ADR 004 · Navegação por perfil
updated: 2026-04-18
author: allan
tags: [architecture, adr, navigation, profiles]
related: [005-dev-mode.md, ../components/side-menu.md]
---

# ADR 004 · Navegação por perfil

## Decisão

Nav items declarados em arquivos independentes por perfil, consumidos via hook centralizado. Evita condicionais espalhadas no SideMenu.

## Arquitetura

- `src/config/navigation/{admin,leader,collaborator}.tsx` · arquivos independentes por perfil
- `getNavItemsForProfile(profile)` · mapa central em `src/config/navigation/index.ts`
- `useNavigationItems()` hook · lê `ProfileContext` → retorna `{ mainNavItems, footerNavItems }`
- SideMenuClassic e SideMenuModern consomem via hook, não importam direto

## Folha de submenu → módulo (via React Router)

> **Atualizado (ADR 006):** a resolução folha → módulo **não usa mais** `MODULE_IDS`/`ModuleRouter` (removidos). Agora é React Router. Ver [ADR 006](006-react-router.md) e [conventions/routing.md](../conventions/routing.md).

Um item de submenu que é um módulo (ex. `equipe > hierarquia` para admin/líder) dispara `onSubMenuSelect(paiId, folhaId)` no SideMenu → `navigateToSub(paiId, folhaId)`, que navega pro path do registry (`/team/org-chart`). O `<Routes>` em `App.tsx` (`ModuleRoutes`) casa o path com o módulo (segmentos estáticos vencem os dinâmicos no ranking do React Router, então `team/org-chart` → Hierarquia tem precedência sobre o placeholder `team/:sub`). O `activeModuleId` (que marca o item ativo no menu) é **derivado da URL** via `resolveNavFromPath`. **Ao adicionar um módulo acessível por folha de submenu**, registre o slug em `SUB_SLUGS` e a `<Route>` em `ModuleRoutes` · o guardrail `check:routes` falha se esquecer o slug.

## Regras de visibilidade

- **Smartapps** aparece apenas pra Admin (`footerNavItems` vazio para Líder e Colaborador)
- **CRITICAL**: SideMenu DEVE verificar `footerNavItems.length > 0` antes de renderizar footer. Array vazio causa crash em acessos `[0]`.

## Perfis atuais

| Perfil | Módulos | Smartapps |
|--------|---------|-----------|
| Admin | 10 (todos) + Smartapps | Sim |
| Líder | 9 (Início, Jornada, Marketplace, Equipe, Metas, Feedback, Desempenho, Treinamento, Pesquisas) | Não |
| Colaborador | 4 (Início, Metas, Feedback, Treinamento) | Não |

## Contexto

Inicialmente tudo era uma lista única no SideMenu. Ao adicionar dev mode com troca de perfil (ver [005-dev-mode.md](005-dev-mode.md)), ficou claro que nav depende de perfil ativo. Separar em arquivos por perfil deixa cada um explícito e fácil de editar sem risco de quebrar os outros.

## Consequências

- Adicionar um módulo novo a um perfil é 1 linha de edição
- Designers podem entender a estrutura sem ler código condicional
- Hook garante que ambos os SideMenu (Classic/Modern) consomem a mesma fonte
