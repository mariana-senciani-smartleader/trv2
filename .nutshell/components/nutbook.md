---
title: NutBook · 9 grupos canônicos
updated: 2026-04-30
author: Allan Mineiro
tags: [components, nutbook, showcase, sml-ui, design-system]
related: [../references/ds4-audit-2026-04-29.md, ../references/figma-ds-4.md]
---

# NutBook · grupos

**NutBook · A Nutshell Component System** · interface visual do component system, dev-only do `@smartleader/ui`. Vive em `sml-ui/apps/nutbook` (renomeado de `apps/showcase` em 2026-04-30). Substituiu o Storybook do `smartleader-ui` legado em 2026-04-28.

## 9 grupos (manifest em `apps/nutbook/src/manifest/index.ts`)

| order | Grupo | Tagline | Componentes |
|---|---|---|---|
| 0 | `foundations` | Tokens, escalas e regras visuais do sistema | (página dedicada · não tem entries de componente) |
| 1 | `layout` | Estrutura e composição da página | AppShell, ContentContainer, ModuleHeader, SubHeader |
| 2 | `navigation` | Menus, abas e navegação | TopMenu, SideMenu, AvatarDropdown |
| 3 | `actions` | Botões, inputs e formulários | Button, Input |
| 4 | `data-display` | Cards, tabelas, métricas | SmartAppCard, Tag, Pagination |
| 5 | `feedback` | Mensagens, estados e progresso | EmptyState, Tooltip |
| 6 | `overlays` | Modais, popovers e drawers | AccountSwitchModal, AccountTransitionOverlay, NewsPop, PreferencesModal |
| 7 | `charts` | Gráficos e visualizações | AreaChart, BarChart |
| 8 | `content` | Texto, mídia e composição | SegmentedControl |
| 9 | `specials` | Elementos exclusivos · sem reaproveitamento | (vazio · sementes em ds4-audit-2026-04-29.md seção 5.5) |
| Modal · legacy à parte | `overlays` (`tier='legacy'`) | Modal | re-avaliar em 2 sprints |

**Total atual**: 21 entries (20 Tier 1 + 1 Legacy).

## Naming · NutBook

**NutBook** (com B maiúsculo) é o nome user-facing do app · mostrado no header e title da página. Tagline: "A Nutshell Component System". Pasta `sml-ui/apps/nutbook/` e package `@smartleader/nutbook` (renomeados em 2026-04-30 de `apps/showcase` / `@smartleader/showcase`). Repo GitHub continua `sml-ui` por enquanto · rename do repo é decisão separada (e o repo exporta também `@smartleader/ui` como pacote principal).

## Convenções por entry

Cada `ComponentEntry` tem:
- `id` · slug do componente (kebab-case)
- `name` · PascalCase
- `groupId` · um dos 9 IDs acima
- `tier` · `'tier1'` (canônico) ou `'legacy'` (espelha o que ainda vive em `packages/components/src/legacy/`)
- `iconName` · ícone Lucide React do card
- `summary` · 1 linha
- `description` · texto curto
- `figmaUrl` · URL do component_set no DS 4 (preferencialmente · ajuda code-to-design)
- `examples` · array de `{ id, title, description?, render, code, fullBleed?, canvasBackground? }`
- `props` · array de `PropDoc { name, type, required?, defaultValue?, description? }`
- `related` · ids de componentes relacionados

## Quando promover legacy → tier1

Critérios alinhados com `.nutshell/conventions/sml-ui-sync.md` Fase 2:
1. API estável (props ortogonais, tipos fortes, sem `any`)
2. Dark mode validado
3. Examples cobrem as variants principais do Figma
4. Tem entry no Figma DS 4 (`figmaUrl`) · fonte de verdade visual
5. Sem dependência de hook ou util quebrado (ex: `useFloatingPanel` antigo)

## Grupo `specials` · regra

Componentes exclusivos de UM módulo · sem ambição de generalizar. Quando um Special começar a ser reusado em ≥2 módulos, promove pra um dos 8 grupos canônicos. Detalhes na descrição do arquivo `apps/nutbook/src/manifest/specials.tsx`.

Sementes identificadas (ainda em outros grupos):
- AccountTransitionOverlay (em `overlays`) · sweep brand transition
- NewsPop variants Smartleader-only (em `overlays`)
- PreferencesModal (em `overlays`) · 4 abas opt-in
- Pacote Jornada · 6 medals + 120 emojis + 52 avatares 3D + ~50 emblemas (`18521:37410` no Figma DS 4)
- Featured cards SideMenu · 13 Types específicas (Cookie preferences, Onboarding, etc)

Re-avaliar mover pra `specials` ou manter compartilhado. Decisão por componente.

## Histórico

- **2026-04-30 · Fase 1 da auditoria DS 4**: criados grupos `actions` (order 3) e `specials` (order 9). Promovidos Button/Input → actions, Tag → data-display, Tooltip → feedback. Pagination promovido (legacy → tier1 em data-display). Modal mantido legacy. `legacy/page-header` removido do barrel `@smartleader/ui` (overlap com ModuleHeader). Brand renomeado: title da página vira "NutBook", brand "NutBook · A Nutshell Component System". Pasta `apps/showcase/` → `apps/nutbook/`, package `@smartleader/showcase` → `@smartleader/nutbook`.
- **2026-04-28**: showcase substitui o Storybook do `smartleader-ui` legado.
