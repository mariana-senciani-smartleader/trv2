---
title: ADR 005 · Dev Mode · Nutshell Whiteboard Creation
updated: 2026-04-18
author: allan
tags: [architecture, adr, devmode]
related: [004-profile-navigation.md]
---

# ADR 005 · Dev Mode · Nutshell Whiteboard Creation

## Decisão

Dev mode é um modo exclusivo do `npm run dev`, com identidade visual própria (dev-green) e onboarding em 2 steps. Permite o designer/dev escolher perfil de simulação (admin/leader/collaborator) sem afetar produção.

## Detecção

- `import.meta.env.DEV` (Vite) é `true` quando roda `npm run dev`
- `DevModeContext` gerencia welcome modal via `sessionStorage` (1x por sessão de aba)

## Identidade visual · dev-green (#0dbc79)

- Tokens `--sl-dev-*` em `tokens.css`: paleta verde terminal (VS Code/Figma Dev Mode)
- Surfaces sempre dark (`#0c0c0f` → `#26263a`), independente do tema do usuário
- Profile gradients: Admin amber, Leader indigo, Collaborator cyan
- **Verde é EXCLUSIVO do dev mode.** Nunca usar em elementos voltados ao cliente.

## WhiteboardWelcomeModal (2 steps)

- Step 1 · Welcome: ícone Sparkles + "Bem-vindo ao **Whiteboard**" + "Iniciar sessão"
- Step 2 · Profile select: hero dot-grid + 3 profile cards staggered
- Ao selecionar perfil: seta `ProfileContext` + dismissa welcome

## DevFloatingBar

- Pill glassmorphism fixo no bottom-center, z-index 400
- Status dot verde pulsante + "WHITEBOARD CREATION" + perfil atual + "Trocar"
- Some quando modal está aberta (`opacity: 0, pointer-events: none`)

## Consequências

- Designer tem um ambiente claramente sinalizado pra simular o produto
- Zero risco de vazar visual verde pra produção (tokens e componentes só existem atrás do `import.meta.env.DEV`)
- Base pra evolução: adicionar Whiteboard features (anotações, rascunhos, links pra Figma) sem afetar UX cliente
