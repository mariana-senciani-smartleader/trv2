---
title: Modal pattern
updated: 2026-04-18
author: allan
tags: [patterns, modal, ui]
related: [animations.md, ../components/avatar-dropdown.md, ../modules/smart-connector.md]
---

# Modal pattern

Dois padrões principais: o completo (referência `PreferencesModal`) e o variante simples (referência `CalendarSyncModal`).

## Padrão completo · referência: PreferencesModal

Reutilizável para modais com sidebar nav e múltiplas tabs.

### Sizing responsivo

- `height: min(80vh, 720px)`, `min-height: 400px`
- Adapta ao viewport mas nunca ultrapassa 720px em telas grandes
- Safety net de 400px pra telas pequenas
- Altura fixa evita que a modal pule de tamanho ao trocar conteúdo interno

### Overlay e container

- Overlay: `position: fixed`, `inset: 0`, `z-index: 300`, `rgba(10, 13, 18, 0.4)`
- Container: `bg-primary`, `border-radius: radius-2xl (16px)`, shadow padrão

### Estrutura

Header (icon + title + subtitle + close) → body (sidebar nav + content scrollável) → footer (cancel + save)

- **Body**: `flex: 1`, `min-height: 360px`, `position: relative`. Garante área de conteúdo estável.
- **Content area**: `overflow-y: auto`. Faz scroll quando conteúdo excede.

### Scroll fade indicator

Gradiente na base da content area que indica conteúdo abaixo:

- Div `.scrollFade` como irmão do `.content` dentro do `.body`, posição absoluta `bottom: 0`
- `background: linear-gradient(to bottom, transparent, var(--sl-bg-primary))`
- `height: 48px`
- `pointer-events: none`. Não bloqueia interação com conteúdo.
- Controlado via `useRef` + `onScroll`. Visível quando `scrollTop + clientHeight < scrollHeight`.
- Recalcula ao trocar de tab via `useEffect` + `requestAnimationFrame`
- Transição suave `opacity 0.2s ease`

### Fechar

- Click no overlay
- Botão X
- Tecla Escape

### Props e controle

- Props: `open: boolean` + `onClose: () => void`. Controlado pelo pai.
- Animação de saída: estado `closing` com `setTimeout` pra manter no DOM durante a animação

Ver [animations.md](animations.md) pras keyframes e timings.

## CRITICAL · Radio buttons em contexto posicional

- `.themeCardRadio` usa `position: absolute`. Projetado pra ficar sobre o preview dos theme cards (que tem `position: relative`).
- **NUNCA reutilizar `.themeCardRadio` em contextos flex/inline.** O `position: absolute` faz o elemento sair do fluxo.
- Para radio indicators em layouts flex (ex: font cards, listas), criar classe própria **sem** `position: absolute`.
- Manter mesmas dimensões (20x20px), border-radius, cores e dot pattern.

## Variante simples · referência: CalendarSyncModal

Para modais menores sem sidebar nav.

- **Width**: 480px, `max-width: calc(100vw - 48px)`
- **Estrutura**: hero (ilustração) → body (título + conteúdo) → footer
- **Animação de entrada**: spring feel. `scale(0.92) translateY(16px)` → overshoot `scale(1.015)` → settle (0.4s cubic-bezier)
- **Animação de saída**: `scale(0.95) translateY(8px)` com fade (0.25s)
- **Elementos staggered**: itens internos com `animation-delay` escalonado (0.15s, 0.25s, 0.35s)
