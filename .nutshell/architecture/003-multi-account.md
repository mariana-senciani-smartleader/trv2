---
title: ADR 003 · Multi-account switching
updated: 2026-04-18
author: allan
tags: [architecture, adr, accounts]
related: [../components/account-switch.md, 004-profile-navigation.md]
---

# ADR 003 · Multi-account switching

## Decisão

Troca de contas via **React context**, zero reload. Transição visual full-screen com branding Smartleader.

## Contas vinculadas (LinkedAccountsContext)

- `LinkedAccount` = `{ id, name, email, avatarUrl, company, role }`
- Mock atual: 3 contas (Admin Smartleader, Líder Smartleader, Admin Acme Corp)
- `switchAccount(id)` troca instantânea via context (sem reload)
- `addAccount` / `removeAccount` gerenciam a lista
- `isAdmin` derivado da conta ativa, controla visibilidade do "Adicionar conta"
- Persiste no `localStorage` (`sl-linked-accounts`, `sl-active-account`)

## AccountSwitchModal (480px)

- Estrutura: header fixo · body scrollável · footer fixo (admin only)
- Footer fixo: "Adicionar conta" sempre visível no bottom, `border-top` + `box-shadow`
- Conta ativa: card destacado (`brand-50` bg), não clicável
- Outras contas: cards clicáveis com hover, trash on hover
- Remover: confirmação inline no card (flex-wrap + full-width)
- Add flow: step "Mesma empresa" / "Outra empresa" com back navigation

Ver spec completa em [../components/account-switch.md](../components/account-switch.md).

## Transição de conta (AccountTransitionOverlay)

- **Sem `window.location.reload()`**: tudo via React state (zero flash)
- Overlay full-screen z-index 9999, fundo navy `#101828` (cor da marca)
- Esquilo SVG (`smartleader-squirrel.svg`) em círculo 100px com efeito grayscale → cor
- Sweep bar gradiente laranja `#ef6820 → #f79009 → #fec84b`
- Pulse rings laranja ao redor do esquilo
- Avatar do user 52px sobreposto ao esquilo
- Wordmark SVG abaixo, "Carregando seu ambiente", progress shimmer
- Entrada: 400ms delay → `onReady` → switch context → hold 1s → exit fade 500ms
- `prefers-reduced-motion`: crossfade simples sem spatial motion

## CRITICAL · Callbacks estáveis em overlays com reload/transition

- `useCallback` com `[]` deps + refs para valores mutáveis
- Nunca colocar `switchAccount` ou funções de context nas deps de `useCallback` (são instáveis)
- Usar `useRef` para armazenar callbacks e targets: `onReadyRef.current = onReady`
- SessionStorage/payload: ler no module scope (fora do componente) pra evitar StrictMode double-mount

## Consequências

- UX de troca de conta fluida, sem reload
- Trade-off: exige disciplina em callbacks estáveis pra não disparar transições em loop
- Padrão replicável pra qualquer outro overlay que interage com context mutável
