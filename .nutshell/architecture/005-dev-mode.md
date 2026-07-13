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
- **Collapse expansível como elemento único**: a própria `.bar` morfa · colapsada é uma pílula vazia (56×16, radius full, `.content` invisível); ao passar o mouse ou focar via teclado (`.dock:hover` / `.dock:focus-within`) ela cresce ancorada no bottom (192×48, radius 12) e revela os controles. Não há cross-fade de dois elementos · a caixa transiciona `width`/`height`/`padding`/`border-radius` e o `.content` faz fade com pequeno delay. CSS puro, sem estado JS. Largura expandida fixa (~192px) · atualizar se o conjunto de controles mudar. Acesso por teclado: os botões dentro de `.content` permanecem focáveis (focus-within revela a barra)
- Controles (ícone-only, tooltip custom): Trocar perfil · Smart Boarding · Component System (NutBook) · alternar tema
- Some quando modal está aberta (`opacity: 0, pointer-events: none` via `.barHidden` no `.dock`)

## Consequências

- Designer tem um ambiente claramente sinalizado pra simular o produto
- Zero risco de vazar visual verde pra produção (tokens e componentes só existem atrás do `import.meta.env.DEV`)
- Base pra evolução: adicionar Whiteboard features (anotações, rascunhos, links pra Figma) sem afetar UX cliente
