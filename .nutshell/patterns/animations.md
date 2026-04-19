---
title: Animation patterns
updated: 2026-04-18
author: allan
tags: [patterns, animation, transitions]
related: [modal.md, hover-popovers.md, ../components/side-menu.md]
---

# Animation patterns

## Popovers (submenus e overflow "Mais")

```css
/* Entrada */
@keyframes subMenuIn {
  from { opacity: 0; transform: translateX(-6px) scale(0.97); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
/* Saída */
@keyframes subMenuOut {
  from { opacity: 1; transform: translateX(0) scale(1); }
  to   { opacity: 0; transform: translateX(-6px) scale(0.97); }
}
```

- Entrada: 0.18s ease-out
- Saída: 0.15s ease-in
- `transform-origin: left center`
- Estado `closing` mantém popover no DOM durante animação de saída

## Modais · entrada/saída com estado `closing`

```css
/* Overlay */
@keyframes overlayIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes overlayOut { from { opacity: 1; } to { opacity: 0; } }

/* Modal spring entrance */
@keyframes modalIn {
  0%  { opacity: 0; transform: scale(0.92) translateY(16px); }
  60% { opacity: 1; transform: scale(1.015) translateY(-2px); }
  100%{ opacity: 1; transform: scale(1) translateY(0); }
}
@keyframes modalOut {
  0%  { opacity: 1; transform: scale(1) translateY(0); }
  100%{ opacity: 0; transform: scale(0.95) translateY(8px); }
}
```

- Entrada: 0.4s `cubic-bezier(0.16, 1, 0.3, 1)`. Spring feel.
- Saída: 0.25s `ease-in`
- Estado `closing` via `useState` + `setTimeout(onClose, 250ms)`
- Classe `.modalClosing` aplicada durante saída pra manter no DOM

## Transitions padrão

- Tema (dark mode): `color 0.3s ease, background-color 0.3s ease`
- Toggle switch: `0.2s ease` (background + knob transform)
- Tab hover/active: `0.15s` (color + border-color)
- Chevron rotation: `0.15s transform`

## Princípio

Animações devem comunicar estado, não decorar. Mantenha durações curtas (<400ms) e reaproveite os timings padrão acima. Pra novos patterns, documentar aqui.

Ver também [hover-popovers.md](hover-popovers.md) pra lógica de timeout ao cruzar gap entre trigger e popover.
