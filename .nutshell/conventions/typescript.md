---
title: TypeScript · strict
updated: 2026-04-18
author: allan
tags: [conventions, typescript]
related: [component-checklist.md]
---

# TypeScript · strict

## Regras gerais

1. Interfaces para props de componentes. Sempre exportar se forem reutilizáveis.
2. Enums: preferir `type` unions (`type Variant = 'primary' | 'secondary'`) em vez de `enum`.
3. Arrays de dados estáticos (nav items, menu items): tipar com `as const` ou interface explícita.
4. Event handlers: tipar o evento (`React.MouseEvent`, `React.ChangeEvent<HTMLInputElement>`).
5. Refs: sempre tipar o elemento (`useRef<HTMLDivElement>(null)`).
6. **Nunca usar assertion `as` para silenciar erros.** Resolver a tipagem correta.

## Proibições absolutas

1. **Nunca usar `any`.** Tipar tudo explicitamente. Se necessário, usar `unknown` e fazer type narrowing.
2. **Nunca usar `@ts-ignore` ou `@ts-expect-error`.** Resolver o erro real.

## Code quality geral

1. Components usam TypeScript com interfaces de props explícitas.
2. Preferir function declarations com typed props em vez de `React.FC`.
3. Cada component file exporta um único default component.
4. `npm run lint` deve passar sem erros. Corrigir warnings antes de commitar.
5. Evitar `console.log` em código commitado. Usar apenas durante debug.
6. Props opcionais devem ter valores default quando fizer sentido semântico.
7. Evitar prop drilling excessivo. Se 3+ níveis, considerar Context.
8. Nomes de variáveis e funções em inglês. Textos de UI (labels, placeholders) em português.
9. Icons do SideMenu: SVGs custom duo-color. Icons genéricos: Lucide React.
