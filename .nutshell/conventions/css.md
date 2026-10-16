---
title: CSS · tokens, module isolation, naming
updated: 2026-09-09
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

## Gotchas

### Margem negativa dentro de container com `overflow`

O padrão clássico de aba underline (`border-bottom: 2px` na aba +
`margin-bottom: -1px` pra cobrir a linha da barra) **quebra** se o pai tiver
`overflow-x: auto`. Motivo: quando um eixo é `auto` e o outro é `visible`, o CSS
computa o `visible` como `auto` · o pai vira scroll container e corta o pixel que
a margem negativa jogou pra fora. O traço fica com ~0,6px e some na tela.

Vale pra qualquer caso de "puxar o filho 1px pra fora", não só abas.

Saída: desenhar o traço **dentro** da caixa do filho, com
`box-shadow: inset 0 -2px 0 <cor>`, e pôr a hairline da barra num
pseudo-elemento absoluto, com o filho num `z-index` acima pra sobrepor.
Implementado em `src/modules/shared/profile/components/ProfileTabs.module.css`.

### Sobreposição some quando o vizinho é `position: relative`

Elemento posicionado (mesmo com `z-index: auto`) pinta **depois** de todo
conteúdo não posicionado do mesmo stacking context. Então um avatar que sobe por
cima de uma capa via `margin-top` negativo fica **escondido atrás da capa** se a
capa for `position: relative` · e ela costuma ser, pra ancorar algum overlay.

O traiçoeiro é que a geometria continua certa: `getBoundingClientRect()` mostra a
sobreposição acontecendo, o DevTools mostra a caixa no lugar, e mesmo assim a
tela não mostra nada. Confirmar com `document.elementFromPoint()` na região
sobreposta · se voltar o elemento de baixo, é ordem de pintura.

Saída: dar `position: relative; z-index: 1` a quem precisa ficar por cima.
Implementado em `src/modules/shared/profile/components/ProfileHero.module.css`
(`.avatar` sobre `.cover`).
