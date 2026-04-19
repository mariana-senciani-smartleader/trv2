---
title: Dark mode · arquitetura e filosofia
updated: 2026-04-18
author: allan
tags: [design-system, dark-mode, theming]
related: [tokens.md, ../conventions/dark-mode.md]
---

# Dark mode · arquitetura

## Como funciona

1. `ThemeContext` gerencia `ThemePreference = 'light' | 'dark' | 'system'`
2. `'system'` escuta `window.matchMedia('(prefers-color-scheme: dark)')` e reage em tempo real
3. O provider seta `data-theme` attribute no `<html>` element com o tema resolvido
4. Persiste no `localStorage` key `'sl-theme'` (aceita `light`, `dark` ou `system`)
5. `tokens.css` tem bloco `[data-theme="dark"]` que sobrescreve os tokens de `:root`
6. Todos os componentes que usam `var(--sl-*)` reagem automaticamente
7. Transição suave via `transition: color 0.3s ease, background-color 0.3s ease` no body
8. Dark mode é **sempre fixo**: nunca customizável por cliente. Light mode terá customização futura.

## Seletor de tema

- 3 cards na tab Aparência das Preferências: **Sistema**, **Tema Claro**, **Tema Escuro**
- Card "Sistema" tem preview split (metade light + metade dark)
- Usa `preference` (o que o usuário escolheu) e `theme` (o resolvido)
- Chama `toggleTheme()` do `useTheme()` hook

## Filosofia visual · layers sutis

O dark mode usa progressão suave de ~5-8 hex points entre camadas:

```
Base (#111418) → Surface (#1a1d23) → Elevated (#22262e)
```

- **Base** (`--sl-gray-100`): fundo da área de conteúdo
- **Surface** (`--sl-bg-primary`): cards, hero, sidebar. Levemente mais claro que base.
- **Elevated** (`--sl-bg-secondary`): popovers, hovers, dropdowns
- **TopMenu** (`--sl-topmenu-bg: #0d0f14`): mais escuro que surface

## Textos · nunca branco puro

- Primary: `#e4e5e7` (off-white suave)
- Secondary: `#b0b4bb`
- Tertiary: `#8b8f96`
- Quaternary: `#6b7078`

## Cores de destaque · desaturadas

- Brand blue: `--sl-brand-700: #6ba3eb` (suave, não vibrante)
- Error red: `--sl-error-500: #e5534b` (muted)
- Smartapps icon: `#c4886a` (cobre suave em vez de laranja vibrante)

## SideMenu no dark mode

- Item **ativo**: branco (`--sl-color-white`) + bold. NÃO usa azul.
- Item **inativo**: `--sl-gray-500` (#6b7078). Cinza discreto, sem bold.
- Pattern diferente do light mode (que usa `--sl-brand-700` azul para ativo).

## Regras para novos tokens dark

- Backgrounds: usar a hierarquia Base → Surface → Elevated
- Textos: off-white e cinzas suaves, nunca `#ffffff` puro
- Gray scale: invertida mas com tons suaves
- Borders: quase invisíveis (`#262b33`, `#333840`)
- Brand/Error/Warning/Success: desaturar, ajustar tons baixos (25/50/100)
- TopMenu: já é dark, ajustes mínimos
- **NUNCA usar hex hardcoded para cores**. Usar tokens. Exceção documentada: cores fixas sobre fundos que não mudam (ex: SIA button `color: #fafafa`).
