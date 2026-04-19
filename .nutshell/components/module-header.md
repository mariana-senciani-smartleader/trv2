---
title: ModuleHeader · shared
updated: 2026-04-18
author: allan
tags: [components, shared, header, module]
related: [app-shell.md, content-container.md]
---

# ModuleHeader · shared

Componente em `src/components/shared/ModuleHeader/`. Usado como cabeçalho de cada módulo (hero + tabs).

## Hero

- Full-width white background
- Negative margins para escapar o padding do `.content`
- `heroContent`: `max-width: 1440px`, centralizado

## Title e subtitle

- **Title**: `display-sm` (30px) semibold + badges opcionais
- **Subtitle**: `text-md` medium, cor `text-quaternary`

## Tabs card

- `max-width: 1440px`
- `margin-top` negativo (overlap com hero)
- **Inner bar**: `bg-secondary`, rounded-lg, button-style tabs
- **Tab ativo**: white bg + shadow-sm
