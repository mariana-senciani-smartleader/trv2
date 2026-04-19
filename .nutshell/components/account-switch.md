---
title: AccountSwitch · modal + transition overlay
updated: 2026-04-18
author: allan
tags: [components, modal, accounts, overlay]
related: [../architecture/003-multi-account.md, ../patterns/modal.md]
---

# AccountSwitch · modal + transition overlay

Dois componentes trabalhando juntos pra trocar de conta sem reload:

- `AccountSwitchModal.tsx` · a modal de seleção
- `AccountTransitionOverlay.tsx` · a transição visual full-screen

Ver também [../architecture/003-multi-account.md](../architecture/003-multi-account.md) pra o contexto arquitetural.

## AccountSwitchModal (480px)

### Estrutura

- Header fixo → body scrollável → footer fixo (admin only)
- **Footer fixo**: "Adicionar conta" sempre visível no bottom, `border-top` + `box-shadow`

### Cards de conta

- **Conta ativa**: card destacado (`brand-50` bg), não clicável
- **Outras contas**: cards clicáveis com hover, trash on hover
- **Remover**: confirmação inline no card (flex-wrap + full-width)

### Add flow

Step "Mesma empresa" / "Outra empresa" com back navigation.

## AccountTransitionOverlay

### Comportamento

- **Sem `window.location.reload()`**: tudo via React state (zero flash)
- Overlay full-screen `z-index: 9999`
- Fundo navy `#101828` (cor da marca)

### Elementos visuais

- Esquilo SVG (`smartleader-squirrel.svg`) em círculo 100px com efeito grayscale → cor
- Sweep bar gradiente laranja `#ef6820 → #f79009 → #fec84b`
- Pulse rings laranja ao redor do esquilo
- Avatar do user 52px sobreposto ao esquilo
- Wordmark SVG abaixo
- Texto "Carregando seu ambiente" + progress shimmer

### Timing

- Entrada: 400ms delay → `onReady` → switch context → hold 1s → exit fade 500ms
- `prefers-reduced-motion`: crossfade simples sem spatial motion

## CRITICAL · Callbacks estáveis

Ver [../architecture/003-multi-account.md](../architecture/003-multi-account.md) pra as regras detalhadas de `useCallback` com `[]` deps + refs mutáveis.
