---
title: Responsive · patterns fluidos sem media queries
updated: 2026-04-18
author: allan
tags: [design-system, responsive, layout]
related: [../components/side-menu.md, ../components/app-shell.md]
---

# Responsive · clamp + vh, layout fluido

## SideMenu · clamp() com viewport height

```css
/* Gaps comprimem de 16px para 2px conforme viewport diminui */
gap: clamp(2px, 1.5vh, 16px);
/* Padding vertical comprime de 16px para 4px */
padding: clamp(4px, 2vh, 16px) var(--sl-spacing-md);
/* Ícones comprimem de 24px para 18px */
width: clamp(18px, 3vh, 24px);
```

- Sem media queries. Transição contínua e suave.
- `overflow-y: auto` como safety net em viewports extremos (<650px)

## Content layout · fluido

- `.content` padding: 32px garante respiro em todos os lados
- Sem `min-width`. Tela encolhe naturalmente com a viewport.
- Filhos com `max-width: 1440px; margin: 0 auto` centralizam quando há espaço

## Princípios

1. Preferir `clamp()` a media queries quando o componente suporta redimensionamento fluido.
2. Usar `vh` pra dimensões que dependem da altura da viewport (sidebar, overlays full-screen).
3. Layout do content é fluido: `max-width` + `margin: 0 auto`, sem `min-width` fixo.
4. Quando media queries forem necessárias (ex: quebra mobile), documentar no próprio componente com comentário explicando o breakpoint escolhido.
