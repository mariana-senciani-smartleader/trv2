---
title: CSS · tokens, module isolation, naming
updated: 2026-04-18
author: allan
tags: [conventions, css, modules, tokens]
related: [dark-mode.md, ../architecture/002-css-modules.md, ../design-system/tokens.md]
---

# CSS · tokens, module isolation, naming

## Tokens obrigatórios

- Usar CSS custom properties de `tokens.css` para TODOS os valores visuais (cores, spacing, radius, font-sizes)
- **NUNCA** hardcode cores, spacing ou font sizes em componentes
- Exceção: cores fixas sobre fundos que não mudam com tema (ex: SIA button `color: #fafafa`). Sempre comentar o motivo.

## Module isolation

- Cada módulo/componente DEVE ter seu próprio CSS Module (`[name].module.css`)
- NUNCA usar classes globais dentro de módulos
- Estilos compartilhados vão em `src/styles/` ou `src/components/shared/`
- Se um estilo é usado por 2+ módulos, mover para shared. Senão, manter local.

## Naming convention

- **CSS Module classes**: `camelCase` (ex: `.navItem`, `.menuIcon`)
- **CSS custom properties**: `--sl-{category}-{name}` (ex: `--sl-bg-primary`)
- **Prefixo `--sl-`** evita conflitos com libs externas

## Ordem de prioridade

1. Token existente em `tokens.css`
2. Classe utilitária (em `typography.css`)
3. Estilo local no CSS Module do componente

## Nunca

- Hardcode de cor, spacing, font-size ou radius
- `!important` sem justificativa documentada
- Import de CSS global dentro de CSS Module
- Classe global em componente
