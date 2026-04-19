---
title: ADR 001 · Stack técnica
updated: 2026-04-18
author: allan
tags: [architecture, adr, stack]
related: [002-css-modules.md, ../design-system/tokens.md]
---

# ADR 001 · Stack técnica

## Decisão

Frontend Smartleader sendo migrado de Vue.js 2 para stack moderna:

- **React 19** + **TypeScript 6**
- **Vite 8** como build tool
- **CSS Modules** para estilos scoped (sem Tailwind, usamos design tokens próprios)
- **CSS Custom Properties** para theming (light/dark via `[data-theme]`)
- **Lucide React** para ícones genéricos + SVGs custom para ícones do SideMenu (duo-color)
- **Inter** font (Google Fonts)

## Contexto

A iniciativa Nutshell nasce pra consolidar uma base production-ready onde designers e devs constroem telas direto do Figma. O shell (TopMenu, SideMenu, SubHeader, ContentContainer) é a fundação para todos os módulos.

## Prioridades

- Build **rápido** (alvo <500ms), monitorar conforme o projeto cresce
- Tipagem **estrita**: zero `any`, zero `@ts-ignore`
- Isolamento de estilo por CSS Modules pra evitar conflitos e bloat
- Tokens como fonte de verdade visual (ver [tokens](../design-system/tokens.md))

## Alternativas consideradas

- **Tailwind**: rejeitado a favor de tokens CSS próprios, alinhados com o DS 4.0 do Figma
- **Vue 3**: migração de paradigma aproveita a janela pra modernizar (React + ecossistema mais rico pra DS)
- **Next.js**: overkill pra SPA de produto; Vite entrega dev-server rápido sem SSR agora

Ver também [002-css-modules.md](002-css-modules.md) pra detalhamento da escolha de CSS Modules.
