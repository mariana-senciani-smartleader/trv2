---
title: Hover popovers · timeout pattern
updated: 2026-04-18
author: allan
tags: [patterns, popover, hover, interaction]
related: [../components/side-menu.md, animations.md]
---

# Hover popovers · timeout pattern

Padrão usado em submenus do SideMenu e overflow "Mais". Permite cruzar o gap entre trigger e popover sem piscar.

## Lógica

- `onMouseEnter` no trigger → show popover (clear any hide timeout)
- `onMouseLeave` no trigger → `setTimeout(hide, 150ms)`
- Popover `onMouseEnter` → clear timeout (cancela o hide)
- Popover `onMouseLeave` → `setTimeout(hide, 150ms)`

## Por que 150ms

Suficiente pro mouse cruzar o gap entre trigger e popover. Curto o bastante pra não parecer preso.

## Estrutura mínima

```tsx
const hideTimerRef = useRef<number | null>(null);

const show = () => {
  if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
  setOpen(true);
};

const scheduleHide = () => {
  hideTimerRef.current = window.setTimeout(() => setOpen(false), 150);
};

// No trigger e no popover:
onMouseEnter={show}
onMouseLeave={scheduleHide}
```

## Estado `closing` para animação de saída

Pra não cortar animação ao esconder, combinar com o pattern de `closing` documentado em [animations.md](animations.md).
