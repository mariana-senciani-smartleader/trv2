---
title: TopMenu
updated: 2026-04-18
author: allan
tags: [components, layout, header]
related: [app-shell.md, avatar-dropdown.md, ../design-system/dark-mode.md]
---

# TopMenu · header fixo

## Sizing e posicionamento

- Height: **66px** fixo
- `position: fixed`
- `z-index: 100`

## Background e borda

- Background: `--sl-topmenu-bg` (escuro em ambos os temas)
- Border bottom: `--sl-topmenu-border-bottom-width` solid `--sl-topmenu-border-bottom`
  - **Light**: 3px laranja (`#EF6820`)
  - **Dark**: 1px cor da borda do sidebar (sutil, menos marcante)

## Search input

- Placeholder: "Pergunte a SIA"
- `caret-color` suave no dark (`--sl-text-tertiary`)

## Ícones

Bell, Megaphone, HelpCircle:

- **Duo-color**: `fill: rgba(255, 255, 255, 0.12)` + stroke branco
- Tamanho 22px

## SIA button

Gradient com dark mode override:

- SVG separado em 3 camadas: estrela principal (estática) + 2 sparkles (animados)
- Sparkles piscam suavemente com twinkle staggerado (8s e 11s, opacity fade)
- Sparkle inferior deslocado 2px pra direita (assimetria orgânica)
- Cor fixa `#fafafa` (sobre fundo escuro em ambos os temas, exceção documentada)

## Avatar

- Imagem circular 32px (`/assets/avatar-default.jpg`)
- Ao clicar abre [AvatarDropdown](avatar-dropdown.md)

## Integrações no botão Avisos (megafone)

O botão Avisos serve de âncora para o [NewsPop](news-pop.md). Quando o pop está aberto:

- Botão vai pra dentro de um wrapper `.newsAnchor` (`position: relative`)
- SVG recebe classe `.iconWobble` · wobble rotate + translateX (240ms)
- Span `.pingRing` irmão do SVG dentro do botão · círculo brand expande e some (720ms)
- `.iconButton` ganhou `position: relative` e `overflow: visible` pra ancorar o ring

`aria-haspopup="dialog"` + `aria-expanded` são refletidos no botão.

## Customização futura (light mode only)

Tokens `--sl-topmenu-bg`, `--sl-topmenu-border-bottom`, `--sl-topmenu-border-bottom-width` serão configuráveis por cliente. Dark mode sempre fixo.
